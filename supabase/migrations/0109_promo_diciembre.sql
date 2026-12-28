-- Arcana: promoción de diciembre de 2026 (−20 % en todos los paquetes para cuentas creadas antes del 1 de
-- diciembre, hasta el 31 a medianoche de Bogotá). El descuento lo aplica el servidor al crear la orden
-- (src/lib/promo-diciembre.ts); aquí solo se admite el tipo de correo para registrar el envío una vez por persona.
alter table public.correos drop constraint if exists correos_tipo_check;
alter table public.correos
  add constraint correos_tipo_check check (tipo in ('carta_activo', 'regreso_7', 'regreso_30', 'probadores', 'regalo_vaso', 'comunidad', 'regalo_creditos', 'promo_viernes', 'recuperar_compra', 'promo_extendida', 'probadores_reto', 'promo_diciembre'));
