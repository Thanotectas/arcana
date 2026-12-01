-- Arcana: correo a quien dejó una compra sin terminar (orden pendiente) y sus códigos.
alter table public.correos drop constraint if exists correos_tipo_check;
alter table public.correos
  add constraint correos_tipo_check check (tipo in ('carta_activo', 'regreso_7', 'regreso_30', 'probadores', 'regalo_vaso', 'comunidad', 'regalo_creditos', 'promo_viernes', 'recuperar_compra'));

insert into public.codigos_oferta (codigo, creditos_extra, paquetes, cupo, vence_en, activo, nota) values
  ('TIRADA', 3, null, 300, null, true, 'Correo a quien dejó una compra sin terminar: +3 créditos en esa compra'),
  ('VUELVE5', 5, null, 30, '2027-01-16 04:59:59+00', true, 'Correo a quien dejó sin terminar una compra con un código de promoción que ya venció (BLACK, WHITE): conserva los +5')
on conflict (codigo) do nothing;
