-- Llamada de voz con Sibila (fase 2). Cada consulta tiene un modo: chat o voz.
-- Voz: 15 minutos = 12 créditos, 30 minutos = 22 créditos; la primera llamada de cada persona trae 2 minutos gratis.
-- Chat: sin cambios (15 = 4, 30 = 7; primera consulta, 3 minutos gratis). Cifras repetidas en src/lib/consulta.ts.

alter table public.consultas add column if not exists modo text not null default 'chat' check (modo in ('chat', 'voz'));

drop function if exists public.iniciar_consulta(text, integer);
drop function if exists public.extender_consulta(uuid, integer);
drop function if exists public.costo_sesion_consulta(integer);

create or replace function public.costo_sesion_consulta(p_minutos integer, p_modo text default 'chat')
returns integer
language sql
immutable
set search_path = ''
as $$
  select case
    when p_modo = 'voz' then case p_minutos when 15 then 12 when 30 then 22 end
    else case p_minutos when 15 then 4 when 30 then 7 end
  end;
$$;

create or replace function public.iniciar_consulta(p_idioma text, p_minutos integer default 15, p_modo text default 'chat')
returns table (id uuid, vence_en timestamptz, costo integer, gratis boolean)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_usuario uuid := auth.uid();
  v_perfil public.perfiles%rowtype;
  v_modo text := case when p_modo = 'voz' then 'voz' else 'chat' end;
  c_gratis constant integer := case when p_modo = 'voz' then 2 else 3 end;
  v_costo integer := public.costo_sesion_consulta(p_minutos, v_modo);
  v_minutos integer := p_minutos;
  v_gratis boolean := false;
  v_id uuid;
  v_vence timestamptz;
begin
  if v_usuario is null then raise exception 'No autenticado'; end if;
  if v_costo is null then raise exception 'Sesión no válida'; end if;

  select p.* into v_perfil from public.perfiles p where p.id = v_usuario for update;

  -- Una consulta abierta del mismo modo se retoma sin cobrar.
  select c.id, c.vence_en into v_id, v_vence from public.consultas c
   where c.usuario_id = v_usuario and c.modo = v_modo and c.vence_en > now()
   order by c.vence_en desc limit 1;
  if v_id is not null then
    return query select v_id, v_vence, 0, false;
    return;
  end if;

  if not exists (select 1 from public.consultas c where c.usuario_id = v_usuario and c.modo = v_modo and c.gratis) then
    v_gratis := true; v_costo := 0; v_minutos := c_gratis;
  elsif v_perfil.ilimitado then
    v_costo := 0;
  end if;

  if v_costo > 0 then
    if v_perfil.creditos < v_costo then return; end if;
    update public.perfiles set creditos = creditos - v_costo where perfiles.id = v_usuario;
  end if;

  insert into public.consultas (usuario_id, idioma, vence_en, minutos, creditos_usados, gratis, modo)
  values (v_usuario, coalesce(nullif(left(p_idioma, 5), ''), 'es'), now() + make_interval(mins => v_minutos), v_minutos, v_costo, v_gratis, v_modo)
  returning consultas.id, consultas.vence_en into v_id, v_vence;

  if v_costo > 0 then
    insert into public.movimientos_creditos (usuario_id, cantidad, motivo, referencia)
    values (v_usuario, -v_costo, 'consulta:' || v_modo, v_id::text);
  end if;

  return query select v_id, v_vence, v_costo, v_gratis;
end;
$$;

create or replace function public.extender_consulta(p_consulta uuid, p_minutos integer default 15)
returns timestamptz
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_usuario uuid := auth.uid();
  v_perfil public.perfiles%rowtype;
  v_modo text;
  v_costo integer;
  v_vence timestamptz;
begin
  if v_usuario is null then raise exception 'No autenticado'; end if;
  select c.modo into v_modo from public.consultas c where c.id = p_consulta and c.usuario_id = v_usuario;
  if v_modo is null then raise exception 'Consulta no encontrada'; end if;
  v_costo := public.costo_sesion_consulta(p_minutos, v_modo);
  if v_costo is null then raise exception 'Sesión no válida'; end if;
  select p.* into v_perfil from public.perfiles p where p.id = v_usuario for update;
  if v_perfil.ilimitado then v_costo := 0; end if;
  if v_costo > 0 then
    if v_perfil.creditos < v_costo then return null; end if;
    update public.perfiles set creditos = creditos - v_costo where perfiles.id = v_usuario;
    insert into public.movimientos_creditos (usuario_id, cantidad, motivo, referencia)
    values (v_usuario, -v_costo, 'consulta:' || v_modo, p_consulta::text);
  end if;
  update public.consultas c
     set vence_en = greatest(c.vence_en, now()) + make_interval(mins => p_minutos),
         minutos = c.minutos + p_minutos,
         creditos_usados = c.creditos_usados + v_costo
   where c.id = p_consulta
  returning c.vence_en into v_vence;
  return v_vence;
end;
$$;

revoke all on function public.iniciar_consulta(text, integer, text) from public, anon;
revoke all on function public.extender_consulta(uuid, integer) from public, anon;
revoke all on function public.costo_sesion_consulta(integer, text) from public, anon;
grant execute on function public.iniciar_consulta(text, integer, text) to authenticated;
grant execute on function public.extender_consulta(uuid, integer) to authenticated;
