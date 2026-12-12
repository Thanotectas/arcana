-- Arcana: «Consulta con Sibila», chat privado cobrado por tiempo (fase 1).
-- La persona abre una consulta: la primera vez tiene 3 minutos gratis; después
-- cada bloque de 10 minutos cuesta 3 créditos (ver src/lib/consulta.ts). Mientras
-- el reloj corre, escribe en cualquier idioma y Sibila responde en el mismo.
-- Solo el servidor crea mensajes; la persona ve sus consultas y mensajes.

create table if not exists public.consultas (
  id              uuid primary key default gen_random_uuid(),
  usuario_id      uuid not null references public.perfiles (id) on delete cascade,
  idioma          text not null default 'es',
  vence_en        timestamptz not null,
  minutos         integer not null default 0 check (minutos >= 0),
  creditos_usados integer not null default 0 check (creditos_usados >= 0),
  gratis          boolean not null default false,
  cartas          jsonb not null default '[]'::jsonb,
  creado_en       timestamptz not null default now()
);
create index if not exists consultas_usuario_idx on public.consultas (usuario_id, creado_en desc);

create table if not exists public.consultas_mensajes (
  id           bigint generated always as identity primary key,
  consulta_id  uuid not null references public.consultas (id) on delete cascade,
  usuario_id   uuid not null references public.perfiles (id) on delete cascade,
  rol          text not null check (rol in ('persona', 'sibila')),
  texto        text not null,
  creado_en    timestamptz not null default now()
);
create index if not exists consultas_mensajes_consulta_idx on public.consultas_mensajes (consulta_id, creado_en);

alter table public.consultas enable row level security;
alter table public.consultas_mensajes enable row level security;
create policy "consultas: ver las propias" on public.consultas
  for select to authenticated using ((select auth.uid()) = usuario_id);
create policy "consultas_mensajes: ver los propios" on public.consultas_mensajes
  for select to authenticated using ((select auth.uid()) = usuario_id);
revoke insert, update, delete on public.consultas, public.consultas_mensajes from anon, authenticated;

-- Abre una consulta o devuelve la que sigue abierta. Sin filas: no hay créditos.
create or replace function public.iniciar_consulta(p_idioma text)
returns table (id uuid, vence_en timestamptz, costo integer, gratis boolean)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_usuario uuid := auth.uid();
  v_perfil public.perfiles%rowtype;
  c_gratis constant integer := 3;    -- MINUTOS_GRATIS
  c_bloque constant integer := 10;   -- MINUTOS_BLOQUE
  c_costo  constant integer := 3;    -- COSTO_BLOQUE
  v_costo integer := c_costo;
  v_minutos integer := c_bloque;
  v_gratis boolean := false;
  v_id uuid;
  v_vence timestamptz;
begin
  if v_usuario is null then raise exception 'No autenticado'; end if;

  select p.* into v_perfil from public.perfiles p where p.id = v_usuario for update;

  -- Una consulta abierta se retoma sin cobrar.
  select c.id, c.vence_en into v_id, v_vence from public.consultas c
   where c.usuario_id = v_usuario and c.vence_en > now()
   order by c.vence_en desc limit 1;
  if v_id is not null then
    return query select v_id, v_vence, 0, false;
    return;
  end if;

  if not exists (select 1 from public.consultas c where c.usuario_id = v_usuario and c.gratis) then
    v_gratis := true; v_costo := 0; v_minutos := c_gratis;
  elsif v_perfil.ilimitado then
    v_costo := 0;
  end if;

  if v_costo > 0 then
    if v_perfil.creditos < v_costo then return; end if;
    update public.perfiles set creditos = creditos - v_costo where perfiles.id = v_usuario;
  end if;

  insert into public.consultas (usuario_id, idioma, vence_en, minutos, creditos_usados, gratis)
  values (v_usuario, coalesce(nullif(left(p_idioma, 5), ''), 'es'), now() + make_interval(mins => v_minutos), v_minutos, v_costo, v_gratis)
  returning consultas.id, consultas.vence_en into v_id, v_vence;

  if v_costo > 0 then
    insert into public.movimientos_creditos (usuario_id, cantidad, motivo, referencia)
    values (v_usuario, -v_costo, 'consulta:minutos', v_id::text);
  end if;

  return query select v_id, v_vence, v_costo, v_gratis;
end;
$$;

-- Suma un bloque de 10 minutos a una consulta propia. Null: no hay créditos.
create or replace function public.extender_consulta(p_consulta uuid)
returns timestamptz
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_usuario uuid := auth.uid();
  v_perfil public.perfiles%rowtype;
  c_bloque constant integer := 10;
  c_costo  constant integer := 3;
  v_costo integer := c_costo;
  v_vence timestamptz;
begin
  if v_usuario is null then raise exception 'No autenticado'; end if;
  select p.* into v_perfil from public.perfiles p where p.id = v_usuario for update;
  if not exists (select 1 from public.consultas c where c.id = p_consulta and c.usuario_id = v_usuario) then
    raise exception 'Consulta no encontrada';
  end if;
  if v_perfil.ilimitado then v_costo := 0; end if;
  if v_costo > 0 then
    if v_perfil.creditos < v_costo then return null; end if;
    update public.perfiles set creditos = creditos - v_costo where perfiles.id = v_usuario;
    insert into public.movimientos_creditos (usuario_id, cantidad, motivo, referencia)
    values (v_usuario, -v_costo, 'consulta:minutos', p_consulta::text);
  end if;
  update public.consultas c
     set vence_en = greatest(c.vence_en, now()) + make_interval(mins => c_bloque),
         minutos = c.minutos + c_bloque,
         creditos_usados = c.creditos_usados + v_costo
   where c.id = p_consulta
  returning c.vence_en into v_vence;
  return v_vence;
end;
$$;

revoke all on function public.iniciar_consulta(text) from public, anon;
revoke all on function public.extender_consulta(uuid) from public, anon;
grant execute on function public.iniciar_consulta(text) to authenticated;
grant execute on function public.extender_consulta(uuid) to authenticated;
