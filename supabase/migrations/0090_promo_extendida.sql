-- Arcana: Black Friday extendido (1 dic 2026): correo a todas las cuentas con +2 créditos hasta la medianoche de Bogotá.
alter table public.correos drop constraint if exists correos_tipo_check;
alter table public.correos
  add constraint correos_tipo_check check (tipo in ('carta_activo', 'regreso_7', 'regreso_30', 'probadores', 'regalo_vaso', 'comunidad', 'regalo_creditos', 'promo_viernes', 'recuperar_compra', 'promo_extendida'));
insert into public.codigos_oferta (codigo, creditos_extra, paquetes, cupo, vence_en, activo, nota) values
  ('BLACK2', 2, null, null, '2026-12-02 04:59:59+00', true, 'Black Friday extendido (correo del 1 dic 2026): +2 créditos en cualquier paquete hasta la medianoche de Bogotá'),
  ('WHITE2', 2, null, null, '2026-12-02 04:59:59+00', true, 'الجمعة البيضاء ممتدة (correo del 1 dic 2026): +2 créditos hasta la medianoche de Bogotá')
on conflict (codigo) do nothing;
