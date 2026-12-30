-- Arcana: prueba de matrimonio para la India (/gunas y /vivah-yog). SIN APLICAR: espera el sí de Alejandro.
--
-- 1. Tipo de lectura «vivah_yog» («¿Cuándo me caso?»). Sin esto la lectura no se puede guardar.
alter table public.lecturas drop constraint if exists lecturas_tipo_check;
alter table public.lecturas
  add constraint lecturas_tipo_check
  check (tipo in ('tarot_carta', 'tarot_tres', 'tarot_celta', 'carta_astral', 'numerologia', 'compatibilidad', 'quiromancia', 'iching', 'chino', 'cruce', 'suenos', 'sinastria', 'chocolate', 'velas', 'aura', 'tabaco',
                  'revolucion_solar', 'baraja_espanola', 'lenormand', 'runas', 'pendulo', 'cafe', 'huevo', 'maya', 'vidas_pasadas', 'akashicos',
                  'kundli', 'kundli_milan', 'weton', 'weton_jodoh', 'abjad', 'geomancia', 'marsella', 'iskambil', 'yildizname', 'firasa', 'endulzamiento', 'ritual_foto', 'vivah_yog'));

-- 2. Una fila por paso (visita, resultado, compartido, toque hacia la lectura de pago), para medir la prueba. No guarda
--    nombres, fechas de nacimiento ni IP. Solo el servidor escribe y lee.
create table if not exists public.boda_pasos (
  id         bigint generated always as identity primary key,
  creado_en  timestamptz not null default now(),
  evento     text not null check (evento in ('visita', 'resultado', 'compartido', 'siguiente')),
  pagina     text not null check (pagina in ('gunas', 'boda')),
  idioma     text not null check (char_length(idioma) = 2),
  origen     text check (char_length(origen) <= 32),
  pais       text check (char_length(pais) = 2)
);

create index if not exists boda_pasos_idx on public.boda_pasos (pagina, idioma, evento, creado_en);

alter table public.boda_pasos enable row level security;
revoke all on public.boda_pasos from anon, authenticated;

-- Para encender: insert into public.ajustes (clave, valor) values ('boda_india', 'gunas_hi,boda_hi'); o los botones de
-- /admin/boda. Para apagar: valor vacío.
