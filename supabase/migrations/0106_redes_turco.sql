-- Arcana: página de Facebook (y su Instagram) en turco, con su token FB_PAGE_TOKEN_TR.
-- La carta del día en turco puede salir en su página propia (facebook_tr) y los videos programados aceptan el turco.
alter table public.publicaciones_redes drop constraint if exists publicaciones_redes_red_check;
alter table public.publicaciones_redes
  add constraint publicaciones_redes_red_check check (red in ('instagram', 'facebook', 'facebook_ar', 'facebook_hi', 'facebook_tr', 'correo', 'youtube', 'telegram'));
alter table public.videos_programados drop constraint if exists videos_programados_idioma_check;
alter table public.videos_programados
  add constraint videos_programados_idioma_check check (idioma in ('es', 'ar', 'hi', 'tr'));
