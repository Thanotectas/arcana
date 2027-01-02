-- Arcana: la segunda parte del huevo de Año Nuevo (/suerte/segunda/<lectura>).
--
-- Una fila por vaso, desde que la persona guarda un tema o vuelve: qué quiso mirar, cuándo le llegó el correo, cuándo
-- volvió, por dónde y qué contestó. Sirve para devolverle su lectura como la dejó y para medir cuántas personas vuelven.
-- No guarda textos escritos por la persona. Solo el servidor escribe y lee. Se borra con su lectura o su cuenta.
create table if not exists public.suerte_segunda (
  lectura_id     uuid primary key references public.lecturas (id) on delete cascade,
  usuario_id     uuid not null references public.perfiles (id) on delete cascade,
  tema           text check (tema in ('amor', 'trabajo', 'dinero', 'casa', 'viaje')),
  respuesta      text check (respuesta in ('si', 'no', 'otra')),
  via            text check (via in ('correo', 'calendario', 'pagina')),
  avisada_en     timestamptz,
  abierta_en     timestamptz,
  respondida_en  timestamptz,
  creado_en      timestamptz not null default now()
);

create index if not exists suerte_segunda_usuario on public.suerte_segunda (usuario_id);

alter table public.suerte_segunda enable row level security;
revoke all on public.suerte_segunda from anon, authenticated;

-- El correo del día en que se abre queda registrado como los demás.
alter table public.correos drop constraint if exists correos_tipo_check;
alter table public.correos
  add constraint correos_tipo_check check (tipo in ('carta_activo', 'regreso_7', 'regreso_30', 'probadores', 'regalo_vaso', 'comunidad', 'regalo_creditos', 'promo_viernes', 'recuperar_compra', 'promo_extendida', 'probadores_reto', 'promo_diciembre', 'suerte_segunda'));
