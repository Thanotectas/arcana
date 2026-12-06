-- Dos cuentas de TikTok: 1 = español (@miarcana4), 2 = árabe. Cada envío guarda a qué cuenta fue.
alter table public.tiktok_cuenta drop constraint if exists tiktok_cuenta_id_check;
alter table public.tiktok_cuenta add constraint tiktok_cuenta_id_check check (id in (1, 2));
alter table public.publicaciones_tiktok add column if not exists cuenta smallint not null default 1;
alter table public.publicaciones_tiktok drop constraint if exists publicaciones_tiktok_cuenta_check;
alter table public.publicaciones_tiktok add constraint publicaciones_tiktok_cuenta_check check (cuenta in (1, 2));
