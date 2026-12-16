-- Arcana: página de Facebook en inglés «Mi Arcana English» (FB_PAGE_TOKEN_EN). Las publicaciones en ella se registran como facebook_en.
alter table public.publicaciones_redes drop constraint if exists publicaciones_redes_red_check;
alter table public.publicaciones_redes add constraint publicaciones_redes_red_check check (red in ('instagram', 'facebook', 'facebook_ar', 'facebook_hi', 'facebook_tr', 'facebook_en', 'correo', 'youtube', 'telegram'));
