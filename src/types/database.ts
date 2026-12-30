/**
 * Tipos de la base de datos (espejo de supabase/migrations/).
 * Cuando el esquema crezca, regenerar con:
 *   npx supabase gen types typescript --project-id <id> > src/types/database.ts
 */
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

type PerfilRow = {
  id: string;
  nombre: string | null;
  fecha_nacimiento: string | null;
  hora_nacimiento: string | null;
  lugar_nacimiento: string | null;
  latitud: number | null;
  longitud: number | null;
  zona_horaria: string | null;
  creditos: number;
  ilimitado: boolean;
  idioma: string;
  codigo_invitacion: string | null;
  invitado_por: string | null;
  invitacion_premiada: boolean;
  circulo_hasta: string | null;
  bienvenida_dada: boolean;
  recibe_correos: boolean;
  /** Red por la que llegó al registrarse (youtube, instagram, tiktok, …); null si no se supo. */
  origen: string | null;
  origen_detalle: string | null;
  /** País desde el que se creó la cuenta (código ISO de Vercel); null en cuentas anteriores a la 0050. */
  pais: string | null;
  creado_en: string;
  actualizado_en: string;
};

type CorreoRow = {
  id: number;
  usuario_id: string;
  tipo: string;
  asunto: string;
  estado: string;
  id_proveedor: string | null;
  detalle: string | null;
  creado_en: string;
};

type MovimientoRow = {
  id: number;
  usuario_id: string;
  cantidad: number;
  motivo: string;
  referencia: string | null;
  creado_en: string;
};

type LecturaRow = {
  id: string;
  usuario_id: string;
  tipo: string;
  titulo: string;
  entrada: Json;
  resultado: Json;
  interpretacion: string | null;
  creditos_usados: number;
  estado: "pendiente" | "generando" | "lista" | "error";
  generando_desde: string | null;
  creado_en: string;
};

type OrdenRow = {
  id: string;
  usuario_id: string;
  paquete: string;
  creditos: number;
  monto_centavos: number;
  moneda: string;
  referencia: string;
  estado: string;
  transaccion_id: string | null;
  metodo_pago: string | null;
  /** Pago real hecho para probar el flujo; fuera de las métricas de ventas. */
  es_prueba: boolean;
  /** Código de oferta aplicado (créditos extra ya sumados en `creditos`). */
  codigo: string | null;
  /** Red de la cookie de origen al comprar; null si no la había. */
  origen: string | null;
  creado_en: string;
  actualizado_en: string;
};

type CodigoOfertaRow = {
  codigo: string;
  creditos_extra: number;
  paquetes: string[] | null;
  cupo: number | null;
  vence_en: string | null;
  activo: boolean;
  nota: string | null;
  creado_en: string;
};

type PreguntaRow = {
  id: string;
  lectura_id: string;
  usuario_id: string;
  pregunta: string;
  respuesta: string | null;
  estado: string;
  creditos_usados: number;
  creado_en: string;
};

type ConsultaRow = {
  id: string;
  usuario_id: string;
  idioma: string;
  vence_en: string;
  minutos: number;
  creditos_usados: number;
  gratis: boolean;
  cartas: Json;
  modo: "chat" | "voz" | "video";
  /** «Pregunta suelta»: cuántos mensajes puede mandar la persona; null = por tiempo. */
  preguntas_max: number | null;
  mercado: string | null;
  /** Segundos que la persona guardó al terminar antes de tiempo (para retomarlos otro día). */
  guardado_seg: number;
  pausada_en: string | null;
  creado_en: string;
};

type ConsultaMensajeRow = {
  id: number;
  consulta_id: string;
  usuario_id: string;
  rol: "persona" | "sibila";
  texto: string;
  creado_en: string;
};

type MensajeAsistenteRow = {
  id: string;
  usuario_id: string;
  rol: "persona" | "asistente";
  contenido: string;
  estado: "pendiente" | "lista" | "error";
  creditos_usados: number;
  creado_en: string;
};

type MensajeDiarioRow = {
  id: number;
  usuario_id: string;
  fecha: string;
  idioma: string;
  contenido: string;
  creado_en: string;
};

type HoroscopoRow = {
  id: number;
  signo: string;
  fecha: string;
  idioma: string;
  contenido: string;
  creado_en: string;
};

/** Un par de «Dos mitades» (migración 0121). De cada persona, su nombre y lo ya calculado; nunca la fecha de nacimiento. */
export type MitadesRow = {
  codigo: string;
  idioma: string;
  relacion: string;
  a: Json;
  b: Json | null;
  persona_a: string;
  persona_b: string | null;
  usuario_a: string | null;
  usuario_b: string | null;
  desde: string | null;
  pais: string | null;
  creado_en: string;
  compartido_en: string | null;
  abierto_en: string | null;
  completado_en: string | null;
  mensaje: string | null;
  mensaje_desde: string | null;
  mensaje_por: string | null;
  mensaje_en: string | null;
};

type Insertable<T, Opcionales extends keyof T> = Omit<T, Opcionales> & Partial<Pick<T, Opcionales>>;

type ComunidadMensajeRow = {
  id: number;
  fecha: string;
  usuario_id: string | null;
  autor: string;
  es_sibila: boolean;
  respuesta_a: number | null;
  idioma: string;
  texto: string;
  estado: "publicado" | "oculto" | "revision";
  motivo: string | null;
  /** «carta» (la carta del día) o «mundo» (la pregunta del mundo, sin esoterismo). */
  hilo: "carta" | "mundo";
  creado_en: string;
};

type ComunidadTraduccionRow = { mensaje_id: number; idioma: string; texto: string };
type EscuelaInscripcionRow = { usuario_id: string; curso: string; creditos: number; carta: string | null; carta_audio: string | null; nombre: string | null; zona: string | null; intencion_cierre: string | null; intencion_vela: string | null; trato: string | null; creado_en: string; reembolsado_en: string | null; garantia_usada: boolean };
type EscuelaAudioRow = { clave: string; url: string; creado_en: string };
type EscuelaProgresoRow = { usuario_id: string; curso: string; leccion: number; respuestas: Json; comentario: string | null; comentario_audio: string | null; notas: Json; intentos: number; completada_en: string | null; actualizado_en: string };
type IaUsoRow = { id: number; funcion: string; modelo: string; entrada: number; salida: number; cache_lectura: number; cache_escritura: number; costo_usd: number; creado_en: string };
type RedesSombraRow = { id: number; id_meta: string; red: string; tipo: string; idioma: string | null; texto: string; enviada: string; haiku: string | null; haiku_defectuosa: boolean | null; haiku_ms: number | null; error: string | null; creado_en: string };
type ListaEsperaRow = { id: number; curso: string; correo: string; usuario_id: string | null; idioma: string; origen: string | null; creado_en: string };
type BibliotecaTraduccionRow = { slug: string; idioma: string; version: string; ficha: Json | null; creado_en: string };
type ComunidadReaccionRow = { mensaje_id: number; usuario_id: string; emoji: "✨" | "🔮" | "🙏"; creado_en: string };
type ComunidadReporteRow = { mensaje_id: number; usuario_id: string; creado_en: string };

type SuscripcionPushRow = {
  id: number;
  usuario_id: string;
  endpoint: string;
  p256dh: string;
  auth: string;
  idioma: string;
  agente: string | null;
  creado_en: string;
  ultimo_aviso: string | null;
};

type PublicacionProgramadaRow = {
  id: string;
  semana: string;
  fecha: string;
  tipo: "guia" | "pregunta" | "producto" | "oferta" | "luna" | "signo" | "reflexion";
  redes: string[];
  etiqueta: string;
  titulo: string;
  extracto: string;
  texto: string;
  simbolos: string[];
  carta: string | null;
  enlace: string;
  pie: string;
  estado: "borrador" | "aprobada" | "publicando" | "publicada" | "descartada" | "error";
  resultados: Record<string, { id?: string; error?: string; formato?: "reel" | "imagen" }>;
  detalle: string | null;
  creado_en: string;
  actualizado_en: string;
  publicado_en: string | null;
  /** Nota del filtro de calidad (1 a 5) y su motivo; columnas de la migración 0117. */
  calidad: number | null;
  calidad_motivo: string | null;
};

type TiktokCuentaRow = {
  id: number;
  open_id: string;
  nombre: string | null;
  usuario: string | null;
  avatar: string | null;
  access_token: string;
  refresh_token: string;
  expira_en: string;
  refresh_expira_en: string | null;
  scopes: string | null;
  conectada_en: string;
  actualizado_en: string;
};

type PublicacionTiktokRow = {
  id: number;
  publish_id: string | null;
  modo: "borrador" | "directo";
  titulo: string | null;
  video: string;
  privacidad: string | null;
  estado: "enviando" | "procesando" | "en_borradores" | "publicada" | "error";
  post_id: string | null;
  detalle: string | null;
  /** 1 = cuenta en español, 2 = cuenta en árabe. */
  cuenta: number;
  creado_en: string;
  actualizado_en: string;
};

type PinterestCuentaRow = {
  idioma: "es" | "en" | "tr" | "ar" | "hi";
  usuario: string | null;
  refresh_token: string;
  access_token: string | null;
  expira_en: string | null;
  /** Tableros creados en la cuenta: clave → id de Pinterest. */
  tableros: Json;
  conectada_en: string;
  actualizado_en: string;
};

type VideoProgramadoRow = {
  id: number;
  /** Nombre del MP4 que espera esta fila (la subida se empareja por nombre). */
  archivo: string;
  video: string | null;
  red: "instagram" | "facebook" | "youtube" | "pinterest";
  idioma: "es" | "ar" | "hi" | "tr" | "en";
  texto: string;
  /** YouTube y Pinterest: el título del Short o del pin (si falta, la primera línea del texto). */
  titulo: string | null;
  /** Solo Pinterest: la página de miarcana.com a la que lleva el pin. */
  enlace: string | null;
  /** Solo Pinterest: la clave del tablero (ver TABLEROS en lib/redes/pinterest.ts). */
  tablero: string | null;
  publicar_en: string;
  estado: "esperando_video" | "lista" | "publicando" | "publicada" | "error" | "descartada";
  referencia: string | null;
  detalle: string | null;
  creado_en: string;
  actualizado_en: string;
};

type YoutubeCuentaRow = {
  id: number;
  canal_id: string;
  nombre: string | null;
  usuario: string | null;
  avatar: string | null;
  refresh_token: string;
  access_token: string | null;
  expira_en: string | null;
  conectada_en: string;
  actualizado_en: string;
  comentarios_revisados_en: string | null;
  scopes: string | null;
};

type PublicacionYoutubeRow = {
  id: number;
  video_id: string | null;
  titulo: string;
  video: string;
  privacidad: "public" | "unlisted" | "private";
  estado: "subiendo" | "subido" | "error";
  detalle: string | null;
  creado_en: string;
};

type EnVivoPreguntaRow = {
  id: number;
  mensaje_id: string | null;
  origen: "chat" | "manual" | "pagina" | "facebook" | "instagram" | "sistema";
  tipo: "tarot" | "aura" | "numerologia" | "horoscopo" | "chocolate" | "mano" | "carta" | "sinastria" | "huevo" | "pendulo" | "iching" | "runas" | "lenormand" | "baraja" | "chino";
  imagen: string | null;
  huella: string | null;
  autor: string;
  texto: string;
  signo: string | null;
  estado: "pendiente" | "leyendo" | "leida" | "omitida";
  lectura: string | null;
  cartas: unknown;
  detalle: string | null;
  creado_en: string;
  leida_en: string | null;
};

type EnVivoEstadoRow = {
  id: number;
  live_chat_id: string | null;
  page_token: string | null;
  proxima_consulta: string | null;
  buscado_en: string | null;
  latido_en: string | null;
  cierre_en: string | null;
  despedida_en: string | null;
  pausa_hasta: string | null;
  fb_live_id: string | null;
  fb_desde: string | null;
  fb_buscado_en: string | null;
  fb_detalle: string | null;
  ig_live_id: string | null;
  ig_desde: string | null;
  ig_buscado_en: string | null;
  ig_detalle: string | null;
  juego_pedido_en: string | null;
  juego_carta: string | null;
  juego_inicio: string | null;
  juego_ganador: string | null;
  juego_ganador_en: string | null;
  juego_fin: string | null;
  actualizado_en: string;
  vivo_desde: string | null;
  vivo_en: string | null;
};

type ChatVisitaRow = {
  id: number;
  huella: string;
  idioma: string;
  pregunta: string;
  respuesta: string | null;
  estado: "escribiendo" | "lista" | "error";
  creado_en: string;
};

/** Embudo de compra (migración 0085): ver paquetes, ver la invitación sin créditos, tocar «comprar». */
type EventoCompraRow = {
  id: number;
  usuario_id: string | null;
  evento: "vio_paquetes" | "vio_invitacion" | "toco_comprar" | "abrio_pago";
  paquete: string | null;
  via: string | null;
  pais: string | null;
  idioma: string | null;
  creado_en: string;
};

type ClicRedesRow = {
  id: number;
  fecha: string;
  red: string;
  origen: string;
  dispositivo: "movil" | "escritorio";
  creado_en: string;
};

/** Páginas abiertas por tramo de 10 minutos (migración 0120). */
type VistaPaginaRow = {
  tramo: string;
  ruta: string;
  vistas: number;
};

/** Primera visita de un navegador (migración 0050): sin datos que identifiquen a la persona. */
type VisitaRow = {
  id: number;
  fecha: string;
  origen: string;
  origen_detalle: string | null;
  pais: string | null;
  ruta: string;
  dispositivo: "movil" | "escritorio";
  plataforma: "web" | "android" | "pwa";
  creado_en: string;
};

type SeguidorRedesRow = {
  id: number;
  fecha: string;
  red: string;
  seguidores: number | null;
  detalle: string | null;
  creado_en: string;
};

type MetricaRedesRow = {
  id: number;
  red: "instagram" | "facebook" | "youtube";
  media_id: string;
  origen: "carta_dia" | "programada" | "carrusel" | "video" | "juego";
  referencia: string;
  fecha: string;
  tipo: string;
  formato: string | null;
  idioma: string | null;
  vistas: number | null;
  alcance: number | null;
  me_gusta: number | null;
  comentarios: number | null;
  guardados: number | null;
  compartidos: number | null;
  detalle: string | null;
  actualizado_en: string;
};

type InteraccionRedesRow = {
  id: number;
  red: "instagram" | "facebook" | "youtube";
  tipo: "comentario" | "mensaje";
  id_meta: string;
  remitente_id: string;
  remitente: string | null;
  objeto_id: string | null;
  texto: string;
  respuesta: string | null;
  estado: "pendiente" | "respondida" | "omitida" | "error";
  humano: boolean;
  detalle: string | null;
  creado_en: string;
};

type MensajeTelegramRow = {
  id: number;
  chat_id: number;
  nombre: string | null;
  usuario: string | null;
  rol: "persona" | "asistente";
  contenido: string;
  update_id: number | null;
  tipo: string;
  humano: boolean;
  creado_en: string;
};

type SuscriptorTelegramRow = {
  chat_id: number;
  nombre: string | null;
  activo: boolean;
  idioma: string;
  creado_en: string;
  actualizado_en: string;
};

type MensajeWhatsappRow = {
  id: number;
  telefono: string;
  nombre: string | null;
  rol: "persona" | "asistente";
  contenido: string;
  id_meta: string | null;
  tipo: string;
  humano: boolean;
  creado_en: string;
};

type EmbajadorRow = {
  usuario_id: string;
  desde: string;
  estado: "activo" | "suspendido";
  metodo_pago: "nequi" | "daviplata" | "banco" | "paypal" | "remesa" | null;
  datos_pago: string | null;
  titular: string | null;
  actualizado_en: string;
};

type ComisionRow = {
  id: number;
  embajador_id: string;
  invitado_id: string;
  orden_id: string;
  monto_orden_centavos: number;
  moneda: string;
  comision_cop: number;
  estado: "vigente" | "anulada";
  libera_en: string;
  creado_en: string;
};

type RetiroEmbajadorRow = {
  id: number;
  embajador_id: string;
  tipo: "creditos" | "dinero";
  monto_cop: number;
  creditos: number | null;
  estado: "solicitado" | "pagado" | "rechazado";
  metodo_pago: string | null;
  datos_pago: string | null;
  titular: string | null;
  nota: string | null;
  creado_en: string;
  resuelto_en: string | null;
};

type PublicacionRedRow = {
  id: number;
  red: string;
  tipo: string;
  fecha: string;
  estado: "pendiente" | "publicada" | "error";
  referencia: string | null;
  detalle: string | null;
  /** Datos de la publicación (p. ej. los textos del carrusel semanal). */
  contenido: unknown;
  creado_en: string;
};

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "14.5";
  };
  public: {
    Tables: {
      perfiles: {
        Row: PerfilRow;
        Insert: Insertable<PerfilRow, "nombre" | "fecha_nacimiento" | "hora_nacimiento" | "lugar_nacimiento" | "latitud" | "longitud" | "zona_horaria" | "creditos" | "ilimitado" | "idioma" | "codigo_invitacion" | "invitado_por" | "invitacion_premiada" | "circulo_hasta" | "bienvenida_dada" | "recibe_correos" | "origen" | "origen_detalle" | "pais" | "creado_en" | "actualizado_en">;
        Update: Partial<PerfilRow>;
        Relationships: [];
      };
      movimientos_creditos: {
        Row: MovimientoRow;
        Insert: Insertable<MovimientoRow, "id" | "referencia" | "creado_en">;
        Update: Partial<MovimientoRow>;
        Relationships: [];
      };
      lecturas: {
        Row: LecturaRow;
        Insert: Insertable<LecturaRow, "id" | "entrada" | "resultado" | "interpretacion" | "creditos_usados" | "estado" | "generando_desde" | "creado_en">;
        Update: Partial<LecturaRow>;
        Relationships: [];
      };
      ordenes: {
        Row: OrdenRow;
        Insert: Insertable<OrdenRow, "id" | "moneda" | "estado" | "transaccion_id" | "metodo_pago" | "es_prueba" | "codigo" | "origen" | "creado_en" | "actualizado_en">;
        Update: Partial<OrdenRow>;
        Relationships: [];
      };
      consultas: {
        Row: ConsultaRow;
        Insert: Insertable<ConsultaRow, "id" | "idioma" | "minutos" | "creditos_usados" | "gratis" | "cartas" | "modo" | "creado_en" | "preguntas_max" | "mercado" | "guardado_seg" | "pausada_en">;
        Update: Partial<ConsultaRow>;
        Relationships: [];
      };
      consulta_saldos: {
        Row: { usuario_id: string; modo: "chat" | "voz" | "video"; segundos: number; actualizado_en: string };
        Insert: { usuario_id: string; modo: "chat" | "voz" | "video"; segundos?: number; actualizado_en?: string };
        Update: Partial<{ segundos: number; actualizado_en: string }>;
        Relationships: [];
      };
      ajustes: {
        Row: { clave: string; valor: string; actualizado_en: string };
        Insert: { clave: string; valor: string; actualizado_en?: string };
        Update: Partial<{ clave: string; valor: string; actualizado_en: string }>;
        Relationships: [];
      };
      consultas_mensajes: {
        Row: ConsultaMensajeRow;
        Insert: Insertable<ConsultaMensajeRow, "id" | "creado_en">;
        Update: Partial<ConsultaMensajeRow>;
        Relationships: [];
      };
      preguntas_lectura: {
        Row: PreguntaRow;
        Insert: Insertable<PreguntaRow, "id" | "respuesta" | "estado" | "creditos_usados" | "creado_en">;
        Update: Partial<PreguntaRow>;
        Relationships: [];
      };
      correos: {
        Row: CorreoRow;
        Insert: Insertable<CorreoRow, "id" | "estado" | "id_proveedor" | "detalle" | "creado_en">;
        Update: Partial<CorreoRow>;
        Relationships: [];
      };
      suscripciones_push: {
        Row: SuscripcionPushRow;
        Insert: Insertable<SuscripcionPushRow, "id" | "idioma" | "agente" | "creado_en" | "ultimo_aviso">;
        Update: Partial<SuscripcionPushRow>;
        Relationships: [];
      };
      cartas_dia: {
        Row: { usuario_id: string; fecha: string };
        Insert: { usuario_id: string; fecha: string };
        Update: Partial<{ usuario_id: string; fecha: string }>;
        Relationships: [];
      };
      mensajes_asistente: {
        Row: MensajeAsistenteRow;
        Insert: Insertable<MensajeAsistenteRow, "id" | "estado" | "creditos_usados" | "creado_en">;
        Update: Partial<MensajeAsistenteRow>;
        Relationships: [];
      };
      mensajes_diarios: {
        Row: MensajeDiarioRow;
        Insert: Insertable<MensajeDiarioRow, "id" | "idioma" | "creado_en">;
        Update: Partial<MensajeDiarioRow>;
        Relationships: [];
      };
      publicaciones_redes: {
        Row: PublicacionRedRow;
        Insert: Insertable<PublicacionRedRow, "id" | "estado" | "referencia" | "detalle" | "contenido" | "creado_en">;
        Update: Partial<PublicacionRedRow>;
        Relationships: [];
      };
      embajadores: {
        Row: EmbajadorRow;
        Insert: Insertable<EmbajadorRow, "desde" | "estado" | "metodo_pago" | "datos_pago" | "titular" | "actualizado_en">;
        Update: Partial<EmbajadorRow>;
        Relationships: [];
      };
      comisiones: {
        Row: ComisionRow;
        Insert: Insertable<ComisionRow, "id" | "estado" | "creado_en">;
        Update: Partial<ComisionRow>;
        Relationships: [];
      };
      retiros_embajador: {
        Row: RetiroEmbajadorRow;
        Insert: Insertable<RetiroEmbajadorRow, "id" | "creditos" | "estado" | "metodo_pago" | "datos_pago" | "titular" | "nota" | "creado_en" | "resuelto_en">;
        Update: Partial<RetiroEmbajadorRow>;
        Relationships: [];
      };
      en_vivo_preguntas: {
        Row: EnVivoPreguntaRow;
        Insert: Insertable<EnVivoPreguntaRow, "id" | "mensaje_id" | "tipo" | "imagen" | "huella" | "signo" | "estado" | "lectura" | "cartas" | "detalle" | "creado_en" | "leida_en">;
        Update: Partial<EnVivoPreguntaRow>;
        Relationships: [];
      };
      probadores_invitaciones: {
        Row: { usuario_id: string; invitado_en: string; acepto_en: string | null; gmail: string | null; agregado_en: string | null };
        Insert: { usuario_id: string; invitado_en?: string; acepto_en?: string | null; gmail?: string | null; agregado_en?: string | null };
        Update: Partial<{ usuario_id: string; invitado_en: string; acepto_en: string | null; gmail: string | null; agregado_en: string | null }>;
        Relationships: [];
      };
      app_eventos: {
        Row: { id: number; fecha: string; evento: string; sistema: string; plataforma: string; pais: string | null; canal: string | null; creado_en: string };
        Insert: { id?: number; fecha: string; evento: string; sistema: string; plataforma: string; pais?: string | null; canal?: string | null; creado_en?: string };
        Update: Partial<{ id: number; fecha: string; evento: string; sistema: string; plataforma: string; pais: string | null; canal: string | null; creado_en: string }>;
        Relationships: [];
      };
      app_instalaciones: {
        Row: { usuario_id: string; plataforma: string; creado_en: string };
        Insert: { usuario_id: string; plataforma: string; creado_en?: string };
        Update: Partial<{ usuario_id: string; plataforma: string; creado_en: string }>;
        Relationships: [];
      };
      juego_partidas: {
        Row: { usuario_id: string; fecha: string; numero: number; carta: string; intentos: string[]; gano: boolean; premiada: boolean; comodin: string | null; creado_en: string };
        Insert: { usuario_id: string; fecha: string; numero: number; carta: string; intentos: string[]; gano: boolean; premiada?: boolean; comodin?: string | null; creado_en?: string };
        Update: Partial<{ usuario_id: string; fecha: string; numero: number; carta: string; intentos: string[]; gano: boolean; premiada: boolean; comodin: string | null; creado_en: string }>;
        Relationships: [];
      };
      juego_maestro: {
        Row: { usuario_id: string; fecha: string; carta: string; intentos: string[]; gano: boolean; creado_en: string };
        Insert: { usuario_id: string; fecha: string; carta: string; intentos: string[]; gano: boolean; creado_en?: string };
        Update: Partial<{ usuario_id: string; fecha: string; carta: string; intentos: string[]; gano: boolean; creado_en: string }>;
        Relationships: [];
      };
      juego_premios: {
        Row: { usuario_id: string; premio: string; creditos: number; creado_en: string };
        Insert: { usuario_id: string; premio: string; creditos: number; creado_en?: string };
        Update: Partial<{ usuario_id: string; premio: string; creditos: number; creado_en: string }>;
        Relationships: [];
      };
      juego_jugadores: {
        Row: { usuario_id: string; apodo: string; ultimo_puesto: number | null; semana_puesto: string | null; creado_en: string; actualizado_en: string };
        Insert: { usuario_id: string; apodo: string; ultimo_puesto?: number | null; semana_puesto?: string | null; creado_en?: string; actualizado_en?: string };
        Update: Partial<{ usuario_id: string; apodo: string; ultimo_puesto: number | null; semana_puesto: string | null; creado_en: string; actualizado_en: string }>;
        Relationships: [];
      };
      juego_ligas: {
        Row: { id: string; codigo: string; nombre: string; creador: string; creado_en: string };
        Insert: { id?: string; codigo: string; nombre: string; creador: string; creado_en?: string };
        Update: Partial<{ id: string; codigo: string; nombre: string; creador: string; creado_en: string }>;
        Relationships: [];
      };
      juego_liga_miembros: {
        Row: { liga_id: string; usuario_id: string; unido_en: string };
        Insert: { liga_id: string; usuario_id: string; unido_en?: string };
        Update: Partial<{ liga_id: string; usuario_id: string; unido_en: string }>;
        Relationships: [];
      };
      lecturas_audio: {
        Row: { lectura_id: string; tipo: "mensaje" | "completo"; estado: "generando" | "listo" | "error"; ruta: string | null; texto: string | null; caracteres: number; creditos: number; creado_en: string };
        Insert: { lectura_id: string; tipo: "mensaje" | "completo"; estado?: "generando" | "listo" | "error"; ruta?: string | null; texto?: string | null; caracteres?: number; creditos?: number; creado_en?: string };
        Update: Partial<{ estado: "generando" | "listo" | "error"; ruta: string | null; texto: string | null; caracteres: number; creditos: number; creado_en: string }>;
        Relationships: [];
      };
      app_opiniones: {
        Row: { id: number; usuario_id: string | null; plataforma: string; calificacion: number | null; texto: string; pagina: string | null; atendida: boolean; creado_en: string };
        Insert: { usuario_id?: string | null; plataforma: string; calificacion?: number | null; texto: string; pagina?: string | null; atendida?: boolean; creado_en?: string };
        Update: Partial<{ usuario_id: string | null; plataforma: string; calificacion: number | null; texto: string; pagina: string | null; atendida: boolean; creado_en: string }>;
        Relationships: [];
      };
      juego_mensajes: {
        Row: { fecha: string; signo: string; carta: string; texto: string; creado_en: string };
        Insert: { fecha: string; signo: string; carta: string; texto: string; creado_en?: string };
        Update: Partial<{ fecha: string; signo: string; carta: string; texto: string; creado_en: string }>;
        Relationships: [];
      };
      juego_eventos: {
        Row: { id: number; fecha: string; visitante: string; evento: string; usuario_id: string | null; gano: boolean | null; intentos: number | null; creado_en: string };
        Insert: { fecha: string; visitante: string; evento: string; usuario_id?: string | null; gano?: boolean | null; intentos?: number | null; creado_en?: string };
        Update: Partial<{ fecha: string; visitante: string; evento: string; usuario_id: string | null; gano: boolean | null; intentos: number | null; creado_en: string }>;
        Relationships: [];
      };
      en_vivo_espejo: {
        Row: { id: number; seq: number; evento: Json | null; actualizado_en: string };
        Insert: { id?: number; seq?: number; evento?: Json | null; actualizado_en?: string };
        Update: Partial<{ id: number; seq: number; evento: Json | null; actualizado_en: string }>;
        Relationships: [];
      };
      sugerencias_practicas: {
        Row: { id: number; texto: string; correo: string | null; idioma: string; usuario_id: string | null; huella: string | null; revisada: boolean; creado_en: string };
        Insert: { id?: number; texto: string; correo?: string | null; idioma?: string; usuario_id?: string | null; huella?: string | null; revisada?: boolean; creado_en?: string };
        Update: Partial<{ texto: string; correo: string | null; idioma: string; usuario_id: string | null; huella: string | null; revisada: boolean }>;
        Relationships: [];
      };
      en_vivo_sala: {
        Row: { seq: number; idioma: string; estado: "generando" | "listo" | "error"; evento: Json | null; creado_en: string };
        Insert: { seq: number; idioma: string; estado?: "generando" | "listo" | "error"; evento?: Json | null; creado_en?: string };
        Update: Partial<{ seq: number; idioma: string; estado: "generando" | "listo" | "error"; evento: Json | null; creado_en: string }>;
        Relationships: [];
      };
      en_vivo_estado: {
        Row: EnVivoEstadoRow;
        Insert: Insertable<EnVivoEstadoRow, "id" | "live_chat_id" | "page_token" | "proxima_consulta" | "buscado_en" | "latido_en" | "cierre_en" | "despedida_en" | "pausa_hasta" | "fb_live_id" | "fb_desde" | "fb_buscado_en" | "fb_detalle" | "ig_live_id" | "ig_desde" | "ig_buscado_en" | "ig_detalle" | "juego_pedido_en" | "juego_carta" | "juego_inicio" | "juego_ganador" | "juego_ganador_en" | "juego_fin" | "actualizado_en" | "vivo_desde" | "vivo_en">;
        Update: Partial<EnVivoEstadoRow>;
        Relationships: [];
      };
      codigos_oferta: {
        Row: CodigoOfertaRow;
        Insert: Insertable<CodigoOfertaRow, "paquetes" | "cupo" | "vence_en" | "activo" | "nota" | "creado_en">;
        Update: Partial<CodigoOfertaRow>;
        Relationships: [];
      };
      youtube_cuenta: {
        Row: YoutubeCuentaRow;
        Insert: Insertable<YoutubeCuentaRow, "id" | "nombre" | "usuario" | "avatar" | "access_token" | "expira_en" | "conectada_en" | "actualizado_en" | "comentarios_revisados_en" | "scopes">;
        Update: Partial<YoutubeCuentaRow>;
        Relationships: [];
      };
      publicaciones_youtube: {
        Row: PublicacionYoutubeRow;
        Insert: Insertable<PublicacionYoutubeRow, "id" | "video_id" | "estado" | "detalle" | "creado_en">;
        Update: Partial<PublicacionYoutubeRow>;
        Relationships: [];
      };
      videos_programados: {
        Row: VideoProgramadoRow;
        Insert: Insertable<VideoProgramadoRow, "id" | "video" | "titulo" | "enlace" | "tablero" | "estado" | "referencia" | "detalle" | "creado_en" | "actualizado_en">;
        Update: Partial<VideoProgramadoRow>;
        Relationships: [];
      };
      pinterest_cuentas: {
        Row: PinterestCuentaRow;
        Insert: Insertable<PinterestCuentaRow, "usuario" | "access_token" | "expira_en" | "tableros" | "conectada_en" | "actualizado_en">;
        Update: Partial<PinterestCuentaRow>;
        Relationships: [];
      };
      tiktok_cuenta: {
        Row: TiktokCuentaRow;
        Insert: Insertable<TiktokCuentaRow, "id" | "nombre" | "usuario" | "avatar" | "refresh_expira_en" | "scopes" | "conectada_en" | "actualizado_en">;
        Update: Partial<TiktokCuentaRow>;
        Relationships: [];
      };
      publicaciones_tiktok: {
        Row: PublicacionTiktokRow;
        Insert: Insertable<PublicacionTiktokRow, "id" | "publish_id" | "titulo" | "privacidad" | "estado" | "post_id" | "detalle" | "cuenta" | "creado_en" | "actualizado_en">;
        Update: Partial<PublicacionTiktokRow>;
        Relationships: [];
      };
      chat_visitas: {
        Row: ChatVisitaRow;
        Insert: Insertable<ChatVisitaRow, "id" | "idioma" | "respuesta" | "estado" | "creado_en">;
        Update: Partial<ChatVisitaRow>;
        Relationships: [];
      };
      metricas_redes: {
        Row: MetricaRedesRow;
        Insert: Insertable<MetricaRedesRow, "id" | "formato" | "idioma" | "vistas" | "alcance" | "me_gusta" | "comentarios" | "guardados" | "compartidos" | "detalle" | "actualizado_en">;
        Update: Partial<MetricaRedesRow>;
        Relationships: [];
      };
      eventos_compra: {
        Row: EventoCompraRow;
        Insert: Insertable<EventoCompraRow, "id" | "usuario_id" | "paquete" | "via" | "pais" | "idioma" | "creado_en">;
        Update: Partial<EventoCompraRow>;
        Relationships: [];
      };
      clics_redes: {
        Row: ClicRedesRow;
        Insert: Insertable<ClicRedesRow, "id" | "origen" | "dispositivo" | "creado_en">;
        Update: Partial<ClicRedesRow>;
        Relationships: [];
      };
      mitades: {
        Row: MitadesRow;
        Insert: Insertable<MitadesRow, "b" | "persona_b" | "usuario_a" | "usuario_b" | "desde" | "pais" | "creado_en" | "compartido_en" | "abierto_en" | "completado_en" | "mensaje" | "mensaje_desde" | "mensaje_por" | "mensaje_en">;
        Update: Partial<MitadesRow>;
        Relationships: [];
      };
      vistas_pagina: {
        Row: VistaPaginaRow;
        Insert: Insertable<VistaPaginaRow, "vistas">;
        Update: Partial<VistaPaginaRow>;
        Relationships: [];
      };
      visitas: {
        Row: VisitaRow;
        Insert: Insertable<VisitaRow, "id" | "origen" | "origen_detalle" | "pais" | "ruta" | "dispositivo" | "plataforma" | "creado_en">;
        Update: Partial<VisitaRow>;
        Relationships: [];
      };
      seguidores_redes: {
        Row: SeguidorRedesRow;
        Insert: Insertable<SeguidorRedesRow, "id" | "seguidores" | "detalle" | "creado_en">;
        Update: Partial<SeguidorRedesRow>;
        Relationships: [];
      };
      comunidad_mensajes: {
        Row: ComunidadMensajeRow;
        Insert: Insertable<ComunidadMensajeRow, "id" | "usuario_id" | "es_sibila" | "respuesta_a" | "estado" | "motivo" | "hilo" | "creado_en">;
        Update: Partial<ComunidadMensajeRow>;
        Relationships: [];
      };
      comunidad_traducciones: {
        Row: ComunidadTraduccionRow;
        Insert: ComunidadTraduccionRow;
        Update: Partial<ComunidadTraduccionRow>;
        Relationships: [];
      };
      escuela_inscripciones: {
        Row: EscuelaInscripcionRow;
        Insert: Insertable<EscuelaInscripcionRow, "creditos" | "carta" | "carta_audio" | "nombre" | "zona" | "intencion_cierre" | "intencion_vela" | "trato" | "creado_en" | "reembolsado_en" | "garantia_usada">;
        Update: Partial<EscuelaInscripcionRow>;
        Relationships: [];
      };
      escuela_audios: {
        Row: EscuelaAudioRow;
        Insert: Insertable<EscuelaAudioRow, "creado_en">;
        Update: Partial<EscuelaAudioRow>;
        Relationships: [];
      };
      escuela_progreso: {
        Row: EscuelaProgresoRow;
        Insert: Insertable<EscuelaProgresoRow, "respuestas" | "comentario" | "comentario_audio" | "notas" | "intentos" | "completada_en" | "actualizado_en">;
        Update: Partial<EscuelaProgresoRow>;
        Relationships: [];
      };
      ia_uso: {
        Row: IaUsoRow;
        Insert: Insertable<IaUsoRow, "id" | "entrada" | "salida" | "cache_lectura" | "cache_escritura" | "costo_usd" | "creado_en">;
        Update: Partial<IaUsoRow>;
        Relationships: [];
      };
      redes_sombra: {
        Row: RedesSombraRow;
        Insert: Insertable<RedesSombraRow, "id" | "idioma" | "haiku" | "haiku_defectuosa" | "haiku_ms" | "error" | "creado_en">;
        Update: Partial<RedesSombraRow>;
        Relationships: [];
      };
      lista_espera: {
        Row: ListaEsperaRow;
        Insert: Insertable<ListaEsperaRow, "id" | "usuario_id" | "idioma" | "origen" | "creado_en">;
        Update: Partial<ListaEsperaRow>;
        Relationships: [];
      };
      biblioteca_traducciones: {
        Row: BibliotecaTraduccionRow;
        Insert: Insertable<BibliotecaTraduccionRow, "ficha" | "creado_en">;
        Update: Partial<BibliotecaTraduccionRow>;
        Relationships: [];
      };
      comunidad_reacciones: {
        Row: ComunidadReaccionRow;
        Insert: Insertable<ComunidadReaccionRow, "creado_en">;
        Update: Partial<ComunidadReaccionRow>;
        Relationships: [];
      };
      comunidad_reportes: {
        Row: ComunidadReporteRow;
        Insert: Insertable<ComunidadReporteRow, "creado_en">;
        Update: Partial<ComunidadReporteRow>;
        Relationships: [];
      };
      interacciones_redes: {
        Row: InteraccionRedesRow;
        Insert: Insertable<InteraccionRedesRow, "id" | "remitente" | "objeto_id" | "respuesta" | "estado" | "humano" | "detalle" | "creado_en">;
        Update: Partial<InteraccionRedesRow>;
        Relationships: [];
      };
      mensajes_telegram: {
        Row: MensajeTelegramRow;
        Insert: Insertable<MensajeTelegramRow, "id" | "nombre" | "usuario" | "update_id" | "tipo" | "humano" | "creado_en">;
        Update: Partial<MensajeTelegramRow>;
        Relationships: [];
      };
      suscriptores_telegram: {
        Row: SuscriptorTelegramRow;
        Insert: Insertable<SuscriptorTelegramRow, "nombre" | "activo" | "idioma" | "creado_en" | "actualizado_en">;
        Update: Partial<SuscriptorTelegramRow>;
        Relationships: [];
      };
      mensajes_whatsapp: {
        Row: MensajeWhatsappRow;
        Insert: Insertable<MensajeWhatsappRow, "id" | "nombre" | "id_meta" | "tipo" | "humano" | "creado_en">;
        Update: Partial<MensajeWhatsappRow>;
        Relationships: [];
      };
      publicaciones_programadas: {
        Row: PublicacionProgramadaRow;
        Insert: Insertable<PublicacionProgramadaRow, "id" | "redes" | "simbolos" | "carta" | "enlace" | "pie" | "estado" | "resultados" | "detalle" | "creado_en" | "actualizado_en" | "publicado_en" | "calidad" | "calidad_motivo">;
        Update: Partial<PublicacionProgramadaRow>;
        Relationships: [];
      };
      horoscopos: {
        Row: HoroscopoRow;
        Insert: Insertable<HoroscopoRow, "id" | "idioma" | "creado_en">;
        Update: Partial<HoroscopoRow>;
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: {
      sumar_vista: {
        Args: { p_ruta: string };
        Returns: undefined;
      };
      crecimiento_lectura: {
        Args: Record<string, never>;
        Returns: unknown;
      };
      consumir_creditos: {
        Args: { p_cantidad: number; p_motivo: string; p_referencia?: string | null };
        Returns: boolean;
      };
      reclamar_generacion: {
        Args: { p_lectura: string };
        Returns: boolean;
      };
      reembolsar_lectura: {
        Args: { p_lectura: string };
        Returns: boolean;
      };
      aplicar_invitacion: {
        Args: { p_codigo: string };
        Returns: boolean;
      };
      unirme_embajadores: {
        Args: Record<string, never>;
        Returns: boolean;
      };
      guardar_pago_embajador: {
        Args: { p_metodo: string; p_datos: string; p_titular: string };
        Returns: boolean;
      };
      resumen_embajador: {
        Args: Record<string, never>;
        Returns: {
          es_embajador: boolean;
          desde: string | null;
          invitados: number;
          invitados_pagaron: number;
          ganado_total: number;
          pendiente: number;
          disponible: number;
          canjeado: number;
          retirado: number;
          en_proceso: number;
        }[];
      };
      comisiones_recientes: {
        Args: Record<string, never>;
        Returns: { fecha: string; nombre: string; comision_cop: number; estado: "anulada" | "en_espera" | "disponible" }[];
      };
      canjear_saldo_creditos: {
        Args: { p_monto_cop: number };
        Returns: number;
      };
      solicitar_retiro_embajador: {
        Args: { p_monto_cop: number };
        Returns: number | null;
      };
      resumen_invitaciones: {
        Args: Record<string, never>;
        Returns: { invitados: number; premiadas: number; creditos_ganados: number }[];
      };
      nombre_invitador: {
        Args: { p_codigo: string };
        Returns: string | null;
      };
      contador_lecturas: {
        Args: Record<string, never>;
        Returns: number;
      };
      finalizar_generacion: {
        Args: { p_lectura: string; p_texto: string };
        Returns: boolean;
      };
      finalizar_pregunta: {
        Args: { p_pregunta: string; p_texto: string };
        Returns: boolean;
      };
      reintentar_lectura: {
        Args: { p_lectura: string; p_costo: number };
        Returns: boolean;
      };
      inscribir_curso: {
        Args: { p_usuario: string; p_curso: string; p_costo: number; p_incluidos: number };
        Returns: string;
      };
      reembolsar_curso: {
        Args: { p_usuario: string; p_curso: string; p_incluidos: number; p_dias: number };
        Returns: string;
      };
      devolver_creditos: {
        Args: { p_usuario: string; p_cantidad: number; p_motivo: string; p_referencia?: string | null };
        Returns: undefined;
      };
      carta_dia_disponible: {
        Args: Record<string, never>;
        Returns: boolean;
      };
      reservar_carta_dia: {
        Args: Record<string, never>;
        Returns: boolean;
      };
      iniciar_consulta: {
        Args: { p_usuario: string; p_idioma: string; p_minutos: number; p_modo: "chat" | "voz"; p_mercado: string; p_factor?: number };
        Returns: { id: string; vence_en: string; costo: number; gratis: boolean }[];
      };
      saldo_consulta: {
        Args: { p_usuario: string; p_modo: "chat" | "voz" | "video" };
        Returns: number;
      };
      pausar_consulta: {
        Args: { p_usuario: string; p_consulta: string };
        Returns: number;
      };
      retomar_consulta: {
        Args: { p_usuario: string; p_idioma: string; p_modo: "chat" | "voz" };
        Returns: { id: string; vence_en: string; costo: number; gratis: boolean }[];
      };
      extender_consulta: {
        Args: { p_usuario: string; p_consulta: string; p_minutos: number; p_mercado: string; p_factor?: number };
        Returns: string | null;
      };
      crear_pregunta: {
        Args: { p_lectura: string; p_pregunta: string };
        Returns: { id: string; costo: number }[];
      };
      crear_mensaje_asistente: {
        Args: { p_texto: string };
        Returns: { id: string; costo: number }[];
      };
      finalizar_mensaje_asistente: {
        Args: { p_mensaje: string; p_texto: string };
        Returns: boolean;
      };
      reembolsar_mensaje_asistente: {
        Args: { p_mensaje: string };
        Returns: boolean;
      };
      mensajes_asistente_hoy: {
        Args: Record<string, never>;
        Returns: number;
      };
      registrar_push: {
        Args: { p_endpoint: string; p_p256dh: string; p_auth: string; p_idioma: string; p_agente?: string | null };
        Returns: undefined;
      };
      ha_comprado: {
        Args: Record<string, never>;
        Returns: boolean;
      };
      reembolsar_pregunta: {
        Args: { p_pregunta: string };
        Returns: boolean;
      };
      acreditar_orden: {
        Args: { p_referencia: string; p_transaccion_id: string; p_metodo_pago?: string | null };
        Returns: boolean;
      };
    };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};
