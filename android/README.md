# App de Android (Google Play)

La app es una **Trusted Web Activity**: un envoltorio Android que abre miarcana.com a pantalla
completa, sin barra del navegador, con el ícono y el nombre de Arcana. Toda la lógica vive en la web.

- `twa-manifest.json`: configuración (paquete `com.miarcana.app`, colores, URL de inicio, atajos).
- `arcana-upload.keystore`: **no está en el repositorio**. Vive en los secretos de GitHub
  (`ANDROID_KEYSTORE_BASE64`) y se restaura al compilar. La huella de su certificado está en
  `public/.well-known/assetlinks.json`, que es lo que permite abrir la web sin barra del navegador.
- La compilación la hace GitHub Actions (`.github/workflows/android.yml`): produce `app-release-bundle.aab`
  (para subir a Play) y `app-release-signed.apk` (para instalar en un teléfono y probar).

Para subir una versión nueva: cambia `appVersionCode` (+1) y `appVersionName` en `twa-manifest.json`,
haz commit y ejecuta el flujo "Android (Google Play)" desde la pestaña Actions de GitHub.

## Compras con Google Play (desde la versión 1.2.0)

`features.playBilling` está activo: la app expone la Digital Goods API y la web cobra con Play Billing
(`src/components/ComprasPlay.tsx` y `src/lib/pagos/play.ts`). Requisitos:

1. Play Console → Monetización → Productos → **Productos integrados (in-app)**, consumibles y activos:
   `arcana_inicial` (5 créditos), `arcana_buscador` (15) y `arcana_iniciado` (40).
2. Una cuenta de servicio de Google Cloud con acceso a la API de Google Play Android Developer, invitada en
   Play Console → Usuarios y permisos con «Ver datos financieros» y «Administrar pedidos y suscripciones».
   Su llave JSON completa va en Vercel como `GOOGLE_PLAY_CUENTA` (Sensitive, Production). Sin esa variable,
   la app sigue mostrando «no disponible en esta versión».
3. Probar con una cuenta de «Pruebas de licencias» (Play Console → Configuración → Pruebas de licencias):
   esas compras no cobran.
