-- Videos hechos aparte (series, reels, 2027 por signo…) programados para publicarse solos en Instagram y Facebook,
-- por idioma. Cada fila es un destino (red + idioma) con su texto y su hora; el MP4 se sube una vez en
-- /admin/programados y se empareja por nombre de archivo con todas las filas que lo esperan.
create table if not exists public.videos_programados (
  id bigint generated always as identity primary key,
  archivo text not null,
  video text,
  red text not null check (red in ('instagram', 'facebook')),
  idioma text not null check (idioma in ('es', 'ar', 'hi')),
  texto text not null,
  publicar_en timestamptz not null,
  estado text not null default 'esperando_video' check (estado in ('esperando_video', 'lista', 'publicando', 'publicada', 'error', 'descartada')),
  referencia text,
  detalle text,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);
create index if not exists videos_programados_pendientes on public.videos_programados (estado, publicar_en);
create index if not exists videos_programados_archivo on public.videos_programados (archivo);
alter table public.videos_programados enable row level security;
