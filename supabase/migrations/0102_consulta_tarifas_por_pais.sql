-- Consulta con Sibila: el costo en créditos se calcula con el valor del crédito en el país de la persona.
-- Antes (0101) las tarifas suponían 1 crédito ≈ US$0,40 en todos los mercados, pero los paquetes ya cambian
-- de precio por país (src/lib/pagos/paridad.ts): en el Golfo un crédito vale hasta US$0,80 y en India o Egipto
-- unos US$0,16. Con eso el Golfo pagaba casi el doble de lo previsto, y la voz en India y Egipto quedaba por
-- debajo de su costo.
-- precio_usd = lo que la persona debe pagar de verdad en su mercado. El servidor pasa p_factor = factorPais(país).
-- Mismas cifras y fórmula en src/lib/consulta-tarifas.ts (costoTarifa).

alter table public.consulta_tarifas add column if not exists precio_usd numeric(6,2);

update public.consulta_tarifas set precio_usd = v.p from (values
  ('general','chat',5,0.99), ('general','chat',15,2.99),
  ('general','voz',5,1.99), ('general','voz',15,4.99),
  ('golfo','chat',15,4.99), ('golfo','voz',15,7.99),
  ('arabe','chat',10,0.99), ('arabe','voz',10,2.99),
  ('india','chat',15,1.69), ('india','voz',10,2.49)
) as v(m, mo, mi, p)
where consulta_tarifas.mercado = v.m and consulta_tarifas.modo = v.mo and consulta_tarifas.minutos = v.mi;

-- costo de referencia con factor 1 (solo informativo)
update public.consulta_tarifas set costo = greatest(1, round(precio_usd / 0.40))::integer where precio_usd is not null;

-- Créditos de una tarifa para un país:
--   valor del crédito = US$0,40 (paquete Buscador) × factor del país
--   costo = precio_usd / valor del crédito, redondeado
--   piso para no perder: con el crédito más barato (paquete Iniciado, US$0,325 × factor) y la comisión de Play (15 %),
--   cada minuto deja lo que cuesta más un 40 % de margen: la voz cuesta ≈ US$0,15/min (ElevenLabs US$0,08 + Sonnet
--   US$0,071), así que deja al menos US$0,26; el chat con voz ≈ US$0,10/min (Sonnet + la voz de cada respuesta),
--   al menos US$0,17. Una pregunta suelta cuenta como 0,7 minutos por mensaje (cada respuesta cuesta ≈ US$0,07).
create or replace function public.costo_tarifa(p_precio numeric, p_minutos integer, p_modo text, p_factor numeric)
returns integer
language sql
immutable
set search_path = ''
as $$
  select greatest(
    1,
    round(p_precio / (0.40 * greatest(coalesce(p_factor, 1), 0.1)))::integer,
    ceil(p_minutos * (case when p_modo = 'voz' then 0.26 else 0.17 end) / 0.85
         / (0.325 * greatest(coalesce(p_factor, 1), 0.1)))::integer
  );
$$;

drop function if exists public.iniciar_consulta(uuid, text, integer, text, text);
drop function if exists public.extender_consulta(uuid, uuid, integer, text);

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
  v_modo text := case when p_modo = 'voz' then 'voz' else 'chat' end;
  c_gratis constant integer := case when p_modo = 'voz' then 2 else 3 end;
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

  if not exists (select 1 from public.consultas c where c.usuario_id = p_usuario and c.modo = v_modo and c.gratis) then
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

-- Suma tiempo a una consulta (abierta o recién terminada). Una «pregunta suelta» no se extiende: se compra otra.
create or replace function public.extender_consulta(
  p_usuario uuid, p_consulta uuid, p_minutos integer, p_mercado text, p_factor numeric default 1
)
returns timestamptz
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_consulta public.consultas%rowtype;
  v_perfil public.perfiles%rowtype;
  v_tarifa public.consulta_tarifas%rowtype;
  v_costo integer;
  v_vence timestamptz;
begin
  select c.* into v_consulta from public.consultas c where c.id = p_consulta and c.usuario_id = p_usuario for update;
  if not found then raise exception 'Consulta no encontrada'; end if;
  if v_consulta.preguntas_max is not null then return null; end if;
  select t.* into v_tarifa from public.consulta_tarifas t
   where t.mercado = p_mercado and t.modo = v_consulta.modo and t.minutos = p_minutos and t.preguntas is null;
  if not found then raise exception 'Sesión no válida'; end if;
  v_costo := public.costo_tarifa(v_tarifa.precio_usd, v_tarifa.minutos, v_consulta.modo, p_factor);

  select p.* into v_perfil from public.perfiles p where p.id = p_usuario for update;
  if v_perfil.ilimitado then v_costo := 0; end if;
  if v_costo > 0 then
    if v_perfil.creditos < v_costo then return null; end if;
    update public.perfiles set creditos = creditos - v_costo where perfiles.id = p_usuario;
    insert into public.movimientos_creditos (usuario_id, cantidad, motivo, referencia)
    values (p_usuario, -v_costo, 'consulta:' || v_consulta.modo, p_consulta::text);
  end if;

  v_vence := greatest(v_consulta.vence_en, now()) + make_interval(mins => v_tarifa.minutos);
  update public.consultas set vence_en = v_vence, minutos = consultas.minutos + v_tarifa.minutos,
    creditos_usados = consultas.creditos_usados + v_costo where consultas.id = p_consulta;
  return v_vence;
end;
$$;

revoke all on function public.costo_tarifa(numeric, integer, text, numeric) from public, anon, authenticated;
grant execute on function public.costo_tarifa(numeric, integer, text, numeric) to service_role;
revoke all on function public.iniciar_consulta(uuid, text, integer, text, text, numeric) from public, anon, authenticated;
revoke all on function public.extender_consulta(uuid, uuid, integer, text, numeric) from public, anon, authenticated;
grant execute on function public.iniciar_consulta(uuid, text, integer, text, text, numeric) to service_role;
grant execute on function public.extender_consulta(uuid, uuid, integer, text, numeric) to service_role;
