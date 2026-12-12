import type { Metadata } from "next";
import Link from "next/link";
import { requerirAdmin } from "@/lib/admin";
import { AVATARES_PRUEBA } from "@/lib/liveavatar";
import { VideollamadaPrueba } from "./VideollamadaPrueba";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Videollamada con Sibila (prueba)", robots: { index: false, follow: false } };

/** Prueba técnica de la videollamada: avatar de LiveAvatar con la voz y el agente de Sibila (solo administración). */
export default async function PaginaVideollamada() {
  await requerirAdmin();
  return (
    <main className="mx-auto max-w-3xl space-y-6">
      <Link href="/admin" className="text-sm text-oro-suave underline">← Administración</Link>
      <div>
        <h1 className="font-display text-4xl font-semibold">Videollamada con Sibila · prueba</h1>
        <p className="mt-2 text-texto-suave">
          Avatar de la biblioteca de LiveAvatar (cuenta gratis: 2 minutos por sesión, con marca de agua) movido por la voz y el agente de
          Sibila en ElevenLabs. Sirve para medir si los labios van con la voz, cuánto tarda en responder y si la elección de cartas funciona.
          Cada sesión gasta unos 2 de los 10 créditos gratis de LiveAvatar.
        </p>
      </div>
      <VideollamadaPrueba avatares={AVATARES_PRUEBA.map((a) => ({ id: a.id, nombre: a.nombre }))} />
    </main>
  );
}
