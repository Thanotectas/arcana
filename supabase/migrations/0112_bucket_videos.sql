-- Videos del sitio y de redes (antes en public/videos, dentro de cada despliegue de Vercel).
-- Bucket público de solo lectura: se sirven por URL pública y solo el rol de servicio puede escribir.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('videos', 'videos', true, 52428800, array['video/mp4', 'image/jpeg'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

-- Claves internas que solo lee el rol de servicio (RLS activo y sin políticas).
-- «subir_video» protege la función de borde subir-video, que deja archivos en el bucket videos.
create table if not exists public.claves_internas (
  nombre text primary key,
  valor text not null,
  creada_en timestamptz not null default now()
);
alter table public.claves_internas enable row level security;
insert into public.claves_internas (nombre, valor)
values ('subir_video', encode(extensions.gen_random_bytes(24), 'hex'))
on conflict (nombre) do nothing;
