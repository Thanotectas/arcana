-- Arcana: cuánta gente sale hacia Google Play y desde dónde (anónimo, como 0055).
-- «ir_play»: tocó un botón o un enlace miarcana.com/play/... y salió hacia la ficha de Google Play.
-- «resena»: dentro de la app de Google Play, tocó la invitación a dejar su reseña.
-- «canal»: web:app, web:lectura, instagram:bio, youtube:amor-2027… Nunca identifica a la persona.
alter table public.app_eventos add column if not exists canal text;
alter table public.app_eventos drop constraint if exists app_eventos_evento_check;
alter table public.app_eventos add constraint app_eventos_evento_check check (evento in ('instalada', 'abierta', 'ir_play', 'resena'));
alter table public.app_eventos drop constraint if exists app_eventos_plataforma_check;
alter table public.app_eventos add constraint app_eventos_plataforma_check check (plataforma in ('pwa', 'android', 'web'));
