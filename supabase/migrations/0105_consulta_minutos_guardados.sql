-- Arcana: minutos guardados de la consulta con Sibila.
-- Si la persona pagó 15 minutos y termina a los 5, los 10 que sobran se guardan
-- (por persona y por modo: chat o voz) y puede usarlos otro día sin pagar de nuevo.
-- · Se guardan al colgar la llamada o al tocar «Terminar y guardar» en el chat.
-- · No se guardan los minutos gratis ni las preguntas sueltas.
-- · Duran 90 días desde la última vez que se guardaron.
-- · Si retoma en menos de 6 horas, sigue la MISMA consulta (mismo hilo y cartas).

alter table public.consultas add column if not exists guardado_seg integer not null default 0 check (guardado_seg >= 0);
alter table public.consultas add column if not exists pausada_en timestamptz;

create table if not exists public.consulta_saldos (
  usuario_id     uuid not null references public.perfiles (id) on delete cascade,
  modo           text not null check (modo in ('chat', 'voz', 'video')),
  segundos       integer not null default 0 check (segundos >= 0),
  actualizado_en timestamptz not null default now(),
  primary key (usuario_id, modo)
);
alter table public.consulta_saldos enable row level security;
create policy "consulta_saldos: ver los propios" on public.consulta_saldos
  for select to authenticated using ((select auth.uid()) = usuario_id);
revoke insert, update, delete on public.consulta_saldos from anon, authenticated;

-- Segundos guardados que siguen vigentes (0 si vencieron).
create or replace function public.saldo_consulta(p_usuario uuid, p_modo text)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((
    select s.segundos from public.consulta_saldos s
     where s.usuario_id = p_usuario and s.modo = p_modo and s.actualizado_en > now() - interval '90 days'
  ), 0);
$$;

-- Termina la consulta ahora y guarda lo que le quedaba. Devuelve el total guardado de ese modo.
create or replace function public.pausar_consulta(p_usuario uuid, p_consulta uuid)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_consulta public.consultas%rowtype;
  v_resto integer;
  v_total integer;
begin
  select c.* into v_consulta from public.consultas c
   where c.id = p_consulta and c.usuario_id = p_usuario for update;
  if not found then return 0; end if;

  v_resto := floor(extract(epoch from (v_consulta.vence_en - now())))::integer;
  if v_resto < 30 or v_consulta.gratis or v_consulta.preguntas_max is not null then
    return public.saldo_consulta(p_usuario, v_consulta.modo);
  end if;

  update public.consultas
     set vence_en = now(), guardado_seg = guardado_seg + v_resto, pausada_en = now()
   where id = p_consulta;

  -- Si el saldo anterior ya venció, se empieza de cero.
  insert into public.consulta_saldos as s (usuario_id, modo, segundos, actualizado_en)
  values (p_usuario, v_consulta.modo, v_resto, now())
  on conflict (usuario_id, modo) do update
     set segundos = case when s.actualizado_en > now() - interval '90 days' then s.segundos else 0 end + excluded.segundos,
         actualizado_en = now()
  returning s.segundos into v_total;
  return v_total;
end;
$$;

-- Abre una consulta con los minutos guardados (sin cobrar) o devuelve la que sigue abierta.
-- Sin filas: no hay minutos guardados.
create or replace function public.retomar_consulta(p_usuario uuid, p_idioma text, p_modo text)
returns table (id uuid, vence_en timestamptz, costo integer, gratis boolean)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_modo text := case when p_modo in ('voz', 'video') then p_modo else 'chat' end;
  v_segundos integer;
  v_id uuid;
  v_vence timestamptz;
begin
  if p_usuario is null then raise exception 'Sin usuario'; end if;
  perform 1 from public.perfiles p where p.id = p_usuario for update;

  select c.id, c.vence_en into v_id, v_vence from public.consultas c
   where c.usuario_id = p_usuario and c.modo = v_modo and c.vence_en > now()
   order by c.vence_en desc limit 1;
  if v_id is not null then
    return query select v_id, v_vence, 0, false;
    return;
  end if;

  v_segundos := public.saldo_consulta(p_usuario, v_modo);
  if v_segundos < 60 then return; end if;

  -- La última consulta pausada hace poco sigue con su hilo y sus cartas; si no, una nueva.
  select c.id into v_id from public.consultas c
   where c.usuario_id = p_usuario and c.modo = v_modo and c.pausada_en > now() - interval '6 hours'
   order by c.pausada_en desc limit 1;
  if v_id is not null then
    update public.consultas c set vence_en = now() + make_interval(secs => v_segundos)
     where c.id = v_id returning c.vence_en into v_vence;
  else
    insert into public.consultas (usuario_id, idioma, vence_en, minutos, creditos_usados, gratis, modo)
    values (p_usuario, coalesce(nullif(left(p_idioma, 5), ''), 'es'), now() + make_interval(secs => v_segundos), ceil(v_segundos / 60.0)::integer, 0, false, v_modo)
    returning consultas.id, consultas.vence_en into v_id, v_vence;
  end if;

  update public.consulta_saldos s set segundos = 0, actualizado_en = now()
   where s.usuario_id = p_usuario and s.modo = v_modo;

  return query select v_id, v_vence, 0, false;
end;
$$;

revoke all on function public.saldo_consulta(uuid, text) from public, anon, authenticated;
revoke all on function public.pausar_consulta(uuid, uuid) from public, anon, authenticated;
revoke all on function public.retomar_consulta(uuid, text, text) from public, anon, authenticated;
grant execute on function public.saldo_consulta(uuid, text) to service_role;
grant execute on function public.pausar_consulta(uuid, uuid) to service_role;
grant execute on function public.retomar_consulta(uuid, text, text) to service_role;
