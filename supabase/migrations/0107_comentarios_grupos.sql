-- Skill 9 de Sibila (14 dic 2026): registro de cada comentario de la ronda en grupos de Facebook, para saber qué
-- gancho, idioma y cierre traen más respuestas y más gente. Lo llena quien hace la ronda (a mano o con Claude) y lo
-- lee la app de crecimiento (solo lectura). Sin datos personales: ni nombres ni textos de otras personas.
-- Aplicada en producción el 14 dic 2026 con el sí del dueño.
create table if not exists public.comentarios_grupos (
  id bigint generated always as identity primary key,
  creado_en timestamptz not null default now(),
  pagina text not null,                       -- como quién se comentó: «Mi Arcana», «Mi Arcana Türkiye», «سيبيلا · Mi Arcana»…
  idioma text not null check (idioma in ('es', 'en', 'pt', 'fr', 'tr', 'ar', 'id', 'hi')),
  grupo text not null,                        -- nombre del grupo
  url_comentario text,                        -- enlace al comentario de Sibila (para volver a medir y a responder)
  practica text,                              -- huevo, velas, taza, mano, tabaco, tarot, sueños, astrologia, otra
  apertura text check (apertura in ('senalar', 'comparar', 'preguntar', 'emocion', 'tradicion')),
  lleva_pregunta boolean not null default false,
  lleva_invitacion boolean not null default false,
  destino_invitacion text,                    -- web, grupo, app
  reacciones int,
  respuestas int,
  sibila_volvio boolean not null default false, -- si Sibila contestó a quien respondió (conversación que sigue)
  medido_en timestamptz
);
create index if not exists comentarios_grupos_creado_idx on public.comentarios_grupos (creado_en desc);
alter table public.comentarios_grupos enable row level security;
-- Sin políticas: solo el servidor (clave de servicio) lee y escribe.

-- Resumen de 30 días por idioma, apertura y cierre, para la app de crecimiento.
create or replace view public.comentarios_grupos_resumen with (security_invoker = true) as
select
  idioma,
  apertura,
  lleva_pregunta,
  lleva_invitacion,
  count(*) as comentarios,
  round(avg(reacciones)::numeric, 1) as reacciones_media,
  round(avg(respuestas)::numeric, 1) as respuestas_media,
  count(*) filter (where respuestas > 0) as con_respuesta
from public.comentarios_grupos
where creado_en > now() - interval '30 days' and medido_en is not null
group by idioma, apertura, lleva_pregunta, lleva_invitacion;
