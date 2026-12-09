# Espera en Dios

> «Velad y orad para no caer en la tentación» — Mateo 26, 41

Primera versión centrada en dos funciones: calendario de caídas y ayuda inmediata, con el objetivo de crear una comunidad privada de diez miembros.

## Estado real

**Interfaz y primera integración Firebase preparadas; proyecto Firebase todavía no configurado ni desplegado.**

- **Calendario:** vista mensual, marcar/desmarcar días, botón para marcar hoy, recuento y bloqueo de fechas futuras.
- **Necesito ayuda:** pasos concretos para salir de una situación de riesgo, respiración guiada de 60 segundos, oración breve y cita bíblica.
- **Acceso privado preparado:** pantalla de invitación, alta con nombre visible y autenticación anónima de Firebase (sin correo ni contraseña).
- **Calendario compartido preparado:** selector de miembros, lectura de calendarios del grupo y escritura limitada al calendario propio mediante Firestore.
- **Administración básica preparada:** un miembro con rol de administrador puede crear invitaciones de un solo uso, con caducidad de siete días.
- **Varios dispositivos preparados:** un miembro puede generar un código temporal de un solo uso (30 minutos) para vincular otro dispositivo; el rol de administrador también se conserva.
- **Control de dispositivos:** el administrador puede consultar las sesiones vinculadas y revocar o reactivar accesos.
- Diseño adaptable a móvil, controles accesibles y soporte PWA básico.

### Qué funciona hoy y qué no

- Si `firebase-config.js` conserva los valores de ejemplo, la web funciona en **modo de demostración local**: las marcas solo se guardan en ese navegador.
- El modo Firebase está programado, pero no puede funcionar hasta crear el proyecto, añadir su configuración web, habilitar Authentication anónima y Firestore, y desplegar reglas probadas.
- `firestore.rules` es un borrador de seguridad. **No desplegarlo todavía sin probarlo con Firebase Emulator Suite.**
- No hay aún proyecto Firebase, URL `web.app`, cuentas de miembros ni datos compartidos reales.
- El vínculo entre dispositivos está programado, pero todavía no se ha probado con Firebase Emulator Suite ni con un proyecto real. La recuperación de cuenta si se pierden todos los dispositivos sigue pendiente.
- El aviso anónimo al grupo cuando alguien necesita apoyo todavía no está conectado.
- No se ha publicado la aplicación como web privada. No introducir datos reales ni invitar al grupo hasta superar las pruebas.

## Coste y privacidad

- **Coste total previsto: 0 €.** Mantener Firebase en Spark; no vincular facturación, no introducir tarjeta y no actualizar a Blaze.
- Hosting, Authentication anónima y Firestore se usarán únicamente dentro de las cuotas gratuitas.
- Si se alcanza una cuota gratuita, se acepta que la función quede temporalmente detenida; no se paga para ampliarla.
- No se recogen explicaciones ni detalles íntimos de las caídas.
- Los miembros pueden consultar el calendario del grupo, pero solo modificar sus propias marcas.
- Las fechas marcadas son información personal delicada en este contexto. Debe explicarse claramente a todos antes de usar datos reales; marcar es voluntario y no se guardan motivos ni detalles.
- No hay rankings ni comparaciones. Un día sin marca no demuestra por sí solo que no haya habido una caída.

## Próximos pasos

1. Configurar el proyecto Firebase Spark del propietario.
2. Probar reglas de invitaciones, sesiones y calendarios en Emulator Suite.
3. Inicializar la cuenta administradora y probar la creación/caducidad/uso único de invitaciones.
4. Probar aislamiento de datos, móvil y sesiones antes de invitar a los nueve amigos.
5. Terminar el flujo para añadir dispositivos y recuperar el acceso.
6. Implementar el aviso anónimo de apoyo solo después de diseñar y probar su caducidad y privacidad.

## Documentación y pruebas

- Ejecutar `npm run check` para comprobar sintaxis y estructura básica (sin instalar dependencias).
- [Configuración de Firebase Spark y despliegue sin coste](docs/CONFIGURACION_FIREBASE_MVP.md)
- [Pruebas de aceptación del MVP](docs/PRUEBAS_MVP.md)
- [Modelo de datos y permisos](docs/MODELO_DATOS_Y_PERMISOS.md)
- [Autenticación e invitaciones](docs/AUTENTICACION_E_INVITACIONES.md)
- [Pruebas de seguridad y privacidad](docs/PRUEBAS_ACEPTACION_SEGURIDAD.md)

## Archivos principales

- `index.html`: interfaz.
- `scripts/serve.mjs`: servidor local sin dependencias para probar la web en el navegador.
- `firebase-config.js`: plantilla de configuración pública Firebase (no contiene secretos).
- `firebase-app.js`: acceso por invitación y sincronización preparada.
- `firestore.rules`: borrador pendiente de pruebas.
- `firebase.json`: Hosting.
- `manifest.webmanifest`, `sw.js`, `icons/icon.svg`: soporte PWA.

Para probar el prototipo local sin Firebase, instala Node.js 22 o superior y ejecuta `npm run dev`. Abre `http://127.0.0.1:4173` en el navegador. No hace falta instalar dependencias. Las marcas permanecen en ese navegador y no se envían a ningún servidor.


## Revisión de seguridad

Las reglas Firestore se han corregido estructuralmente (expresiones, delimitadores y denegación por defecto), pero no se han compilado ni ejecutado en Firebase Emulator Suite. No desplegarlas hasta completar las pruebas de `docs/PRUEBAS_MVP.md`.\n