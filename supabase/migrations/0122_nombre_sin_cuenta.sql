-- Arcana: lectura del nombre sin cuenta (/abjad). SIN APLICAR: espera el sí de Alejandro.
--
-- Una fila por paso del recorrido (visita, resultado visto, mensaje de Sibila, compartido, cuenta creada), para medir la
-- prueba y para el tope diario de mensajes de IA. No guarda el nombre que se escribió ni la IP. La huella no se puede
-- revertir: en «mensaje» sale de la IP, el navegador y el día (cambia cada día); en «cuenta», del id de la cuenta, solo
-- para no contarla dos veces. Solo el servidor escribe y lee.
create table if not exists public.nombre_libre (
  id         bigint generated always as identity primary key,
  creado_en  timestamptz not null default now(),
  evento     text not null check (evento in ('visita', 'resultado', 'mensaje', 'compartido', 'cuenta')),
  idioma     text not null check (char_length(idioma) = 2),
  origen     text check (char_length(origen) <= 32),
  pais       text check (char_length(pais) = 2),
  huella     text check (char_length(huella) <= 64)
);

create index if not exists nombre_libre_evento_idx on public.nombre_libre (evento, creado_en);
create unique index if not exists nombre_libre_cuenta_idx on public.nombre_libre (huella) where evento = 'cuenta';

alter table public.nombre_libre enable row level security;
revoke all on public.nombre_libre from anon, authenticated;

-- Para encenderla después: insert into public.ajustes (clave, valor) values ('nombre_libre', 'ar'); (o 'ar,mensaje' con el mensaje de Sibila)
-- o con el botón de /admin/nombre. Para apagarla: valor vacío.
