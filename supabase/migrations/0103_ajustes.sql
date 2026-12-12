-- Ajustes internos del servidor (clave → valor) que no son secretos ni van en Vercel, por ejemplo el id del secreto
-- de ElevenLabs registrado en LiveAvatar (el id no es la clave: solo la nombra). Solo el servidor (service_role) lo lee.
create table if not exists public.ajustes (
  clave text primary key,
  valor text not null,
  actualizado_en timestamptz not null default now()
);
alter table public.ajustes enable row level security;
