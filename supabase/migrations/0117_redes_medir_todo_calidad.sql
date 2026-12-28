-- Arcana: medir todo lo que sale solo y guardar la nota de calidad de cada publicación del agente.
-- 1) metricas_redes admite los Shorts de YouTube y el juego del día (la carta en turco, árabe e hindi ya cabía
--    como 'carta_dia' con su idioma).
-- 2) publicaciones_programadas guarda la nota de calidad (1 a 5) que le pone el filtro antes de publicar y el porqué.
-- Mientras no se aplique, el código sigue funcionando: solo omite esas métricas y no guarda la nota.
alter table public.metricas_redes drop constraint if exists metricas_redes_red_check;
alter table public.metricas_redes add constraint metricas_redes_red_check check (red = any (array['instagram', 'facebook', 'youtube']));
alter table public.metricas_redes drop constraint if exists metricas_redes_origen_check;
alter table public.metricas_redes add constraint metricas_redes_origen_check check (origen = any (array['carta_dia', 'programada', 'carrusel', 'video', 'juego']));

alter table public.publicaciones_programadas add column if not exists calidad smallint check (calidad between 1 and 5);
alter table public.publicaciones_programadas add column if not exists calidad_motivo text;
