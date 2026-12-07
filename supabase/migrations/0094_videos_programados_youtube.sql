-- Videos programados también como Shorts de YouTube (el canal de la marca), con su título.
alter table public.videos_programados drop constraint if exists videos_programados_red_check;
alter table public.videos_programados add constraint videos_programados_red_check check (red in ('instagram', 'facebook', 'youtube'));
alter table public.videos_programados add column if not exists titulo text;
