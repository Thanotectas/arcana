# Instrucciones para el asistente del navegador · App de Pinterest para Arcana

Vamos a crear la app de desarrollador de Pinterest para que miarcana.com publique pines en las cuentas de Arcana.
Usa la sesión de Pinterest que ya está abierta: la cuenta de empresa en español.

1. Abre https://developers.pinterest.com/apps/ y entra con la cuenta de empresa de Pinterest que ya tiene la sesión abierta.
2. Si pide aceptar los términos para desarrolladores o completar el perfil de desarrollador, avísame y espera: eso lo acepto yo.
3. Pulsa «Connect app» (o «Crear app» / «Create app»).
4. Llena el formulario así:
   - **App name:** Arcana
   - **Company name:** SinVueltas S.A.S.
   - **Company website / App website:** https://miarcana.com
   - **Privacy policy URL:** https://miarcana.com/privacidad
   - **App purpose / Description:** Arcana is a tarot and astrology app in 8 languages (miarcana.com). We publish our own content to our own Pinterest business accounts (one per language): images and short videos of daily tarot cards, horoscopes and symbolic rituals, each pin linking to the matching page on miarcana.com. Pins are scheduled from our internal admin panel; we only manage our own accounts and boards.
   - **Use case / ¿Para qué usarás la API?:** elige la opción de publicar contenido propio o administrar tus propias cuentas («Pin creation / Content publishing», «Manage my own account»). Si hay casillas de alcances, marca: boards:read, boards:write, pins:read, pins:write, user_accounts:read.
   - **Redirect URI / URI de redireccionamiento:** https://miarcana.com/api/pinterest/callback
5. Si pide logo, avísame y espera: el archivo lo subo yo (perfil.jpg del kit de Pinterest).
6. Antes de enviar, muéstrame el formulario completo y espera a que yo pulse «Submit» / «Enviar».
7. Cuando la app quede creada, abre su página («Manage» / «Administrar») y dime qué tipo de acceso tiene («Trial», «Standard» o «Pending review»).
8. Si en «Redirect URIs» no aparece https://miarcana.com/api/pinterest/callback, agrégalo y guarda.

**Reglas**
- No copies, pegues, escribas ni muestres en el chat el «App secret» ni ningún token. No pulses «Show» sobre el secreto.
- No crees cuentas nuevas ni cambies la contraseña de la cuenta.
- No escribas datos personales, bancarios ni tributarios. Si los pide, avísame.
- No subas archivos: yo los subo.
- No aceptes términos, casillas legales ni captchas, y no pulses el envío final: eso lo hago yo.
- No cambies nada de las cuentas de Pinterest (perfil, tableros, pines).

**Informa**
- Si la app quedó creada y con qué nombre.
- El **App ID** (es público; el secreto NO).
- El tipo de acceso (Trial / Standard / Pending review) y, si muestra plazo de revisión, cuál.
- Si la Redirect URI quedó guardada tal cual.
- Cualquier campo que no supiste llenar o que pidió algo distinto.
