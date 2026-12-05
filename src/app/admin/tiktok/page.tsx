import type { Metadata } from "next";
import Link from "next/link";
import { requerirAdmin } from "@/lib/admin";
import { RespuestasTiktok } from "./RespuestasTiktok";
import { VIDEOS_TIKTOK } from "./videos";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Respuestas para TikTok", robots: { index: false, follow: false } };

/**
 * TikTok no deja que la app responda comentarios (la Content Posting API solo publica). Mientras tanto, aquí se pegan
 * los comentarios de un video y salen las respuestas de Sibila con la cuenta hecha, listas para copiar.
 */
export default async function PaginaTiktok() {
  await requerirAdmin();
  return (
    <main className="mx-auto max-w-3xl space-y-6">
      <Link href="/admin" className="text-sm text-oro-suave underline">← Administración</Link>
      <div>
        <h1 className="font-display text-4xl font-semibold">Respuestas para TikTok</h1>
        <p className="mt-2 text-texto-suave">
          Elige el video, pega los comentarios (uno por línea) y Sibila calcula cada respuesta igual que en Instagram, con la misma tabla
          fija y en el idioma de cada persona. Toca «Copiar» y pégala como respuesta en TikTok. Máximo 150 caracteres por respuesta.
        </p>
      </div>
      <RespuestasTiktok videos={VIDEOS_TIKTOK} />
    </main>
  );
}
