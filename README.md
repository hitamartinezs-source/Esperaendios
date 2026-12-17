# Espera en Dios

> **Versión publicada:** la web que usa el grupo se sirve desde la rama `gh-pages` y utiliza Supabase. La rama `main` conserva un prototipo Firebase anterior y sus cambios no se publican en la web activa. Para trabajar en la aplicación que ven los hermanos, utiliza `gh-pages`.


> «Velad y orad para no caer en la tentación» — Mateo 26, 41

Primera versión centrada en un **calendario diario compartido** para el grupo inicial de diez personas.

## Qué hace el MVP

- Cada miembro puede registrar cada día como **«He caído»**, **«No he caído»** o dejarlo **sin registrar**.
- Todos los miembros activos pueden consultar todos los calendarios del grupo.
- Cada persona solo puede crear, cambiar o borrar los registros de su propio calendario.
- Las estadísticas son individuales y de grupo, sin rankings ni competición.
- El botón **«Necesito ayuda»** publica una solicitud breve para que el grupo pueda acompañar al miembro; se puede retirar con **«Ya estoy mejor»**.
- Cada dispositivo puede activar notificaciones push para recibir avisos aunque la web esté cerrada. Los avisos automáticos se envían a todos y el administrador puede redactar mensajes para todos o para un hermano concreto.
- No se guardan explicaciones ni motivos de los registros ni de las solicitudes de apoyo.
- El acceso se realiza con una invitación QR o número personal de 18 cifras, de un solo uso, sin correo ni contraseña.
- La sesión anónima queda vinculada al dispositivo. Para añadir otro dispositivo se genera un código temporal de un solo uso.
- La web tiene diseño adaptable e instalación PWA básica.

## Web publicada

La versión web está publicada en GitHub Pages:

**https://hitamartinezs-source.github.io/Esperaendios/**

El código fuente del repositorio es público. La aplicación no debe tratarse como una web pública de registro: los datos de Firestore deben quedar protegidos por autenticación y reglas de seguridad. Compartir la URL no concede acceso; cada persona necesita su invitación individual.

## Estado de configuración

- Proyecto Firebase: `espera-en-dios`.
- Aplicación web Firebase: configuración pública añadida a `firebase-config.js`.
- Authentication anónima: habilitada en el proyecto.
- Cloud Firestore: base de datos creada en `europe-southwest1`.
- GitHub Pages: publicado desde la rama `gh-pages`.
- Las comprobaciones estáticas y las pruebas de reglas en Firebase Emulator Suite se ejecutan mediante GitHub Actions.

**Pendiente antes de invitar al grupo:** confirmar que las reglas actuales de `firestore.rules` se han publicado en el proyecto Firebase y completar el arranque del primer administrador. Las pruebas del emulador no publican reglas en Firebase ni verifican por sí solas la configuración externa de la consola. No distribuir invitaciones hasta completar esas comprobaciones y probar el acceso desde dos dispositivos.

## Privacidad y consentimiento

Los registros diarios y las solicitudes de apoyo pueden revelar información personal delicada. La pantalla de acceso exige aceptar que los miembros activos del grupo podrán ver los estados y estadísticas; esa aceptación se guarda con fecha. Las solicitudes solo muestran el nombre visible y la fecha, sin campo para contar motivos o detalles. Los días sin registrar no se interpretan como días sin caída.

Cada miembro puede consultar todos los calendarios, pero solo editar el suyo. El administrador puede generar invitaciones y gestionar el acceso de los dispositivos. No se piden datos de correo ni contraseñas.

## Coste

**Objetivo: 0 €.** Mantener Firebase en el plan Spark. No vincular facturación, no introducir tarjeta, no activar Blaze ni contratar servicios. Si una cuota gratuita se agota, se detendrá la función hasta el siguiente ciclo; no se ampliará pagando.

## Comprobar el proyecto

Con Node.js 20 o superior:

```bash
npm run check
```

Las reglas se prueban automáticamente en Firebase Emulator Suite mediante el flujo **Firestore rules tests** de GitHub Actions. Las pruebas no sustituyen la comprobación de que las reglas estén publicadas en el proyecto real.

## Archivos principales

- `index.html`: interfaz del calendario y estadísticas.
- `firebase-app.js`: autenticación, invitaciones y sincronización.
- `firebase-config.js`: configuración web pública de Firebase; no contiene credenciales privadas.
- `firestore.rules`: permisos de Firestore.
- `firebase.json`: configuración de Firebase Hosting y reglas.
- `scripts/test-firestore-rules.mjs`: pruebas de permisos con Emulator Suite.
- `docs/CONFIGURACION_FIREBASE_MVP.md`: procedimiento de configuración y arranque.
- `docs/PRUEBAS_MVP.md`: pruebas de aceptación antes del lanzamiento.


## Notificaciones push

La aplicación incluye un sistema de notificaciones push con dos modalidades:

- **Avisos automáticos comunes:** tres franjas de lunes a viernes y cuatro los sábados y domingos. Los mensajes son iguales para todos los dispositivos activados e incluyen santos, perseverancia, oración y ánimo.
- **Mensajes del administrador:** el administrador puede redactar un título y un texto y elegir si lo reciben todos los hermanos o una persona concreta. Se procesan en la siguiente ejecución del workflow.

Para activarlas hay que completar los pasos de [CONFIGURACION_NOTIFICACIONES.md](docs/CONFIGURACION_NOTIFICACIONES.md). En particular, falta añadir la clave pública VAPID a `firebase-config.js` y guardar el JSON de Firebase Admin SDK como secreto de GitHub `FIREBASE_SERVICE_ACCOUNT_JSON`. Después, cada hermano debe conceder permiso desde el botón de activación en cada móvil.

El envío usa Firebase Cloud Messaging (sin coste) y un workflow de GitHub Actions en este repositorio público (runner estándar gratuito). No se emplean Cloud Functions ni se activa el plan Blaze. Los horarios de GitHub Actions se definen en UTC, por lo que el cambio de hora de España puede desplazar las franjas una hora. La programación no es un servicio de alarmas garantizado al minuto.
