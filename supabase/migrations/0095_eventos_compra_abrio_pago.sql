-- Nuevo paso del embudo de compra: «abrio_pago» = la persona salió hacia la pasarela (PayPal o Bold), con via = proveedor.
alter table public.eventos_compra drop constraint eventos_compra_evento_check;
alter table public.eventos_compra add constraint eventos_compra_evento_check
  check (evento = any (array['vio_paquetes', 'vio_invitacion', 'toco_comprar', 'abrio_pago']));
