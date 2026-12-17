# Configurar las notificaciones de Espera en Dios

La aplicación ya incluye la interfaz, el registro de los dispositivos, el service worker y el proceso automático. Para que empiece a enviar avisos reales faltan dos ajustes externos: la clave pública VAPID de Firebase y una credencial privada guardada como secreto de GitHub.

## 1. Crear la clave pública VAPID en Firebase

1. Abre el proyecto **espera-en-dios** en [Firebase Console](https://console.firebase.google.com/).
2. Entra en **Configuración del proyecto > Cloud Messaging**.
3. En **Configuración web > Certificados de Web Push**, pulsa **Generar par de claves**.
4. Copia la **clave pública**. No copies ni publiques la clave privada.
5. En el repositorio, abre `firebase-config.js` y sustituye la cadena vacía de `firebaseVapidKey` por la clave pública.

La clave VAPID pública no es un secreto y puede estar en el código del navegador. La clave privada nunca debe añadirse al repositorio.

Comprueba también que la API de registro de FCM y Firebase Cloud Messaging estén habilitadas para el proyecto.

## 2. Guardar la credencial privada como secreto de GitHub

1. En Firebase Console, abre **Configuración del proyecto > Cuentas de servicio**.
2. Genera una clave privada nueva para la cuenta de servicio de Firebase Admin SDK y descarga el JSON.
3. En GitHub, abre **Settings > Secrets and variables > Actions > New repository secret**.
4. Crea el secreto con este nombre exacto: `FIREBASE_SERVICE_ACCOUNT_JSON`.
5. Pega el contenido completo del archivo JSON como valor y guarda el secreto.

**No subas ese JSON, no lo pegues en `firebase-config.js`, ni lo envíes por el chat.** Si la clave privada se expone, revócala y genera otra.

No hace falta activar Cloud Functions, Firebase Hosting de pago ni el plan Blaze. Firebase Cloud Messaging es un producto sin coste. El repositorio es público y las ejecuciones estándar de GitHub Actions en repositorios públicos son gratuitas.

## 3. Publicar las reglas de Firestore

Las reglas nuevas para `pushSubscriptions` y `notificationQueue` están en el archivo `firestore.rules`, pero un commit en GitHub no las publica automáticamente en el proyecto Firebase.

En Firebase Console:

1. Abre **Firestore Database > Reglas**.
2. Sustituye el contenido por el del archivo `firestore.rules` de la rama `main`.
3. Revisa que se mantienen las reglas de calendarios, miembros, invitaciones y solicitudes de ayuda.
4. Pulsa **Publicar**.

También puedes usar Firebase CLI desde un equipo que tenga el proyecto autorizado: `firebase deploy --only firestore:rules`. No es necesario activar facturación ni pasar al plan Blaze para publicar estas reglas.

## 4. Activar las notificaciones en cada móvil

Cada hermano debe abrir la web publicada o su PWA instalada, entrar en su cuenta y pulsar **Activar notificaciones en este móvil**. El navegador pedirá permiso. Es necesario aceptarlo. Si se usa más de un móvil o navegador, se activa por separado en cada dispositivo.

En Android, Chrome y otros navegadores compatibles con Push API pueden mostrar avisos incluso con la web cerrada. La compatibilidad y las restricciones de ahorro de batería dependen del navegador y del sistema operativo.

## 5. Horario automático

El workflow de GitHub Actions se ejecuta en franjas UTC y las convierte de manera aproximada al horario peninsular:

- De lunes a viernes: tres avisos durante la tarde y la noche.
- Sábados y domingos: cuatro avisos, dos por la mañana y dos por la tarde/noche.

El cambio de hora de verano/invierno puede desplazar las franjas una hora. GitHub Actions puede retrasar ocasionalmente una ejecución programada; no debe tratarse como una alarma de precisión.

Los avisos rutinarios son iguales para todos los dispositivos que hayan activado las notificaciones. El panel del administrador permite escribir un mensaje distinto para todos o para un hermano concreto. Los mensajes personalizados se procesan en la siguiente ejecución del workflow. También se puede ejecutar manualmente el workflow **Notificaciones espirituales** desde la pestaña **Actions** de GitHub para procesar la cola en ese momento.

## 6. Comprobación

1. Confirma que el workflow **Notificaciones espirituales** aparece en la pestaña **Actions**.
2. Activa las notificaciones desde un móvil.
3. Desde el panel de administración, prepara una notificación de prueba dirigida a ese miembro.
4. Ejecuta manualmente el workflow en **Actions** y comprueba que llega al móvil.
5. Prueba después un aviso dirigido a todos.

Si un miembro no ha concedido permiso o no ha activado ese dispositivo, no recibirá el aviso. La cola conserva el resultado del envío para mostrarlo en el historial del administrador.
