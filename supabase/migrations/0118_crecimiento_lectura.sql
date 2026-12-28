-- Lectura diaria de la app de crecimiento: las mismas tres consultas que hoy corre la rutina, en una función
-- de solo lectura. Solo totales y referencias de publicaciones; sin nombres, correos ni textos.
-- La aplica el dueño. Solo la puede llamar el rol de servicio (la ruta /api/crecimiento/lectura).
create or replace function public.crecimiento_lectura()
returns json
language sql
stable
security definer
set search_path = public
as $$
  select json_build_object(
    'embudo', json_build_object('r', (
      with v as (select coalesce(origen,'directo') o, count(*) n from visitas where creado_en > now()-interval '30 days' group by 1),
      p as (select coalesce(origen,'directo') o, count(*) n from perfiles where creado_en > now()-interval '30 days' group by 1),
      e as (select evento, count(distinct usuario_id) n from eventos_compra where creado_en > now()-interval '30 days' group by 1),
      o as (select estado, count(*) n, sum(monto_centavos)/100.0 monto, string_agg(distinct moneda, ',') moneda from ordenes where creado_en > now()-interval '30 days' and not coalesce(es_prueba,false) group by 1)
      select json_build_object('visitas',(select json_agg(v) from v),'cuentas',(select json_agg(p) from p),'eventos',(select json_agg(e) from e),'ordenes',(select json_agg(o) from o))
    )),
    'automaticas', json_build_object('automaticas', (
      with a as (
       select case when red like 'facebook%' then 'facebook' else red end red, tipo, referencia ref from publicaciones_redes
        where estado='publicada' and referencia is not null and red in ('facebook','facebook_ar','facebook_hi','facebook_tr','instagram','youtube') and fecha > current_date - 45 and tipo <> 'historia'
       union all select red, 'video_'||idioma, referencia from videos_programados where estado='publicada' and referencia is not null and coalesce(publicar_en,creado_en) > now() - interval '45 days'
       union all select k, 'prog_'||p.tipo, v->>'id' from publicaciones_programadas p, jsonb_each(coalesce(p.resultados,'{}'::jsonb)) as e(k,v) where p.estado='publicada' and v->>'id' is not null and p.fecha > current_date - 45
      )
      select json_agg(json_build_object('red', red, 'tipo', tipo, 'ref', ref)) from a
    )),
    'consulta', json_build_object('consulta', (
      with u as (select id, coalesce(origen,'directo') origen from perfiles where not coalesce(ilimitado,false)),
      c as (select c.*, u.origen from consultas c join u on u.id = c.usuario_id where c.creado_en > now() - interval '30 days'),
      m as (select distinct cm.consulta_id from consultas_mensajes cm join c on c.id = cm.consulta_id where cm.rol = 'user'),
      pagadas as (select usuario_id, count(*) n from c where not gratis and creditos_usados > 0 group by 1),
      nuevas as (select count(*) n from perfiles where creado_en > now() - interval '30 days' and not coalesce(ilimitado,false))
      select json_build_object(
        'cuentas_nuevas', (select n from nuevas),
        'abrieron_gratis', (select count(distinct usuario_id) from c where gratis),
        'escribieron', (select count(distinct c.usuario_id) from c join m on m.consulta_id = c.id),
        'pagaron', (select count(*) from pagadas),
        'repitieron', (select count(*) from pagadas where n >= 2),
        'pagaron_con_compra', (select count(*) from pagadas pg where exists (select 1 from ordenes o where o.usuario_id = pg.usuario_id and o.estado ilike 'aprob%' and not coalesce(o.es_prueba,false))),
        'consultas_pagadas', (select coalesce(sum(n),0) from pagadas),
        'creditos', (select coalesce(sum(creditos_usados),0) from c),
        'minutos', (select coalesce(sum(minutos),0) from c where not gratis),
        'por_idioma', (select json_object_agg(idioma, n) from (select idioma, count(*) n from c where not gratis and creditos_usados > 0 group by 1) x),
        'por_origen', (select json_object_agg(origen, n) from (select origen, count(distinct usuario_id) n from c where not gratis and creditos_usados > 0 group by 1) x),
        'gratis_por_idioma', (select json_object_agg(idioma, n) from (select idioma, count(distinct usuario_id) n from c where gratis group by 1) x)
      )
    )),
    -- Por red e idioma, 30 días: visitas, cuentas nuevas y compras con dinero real (órdenes aprobadas que no son de
    -- prueba). Los créditos de regalo o de bienvenida no cuentan como venta. Solo totales.
    'canales', (
      with red(o, r) as (values ('ig','instagram'),('instagram','instagram'),('facebook','facebook'),('youtube','youtube'),('tiktok','tiktok'),('telegram','telegram'),('pinterest','pinterest'),('linkedin','linkedin')),
      v as (select coalesce(r.r,'otro') red, case when split_part(coalesce(vi.ruta,'/'),'/',2) in ('ar','tr','hi','en','fr','id','pt') then split_part(vi.ruta,'/',2) else 'es' end idioma, count(*) visitas
            from visitas vi left join red r on r.o = vi.origen where vi.creado_en > now()-interval '30 days' group by 1,2),
      p as (select coalesce(r.r,'otro') red, coalesce(nullif(pf.idioma,''),'es') idioma, count(*) cuentas from perfiles pf left join red r on r.o = pf.origen
            where pf.creado_en > now()-interval '30 days' and not coalesce(pf.ilimitado,false) group by 1,2),
      c as (select coalesce(r.r,'otro') red, coalesce(nullif(pf.idioma,''),'es') idioma, count(*) compras, round(sum(o.monto_centavos)/100.0, 2) monto, string_agg(distinct o.moneda, ',') moneda
            from ordenes o join perfiles pf on pf.id = o.usuario_id left join red r on r.o = coalesce(o.origen, pf.origen)
            where o.creado_en > now()-interval '30 days' and o.estado ilike 'aprob%' and not coalesce(o.es_prueba,false) and not coalesce(pf.ilimitado,false) group by 1,2)
      select json_agg(json_build_object('red', coalesce(v.red,p.red,c.red), 'idioma', coalesce(v.idioma,p.idioma,c.idioma),
             'visitas', coalesce(v.visitas,0), 'cuentas', coalesce(p.cuentas,0), 'compras', coalesce(c.compras,0), 'monto', coalesce(c.monto,0), 'moneda', c.moneda))
      from v full join p on p.red = v.red and p.idioma = v.idioma
             full join c on c.red = coalesce(v.red,p.red) and c.idioma = coalesce(v.idioma,p.idioma)
    )
  );
$$;

revoke all on function public.crecimiento_lectura() from public, anon, authenticated;
grant execute on function public.crecimiento_lectura() to service_role;
