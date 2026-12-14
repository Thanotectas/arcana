-- Arcana: página de Facebook en turco («Mi Arcana Türkiye»): la carta del día en turco también se registra como facebook_tr.
alter table public.publicaciones_redes drop constraint if exists publicaciones_redes_red_check;
alter table public.publicaciones_redes
  add constraint publicaciones_redes_red_check check (red in ('instagram', 'facebook', 'facebook_ar', 'facebook_hi', 'facebook_tr', 'correo', 'youtube', 'telegram'));
