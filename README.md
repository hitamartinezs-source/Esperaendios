# Espera en Dios

> «Velad y orad para no caer en la tentación» — Mateo 26, 41

Primera versión centrada exclusivamente en un **calendario diario compartido** y estadísticas sencillas para los diez miembros iniciales.

## Qué hace esta versión

- Cada miembro puede registrar cada día como **«He caído»**, **«No he caído»** o dejarlo **sin registrar**.
- Cada miembro puede consultar el calendario de los demás miembros activos.
- Cada persona solo puede crear, cambiar o borrar sus propios registros.
- Los registros compartidos se agrupan en un documento por miembro y año para reducir lecturas y mantener el uso dentro de la cuota gratuita.
- Los días futuros no se pueden marcar.
- Estadísticas por miembro: caídas anotadas, días sin caída anotados, racha consecutiva de días marcados expresamente como «No he caído», última caída anotada y último día registrado.
- La racha no atraviesa días sin registrar. Un día vacío no se considera un día sin caída.
- Acceso previsto mediante un número personal de 18 cifras, único y de un solo uso, sin correo ni contraseña; la sesión queda guardada en el dispositivo mediante Firebase Authentication anónima.
- Interfaz adaptada a móvil y ordenador, con soporte PWA básico.

## Estado real

**La interfaz y la integración Firebase están preparadas en código, pero el backend aún no está configurado ni desplegado.**

- Con valores de ejemplo en `firebase-config.js`, funciona en modo local: los registros permanecen en el navegador y no se comparten.
- Con Firebase configurado, la aplicación mostrará acceso por invitación y podrá sincronizar calendarios mediante Firestore.
- No hay todavía proyecto Firebase conectado, invitaciones reales, perfiles reales ni URL privada `web.app`.
- La interfaz usa los estados `fall` y `clear`; los días sin documento quedan sin registrar. Las reglas limitan cada escritura al calendario del propio miembro y a un documento anual de hasta 366 fechas, pero siguen pendientes de compilación y pruebas en Firebase Emulator Suite.
- No introducir datos reales ni invitar al grupo hasta completar esas pruebas.

## Privacidad y uso compartido

Los registros diarios pueden revelar información personal delicada. La pantalla de acceso exige aceptar que los miembros activos del grupo podrán ver los estados y estadísticas, y registra la aceptación en el perfil con su fecha. No se guardan explicaciones, motivos, notas ni detalles íntimos.

La aplicación no se publica como sitio abierto para registrar datos del grupo. El repositorio de código es público, pero el acceso a la aplicación debe estar protegido por autenticación y reglas de base de datos. No activar GitHub Pages.

## Coste

**Objetivo: 0 €.** Firebase se mantendrá en Spark. No vincular facturación, no introducir tarjeta, no activar Blaze ni contratar servicios. Si una cuota gratuita se agota, se detendrá la función hasta el siguiente ciclo, sin pagar para ampliarla.

## Probar el prototipo local

Con Node.js 22 o superior:

```bash
npm run dev
```

Abre `http://127.0.0.1:4173`. No hace falta instalar dependencias. Los datos se guardan solo en ese navegador.

Para comprobar la estructura:

```bash
npm run check
```

## Siguientes pasos para la versión privada

1. Crear el proyecto Firebase en Spark y añadir su configuración web pública en `firebase-config.js`.
2. Habilitar Authentication anónima y Firestore, sin vincular facturación.
3. Probar las reglas con Emulator Suite: invitaciones de un solo uso, lectura de calendarios del grupo y escritura limitada al calendario propio.
4. Inicializar al administrador y crear las invitaciones para los miembros.
5. Probar desde varios dispositivos antes de compartir el enlace.

## Archivos principales

- `index.html`: calendario y estadísticas.
- `firebase-app.js`: acceso, invitaciones y sincronización.
- `firebase-config.js`: plantilla de configuración pública Firebase (no contiene secretos).
- `firestore.rules`: reglas en borrador, pendientes de pruebas.
- `firebase.json`: configuración de Firebase Hosting.
- `scripts/serve.mjs`: vista previa local sin dependencias.
- `scripts/check-mvp.mjs`: comprobaciones estáticas del MVP.
- `sw.js`, `manifest.webmanifest`, `icons/icon.svg`: soporte PWA.
- `docs/CONFIGURACION_FIREBASE_MVP.md`: instrucciones de configuración.
- `docs/PRUEBAS_MVP.md`: lista de pruebas necesarias.
