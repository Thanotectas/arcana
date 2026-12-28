-- Videollamada con Sibila (avatar de LiveAvatar): 15 minutos ≈ US$8,99 en el mercado general.
-- Costo real ≈ US$0,18/min (ElevenLabs US$0,08 + LiveAvatar US$0,09 + Sonnet ≈ US$0,006), así que el piso por minuto
-- sube a US$0,30. Sin minutos gratis (cada minuto cuesta el doble que la voz). Aún no se ofrece: falta el plan de
-- LiveAvatar y el avatar de Sibila; la tarifa queda lista para cuando se lance.

alter table public.consulta_tarifas drop constraint consulta_tarifas_modo_check;
alter table public.consulta_tarifas add constraint consulta_tarifas_modo_check check (modo in ('chat', 'voz', 'video'));
alter table public.consultas drop constraint consultas_modo_check;
alter table public.consultas add constraint consultas_modo_check check (modo in ('chat', 'voz', 'video'));

insert into public.consulta_tarifas (mercado, modo, minutos, costo, precio_usd) values ('general', 'video', 15, 22, 8.99)
on conflict (mercado, modo, minutos) do update set costo = excluded.costo, precio_usd = excluded.precio_usd;

create or replace function public.costo_tarifa(p_precio numeric, p_minutos integer, p_modo text, p_factor numeric)
returns integer
language sql
immutable
set search_path = ''
as $$
  select greatest(
    1,
    round(p_precio / (0.40 * greatest(coalesce(p_factor, 1), 0.1)))::integer,
    ceil(p_minutos * (case p_modo when 'video' then 0.30 when 'voz' then 0.26 else 0.17 end) / 0.85
         / (0.325 * greatest(coalesce(p_factor, 1), 0.1)))::integer
  );
$$;

create or replace function public.iniciar_consulta(
  p_usuario uuid, p_idioma text, p_minutos integer, p_modo text, p_mercado text, p_factor numeric default 1
)
returns table (id uuid, vence_en timestamptz, costo integer, gratis boolean)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_perfil public.perfiles%rowtype;
  v_modo text := case when p_modo in ('voz', 'video') then p_modo else 'chat' end;
  c_gratis constant integer := case p_modo when 'voz' then 2 when 'video' then 0 else 3 end;
  v_tarifa public.consulta_tarifas%rowtype;
  v_costo integer;
  v_minutos integer;
  v_preguntas integer;
  v_gratis boolean := false;
  v_id uuid;
  v_vence timestamptz;
begin
  if p_usuario is null then raise exception 'Sin usuario'; end if;
  select t.* into v_tarifa from public.consulta_tarifas t
   where t.mercado = p_mercado and t.modo = v_modo and t.minutos = p_minutos;
  if not found then raise exception 'Sesión no válida'; end if;
  v_costo := public.costo_tarifa(v_tarifa.precio_usd, coalesce(ceil(v_tarifa.preguntas * 0.7)::integer, v_tarifa.minutos), v_modo, p_factor);
  v_minutos := v_tarifa.minutos; v_preguntas := v_tarifa.preguntas;

  select p.* into v_perfil from public.perfiles p where p.id = p_usuario for update;
  if not found then raise exception 'Sin perfil'; end if;

  select c.id, c.vence_en into v_id, v_vence from public.consultas c
   where c.usuario_id = p_usuario and c.modo = v_modo and c.vence_en > now()
   order by c.vence_en desc limit 1;
  if v_id is not null then
    return query select v_id, v_vence, 0, false;
    return;
  end if;

  if c_gratis > 0 and not exists (select 1 from public.consultas c where c.usuario_id = p_usuario and c.modo = v_modo and c.gratis) then
    v_gratis := true; v_costo := 0; v_minutos := c_gratis; v_preguntas := null;
  elsif v_perfil.ilimitado then
    v_costo := 0;
  end if;

  if v_costo > 0 then
    if v_perfil.creditos < v_costo then return; end if;
    update public.perfiles set creditos = creditos - v_costo where perfiles.id = p_usuario;
  end if;

  insert into public.consultas (usuario_id, idioma, vence_en, minutos, creditos_usados, gratis, modo, preguntas_max, mercado)
  values (p_usuario, coalesce(nullif(left(p_idioma, 5), ''), 'es'), now() + make_interval(mins => v_minutos), v_minutos, v_costo, v_gratis, v_modo, v_preguntas, p_mercado)
  returning consultas.id, consultas.vence_en into v_id, v_vence;

  if v_costo > 0 then
    insert into public.movimientos_creditos (usuario_id, cantidad, motivo, referencia)
    values (p_usuario, -v_costo, 'consulta:' || v_modo, v_id::text);
  end if;

  return query select v_id, v_vence, v_costo, v_gratis;
end;
$$;

revoke all on function public.costo_tarifa(numeric, integer, text, numeric) from public, anon, authenticated;
revoke all on function public.iniciar_consulta(uuid, text, integer, text, text, numeric) from public, anon, authenticated;
grant execute on function public.costo_tarifa(numeric, integer, text, numeric) to service_role;
grant execute on function public.iniciar_consulta(uuid, text, integer, text, text, numeric) to service_role;
