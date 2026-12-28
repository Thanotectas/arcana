-- Arcana: retiro de embajadores por Western Union (cobro en efectivo), para países
-- donde no sirven Nequi, Daviplata, banco colombiano ni PayPal (p. ej. Yemen).
-- En datos_pago va la ciudad y el país de cobro; el titular debe coincidir con el documento.
alter table public.embajadores drop constraint if exists embajadores_metodo_pago_check;
alter table public.embajadores add constraint embajadores_metodo_pago_check
  check (metodo_pago in ('nequi', 'daviplata', 'banco', 'paypal', 'remesa'));

create or replace function public.guardar_pago_embajador(p_metodo text, p_datos text, p_titular text)
returns boolean
language plpgsql
security definer
set search_path to ''
as $function$
begin
  if p_metodo not in ('nequi', 'daviplata', 'banco', 'paypal', 'remesa') then return false; end if;
  update public.embajadores
     set metodo_pago = p_metodo, datos_pago = left(trim(p_datos), 160), titular = left(trim(p_titular), 120), actualizado_en = now()
   where usuario_id = auth.uid();
  return found;
end;
$function$;
