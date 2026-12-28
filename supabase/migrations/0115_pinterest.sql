-- Pinterest: una cuenta por idioma (es, en, tr, ar, hi), conectada desde /admin/redes con OAuth. Guarda el permiso
-- con el que se renueva el acceso y los tableros creados (clave → id). Solo la usa el servidor (sin políticas).
create table if not exists public.pinterest_cuentas (
  idioma          text primary key check (idioma in ('es', 'en', 'tr', 'ar', 'hi')),
  usuario         text,
  refresh_token   text not null,
  access_token    text,
  expira_en       timestamptz,
  tableros        jsonb not null default '{}'::jsonb,
  conectada_en    timestamptz not null default now(),
  actualizado_en  timestamptz not null default now()
);
alter table public.pinterest_cuentas enable row level security;

-- La cola de videos programados también publica pines: con su enlace al sitio y su tablero (clave de TABLEROS).
alter table public.videos_programados drop constraint if exists videos_programados_red_check;
alter table public.videos_programados add constraint videos_programados_red_check check (red in ('instagram', 'facebook', 'youtube', 'pinterest'));
alter table public.videos_programados add column if not exists enlace text;
alter table public.videos_programados add column if not exists tablero text;
