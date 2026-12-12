-- Consulta con Sibila: precios por mercado (general, golfo, arabe, india), en créditos.
-- Mismas cifras en src/lib/consulta-tarifas.ts. El servidor decide el mercado por el país
-- de la persona, así que estas funciones solo las llama el servidor (service_role).

create table if not exists public.consulta_tarifas (
  mercado text not null check (mercado in ('general','golfo','arabe','india')),
  modo text not null check (modo in ('chat','voz')),
  minutos integer not null check (minutos > 0),
  costo integer not null check (costo > 0),
  preguntas integer check (preguntas > 0),
  primary key (mercado, modo, minutos)
);
alter table public.consulta_tarifas enable row level security;

insert into public.consulta_tarifas (mercado, modo, minutos, costo, preguntas) values
  ('general','chat',5,2,null), ('general','chat',15,7,null),
  ('general','voz',5,5,null), ('general','voz',15,12,null),
  ('golfo','chat',15,12,null), ('golfo','voz',15,20,null),
  ('arabe','chat',10,2,3), ('arabe','voz',10,7,null),
  ('india','chat',15,4,null), ('india','voz',10,6,null)
on conflict (mercado, modo, minutos) do update set costo = excluded.costo, preguntas = excluded.preguntas;

alter table public.consultas add column if not exists preguntas_max integer;
alter table public.consultas add column if not exists mercado text;

drop function if exists public.iniciar_consulta(text, integer, text);
drop function if exists public.extender_consulta(uuid, integer);
drop function if exists public.costo_sesion_consulta(integer, text);

create or replace function public.iniciar_consulta(
  p_usuario uuid, p_idioma text, p_minutos integer, p_modo text, p_mercado text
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
  v_costo := v_tarifa.costo; v_minutos := v_tarifa.minutos; v_preguntas := v_tarifa.preguntas;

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
  p_usuario uuid, p_consulta uuid, p_minutos integer, p_mercado text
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
  v_costo := v_tarifa.costo;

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

revoke all on function public.iniciar_consulta(uuid, text, integer, text, text) from public, anon, authenticated;
revoke all on function public.extender_consulta(uuid, uuid, integer, text) from public, anon, authenticated;
grant execute on function public.iniciar_consulta(uuid, text, integer, text, text) to service_role;
grant execute on function public.extender_consulta(uuid, uuid, integer, text) to service_role;
