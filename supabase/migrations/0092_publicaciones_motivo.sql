-- Arcana: por qué el agente de redes eligió cada función de la semana.
-- «rendimiento»: la eligió por las interacciones medias de los últimos 60 días
-- (miércoles y viernes); «rotacion»: la siguiente de la rotación. Nulo en los
-- días que no presentan una función (pregunta, oferta, signo, luna…).
alter table public.publicaciones_programadas
  add column if not exists motivo text check (motivo in ('rendimiento', 'rotacion')),
  add column if not exists puntaje real;

-- Todo lo generado hasta hoy salió de la rotación.
update public.publicaciones_programadas
   set motivo = 'rotacion'
 where motivo is null and tipo in ('guia', 'producto');
