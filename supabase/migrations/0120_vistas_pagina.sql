-- Arcana: páginas abiertas, para el tablero en vivo (/tablero).
--
-- public.visitas solo guarda la primera visita de cada navegador, con su página de entrada. Esta tabla cuenta todas las
-- páginas que se abren, agrupadas cada 10 minutos: un total por página, sin origen, país, dispositivo ni nada que
-- identifique a la persona. Solo el servidor escribe y lee. Mientras no se aplique, el tablero dice «sin datos».
create table if not exists public.vistas_pagina (
  tramo   timestamptz not null,            -- comienzo del tramo de 10 minutos
  ruta    text not null check (char_length(ruta) between 1 and 120),
  vistas  integer not null default 0,
  primary key (tramo, ruta)
);

alter table public.vistas_pagina enable row level security;
revoke all on public.vistas_pagina from anon, authenticated;

create or replace function public.sumar_vista(p_ruta text)
returns void
language sql
security definer
set search_path = ''
as $$
  insert into public.vistas_pagina (tramo, ruta, vistas)
  values (pg_catalog.date_bin('10 minutes', pg_catalog.now(), timestamptz '2026-01-01 00:00:00+00'), p_ruta, 1)
  on conflict (tramo, ruta) do update set vistas = public.vistas_pagina.vistas + 1;
$$;

revoke all on function public.sumar_vista(text) from public, anon, authenticated;
grant execute on function public.sumar_vista(text) to service_role;
