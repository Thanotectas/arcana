"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { accionAdjuntar, accionPermisoSubida } from "./acciones";

/** Sube varios MP4 a la vez; cada uno queda en las filas que esperan su nombre de archivo. */
export function SubirVideos({ esperados }: { esperados: string[] }) {
  const [lineas, setLineas] = useState<string[]>([]);
  const [ocupado, setOcupado] = useState(false);

  async function subir(archivos: FileList | null) {
    if (!archivos?.length) return;
    setOcupado(true);
    setLineas([]);
    const anotar = (t: string) => setLineas((l) => [...l, t]);
    for (const a of Array.from(archivos)) {
      if (!esperados.includes(a.name)) {
        anotar(`⚠️ ${a.name}: ninguna publicación espera ese nombre (revisa que sea exacto).`);
        continue;
      }
      if (a.size > 50 * 1024 * 1024) {
        anotar(`⚠️ ${a.name}: pesa más de 50 MB.`);
        continue;
      }
      anotar(`⏳ ${a.name}: subiendo…`);
      const permiso = await accionPermisoSubida(a.name);
      if (!permiso.ruta || !permiso.token) {
        anotar(`❌ ${a.name}: ${permiso.error ?? "no se pudo preparar"}`);
        continue;
      }
      const { error } = await createClient().storage.from("redes").uploadToSignedUrl(permiso.ruta, permiso.token, a, { contentType: "video/mp4" });
      if (error) {
        anotar(`❌ ${a.name}: ${error.message}`);
        continue;
      }
      const r = await accionAdjuntar(a.name, permiso.ruta);
      anotar(r.error ? `❌ ${a.name}: ${r.error}` : `✅ ${a.name}: listo para ${r.filas} publicación${r.filas === 1 ? "" : "es"}`);
    }
    setOcupado(false);
  }

  return (
    <div className="space-y-3">
      <label className="block space-y-1 text-sm">
        <span className="text-texto-suave">Elige los MP4 (puedes seleccionar varios a la vez; el nombre tiene que ser el que aparece en la lista)</span>
        <input type="file" accept="video/mp4" multiple disabled={ocupado} onChange={(e) => subir(e.target.files)} className="block text-sm" />
      </label>
      {lineas.length > 0 && (
        <ul className="space-y-1 text-sm">
          {lineas.map((l, i) => (
            <li key={i}>{l}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
