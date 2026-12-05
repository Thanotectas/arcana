"use client";

import { useState } from "react";
import { accionRespuestasTiktok, type FilaTiktok } from "./acciones";

interface Video {
  id: string;
  titulo: string;
  texto: string;
  pide: string;
}

export function RespuestasTiktok({ videos }: { videos: Video[] }) {
  const [videoId, setVideoId] = useState(videos[0]?.id ?? "otro");
  const [textoPropio, setTextoPropio] = useState("");
  const [comentarios, setComentarios] = useState("");
  const [filas, setFilas] = useState<FilaTiktok[]>([]);
  const [copiada, setCopiada] = useState<number | null>(null);
  const [ocupado, setOcupado] = useState(false);

  const video = videos.find((v) => v.id === videoId);
  const publicacion = video ? video.texto : textoPropio;

  async function calcular() {
    setOcupado(true);
    setFilas(await accionRespuestasTiktok({ publicacion, comentarios }));
    setCopiada(null);
    setOcupado(false);
  }

  async function copiar(i: number, texto: string) {
    try {
      await navigator.clipboard.writeText(texto);
      setCopiada(i);
    } catch {
      setCopiada(null);
    }
  }

  const respondidas = filas.filter((f) => f.respuesta).length;

  return (
    <div className="space-y-5">
      <label className="block space-y-1 text-sm">
        <span className="text-texto-suave">Video</span>
        <select value={videoId} onChange={(e) => setVideoId(e.target.value)} className="campo w-full">
          {videos.map((v) => (
            <option key={v.id} value={v.id}>{v.titulo}: piden {v.pide}</option>
          ))}
          <option value="otro">Otro video: pegar su texto</option>
        </select>
      </label>
      {videoId === "otro" && (
        <label className="block space-y-1 text-sm">
          <span className="text-texto-suave">Texto del video (debe llevar la frase del juego: حساب الجُمَّل, رقم حياتك, أول حرف…)</span>
          <textarea value={textoPropio} onChange={(e) => setTextoPropio(e.target.value)} rows={3} dir="auto" className="campo w-full text-sm" />
        </label>
      )}
      <label className="block space-y-1 text-sm">
        <span className="text-texto-suave">Comentarios, uno por línea</span>
        <textarea value={comentarios} onChange={(e) => setComentarios(e.target.value)} rows={8} dir="auto" className="campo w-full text-sm" placeholder={"فاطمة\nأحمد\n14/03/1995"} />
      </label>
      <button type="button" disabled={ocupado || !comentarios.trim() || !publicacion.trim()} onClick={calcular} className="boton boton-primario">
        {ocupado ? "Calculando…" : "Calcular respuestas"}
      </button>

      {filas.length > 0 && (
        <div className="space-y-3">
          <p className="text-sm text-texto-suave">{respondidas} de {filas.length} con respuesta. Las demás no traen lo que el video pide: contéstalas a mano o déjalas.</p>
          {filas.map((f, i) => (
            <div key={i} className="rounded-xl border border-borde p-3 text-sm">
              <p dir="auto" className="text-texto-suave">💬 {f.comentario}</p>
              {f.respuesta ? (
                <div className="mt-2 flex items-start gap-3">
                  <p dir="auto" className="flex-1 whitespace-pre-wrap">{f.respuesta}</p>
                  <button type="button" onClick={() => copiar(i, f.respuesta ?? "")} className="boton boton-secundario shrink-0 px-3 py-1 text-xs">
                    {copiada === i ? "Copiada ✓" : "Copiar"}
                  </button>
                </div>
              ) : (
                <p className="mt-2 text-xs text-texto-suave">Sin respuesta automática.</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
