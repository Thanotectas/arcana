/**
 * Videos del sitio y de redes: bucket público «videos» de Supabase (antes vivían en public/videos y viajaban en cada
 * despliegue de Vercel). Se suben con la función de borde subir-video, con la misma ruta que tenían en public/videos.
 */
export const VIDEOS = `${(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").replace(/\/$/, "")}/storage/v1/object/public/videos`;

/** URL pública de un archivo del bucket, p. ej. urlVideo("portada/velas.mp4"). */
export const urlVideo = (ruta: string) => `${VIDEOS}/${ruta.replace(/^\/+/, "")}`;
