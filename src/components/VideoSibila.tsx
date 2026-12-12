"use client";

import { useEffect, useRef } from "react";

const VIDEO = "/marca/sibila/hablando.mp4";
const POSTER = "/marca/sibila/base.jpg";

/**
 * Sibila en pantalla, como en una videollamada: mientras habla (o escribe) se mueve y mueve los labios; cuando
 * escucha, el video se detiene en un cuadro y queda quieta. El cuadro se recorta sobre su rostro.
 */
export function VideoSibila({ hablando, alt, className = "" }: { hablando: boolean; alt: string; className?: string }) {
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (hablando) void v.play().catch(() => {});
    else v.pause();
  }, [hablando]);

  return (
    <div className={`relative overflow-hidden rounded-2xl border border-oro/30 bg-black shadow-lg ${className}`}>
      <video
        ref={video}
        src={VIDEO}
        poster={POSTER}
        muted
        loop
        playsInline
        preload="auto"
        aria-label={alt}
        className="h-full w-full object-cover"
        style={{ objectPosition: "32% 30%" }}
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-black/50 to-transparent" aria-hidden />
    </div>
  );
}
