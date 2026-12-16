-- Arcana: videos programados en inglés (solo YouTube por ahora: no hay cuenta de Instagram ni página de Facebook en inglés;
-- programados.ts lo rechaza con un mensaje claro si se programa ahí).
alter table public.videos_programados drop constraint if exists videos_programados_idioma_check;
alter table public.videos_programados add constraint videos_programados_idioma_check check (idioma in ('es', 'ar', 'hi', 'tr', 'en'));
