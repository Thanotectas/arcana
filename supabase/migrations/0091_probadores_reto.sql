-- Arcana: correo a los probadores de Google Play (2 dic 2026): 20 créditos y dos semanas de uso diario y comentarios.
alter table public.correos drop constraint if exists correos_tipo_check;
alter table public.correos
  add constraint correos_tipo_check check (tipo in ('carta_activo', 'regreso_7', 'regreso_30', 'probadores', 'regalo_vaso', 'comunidad', 'regalo_creditos', 'promo_viernes', 'recuperar_compra', 'promo_extendida', 'probadores_reto'));
