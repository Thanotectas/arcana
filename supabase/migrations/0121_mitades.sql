-- ---------------------------------------------------------------------------
-- Arcana: «Dos mitades», la lectura que se abre cuando entra la otra persona (/mitades y /m/<codigo>).
--
-- Cada fila es un par. De cada persona se guarda su nombre y lo ya calculado (signos, letras o números): la fecha de
-- nacimiento no se guarda nunca. `persona_a` y `persona_b` son identificadores al azar de cada navegador; sirven para saber
-- quién es quién en el enlace y para medir a cuántos trae cada persona. Solo el servidor escribe y lee.
-- Se enciende con la fila `mitades` de `ajustes` (o en /admin/mitades). Sin esa fila, nadie ve nada nuevo.
create table if not exists public.mitades (
  codigo         text primary key check (codigo ~ '^[a-z0-9]{10}$'),
  idioma         text not null check (idioma in ('es', 'ar', 'tr', 'hi')),
  relacion       text not null check (relacion in ('pareja', 'especial', 'amistad', 'familia')),
  a              jsonb not null,
  b              jsonb,
  persona_a      uuid not null,
  persona_b      uuid,
  usuario_a      uuid references public.perfiles (id) on delete set null,
  usuario_b      uuid references public.perfiles (id) on delete set null,
  desde          text,                       -- el par del que venía quien creó este (la cadena de invitaciones)
  pais           text,
  creado_en      timestamptz not null default now(),
  compartido_en  timestamptz,
  abierto_en     timestamptz,                -- primera vez que alguien distinto de quien lo creó abrió el enlace
  completado_en  timestamptz,
  mensaje        text,                       -- lo que Sibila les escribe a los dos (una sola vez por par)
  mensaje_desde  timestamptz,                -- cuándo empezó a escribirse; evita que se pague dos veces
  mensaje_por    uuid references public.perfiles (id) on delete set null,
  mensaje_en     timestamptz,
  check ((b is null) = (completado_en is null)),
  check (persona_b is distinct from persona_a)
);

create index if not exists mitades_persona_a_idx on public.mitades (persona_a, creado_en desc);
create index if not exists mitades_creado_idx on public.mitades (creado_en desc);
create index if not exists mitades_mensaje_por_idx on public.mitades (mensaje_por, mensaje_en desc) where mensaje_por is not null;

alter table public.mitades enable row level security;
revoke all on public.mitades from anon, authenticated;
