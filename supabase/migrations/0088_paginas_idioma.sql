-- Arcana: páginas de Facebook por idioma («Mi Arcana عربي» y «Mi Arcana India») y la carta del día en hindi.
alter table public.publicaciones_redes drop constraint if exists publicaciones_redes_red_check;
alter table public.publicaciones_redes
  add constraint publicaciones_redes_red_check check (red in ('instagram', 'facebook', 'facebook_ar', 'facebook_hi', 'correo', 'youtube', 'telegram'));
alter table public.publicaciones_redes drop constraint if exists publicaciones_redes_tipo_check;
alter table public.publicaciones_redes
  add constraint publicaciones_redes_tipo_check check (tipo in ('carta_dia', 'carta_dia_tr', 'carta_dia_ar', 'carta_dia_hi', 'historia', 'carrusel', 'kit_tiktok', 'kit_canal', 'publicacion', 'juego'));
