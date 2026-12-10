-- Métricas de los videos de /admin/programados, con su idioma, para comparar es / ar / hi.
alter table public.metricas_redes add column if not exists idioma text;
alter table public.metricas_redes drop constraint if exists metricas_redes_origen_check;
alter table public.metricas_redes add constraint metricas_redes_origen_check check (origen = any (array['carta_dia', 'programada', 'carrusel', 'video']));
