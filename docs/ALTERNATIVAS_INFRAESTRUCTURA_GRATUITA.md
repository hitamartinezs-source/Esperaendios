# Evaluación de infraestructura gratuita

**Revisión:** 9 de diciembre de 2026.  
**Decisión:** no activar todavía ningún proveedor ni publicar la web. Esta evaluación sirve para elegir sin comprometer el requisito de 0 €.

## Criterios obligatorios

- No introducir tarjeta ni vincular una cuenta de facturación.
- No activar planes de pago ni facturación por uso.
- Si se alcanza una cuota, la función debe detenerse o esperar al reinicio; nunca debe generar un cargo.
- La solución debe poder alojar una aplicación privada con sesiones revocables y datos de diez miembros.
- El repositorio público no debe contener secretos, datos de usuarios, códigos de invitación ni datos reales.

## Alternativa A: Cloudflare Workers Free + D1

Documentación oficial consultada:

- Workers: https://developers.cloudflare.com/workers/platform/pricing/
- Límites de Workers: https://developers.cloudflare.com/workers/platform/limits/
- D1: https://developers.cloudflare.com/d1/platform/pricing/
- Límites D1: https://developers.cloudflare.com/d1/platform/limits/
- Pages: https://developers.cloudflare.com/pages/platform/limits/

Datos publicados por Cloudflare en la documentación consultada:
- Workers Free incluye 100.000 solicitudes al día y un límite de 10 ms de CPU por invocación.
- D1 Free incluye 5 millones de filas leídas al día, 100.000 filas escritas al día y 5 GB de almacenamiento total de cuenta; el límite por base de datos es 500 MB.
- Si se superan los límites diarios de lectura o escritura de D1, las consultas dejan de funcionar hasta el reinicio del contador; no se ejecutan automáticamente como consumo de pago en el plan Free.
- El plan Workers Paid cuesta como mínimo 5 USD/mes. **No se debe activar.**
- Los archivos estáticos pueden servirse desde Workers; Pages también tiene un plan Free y límites de compilación.

Evaluación:
- Técnicamente encaja para una web pequeña con backend, sesiones, invitaciones y base de datos.
- D1 y Workers tienen límites estrictos; hay que diseñar consultas pequeñas, índices y manejo de errores por cuota.
- No se ha verificado todavía si el alta de cuenta y todos los pasos necesarios pueden completarse sin introducir tarjeta. Es condición previa para seleccionarlo.
- No se usarán servicios con coste por encima de las cuotas gratuitas (por ejemplo, almacenamiento R2) hasta verificar que el uso permanece en cuota y que no se requiere facturación.

## Alternativa B: Firebase Spark

Documentación oficial consultada:
- Planes: https://firebase.google.com/docs/projects/billing/firebase-pricing-plans
- Precios: https://firebase.google.com/pricing

Datos publicados:
- Spark es un plan sin coste que no requiere información de pago para empezar.
- Authentication (la mayoría de métodos) y Firebase Cloud Messaging aparecen como productos sin coste.
- Firestore, Hosting y Storage tienen cuotas gratuitas dentro de Spark.
- Al exceder la cuota de un producto con límite, ese producto se detiene hasta el siguiente ciclo; enlazar una cuenta de facturación puede cambiar el proyecto a Blaze.
- Cloud Functions y algunos servicios de Google Cloud no están disponibles en Spark.

Evaluación revisada:
- Firebase Authentication admite cuentas anónimas mediante `signInAnonymously`; no exige correo ni contraseña para crear una sesión inicial.
- Las reglas de seguridad de Firestore pueden validar identidad autenticada, consultar documentos auxiliares y exigir escrituras atómicas con `getAfter()`. Esto permite estudiar invitaciones de un solo uso y códigos de alta de dispositivo sin Cloud Functions.
- Se puede separar el perfil público del grupo de los documentos privados de autorización, evitando exponer UID o datos de sesión al resto de miembros.
- El plan Spark no requiere información de pago para empezar. Hosting ofrece cuotas gratuitas de 10 GB de almacenamiento y 10 GB/mes de transferencia; Firestore ofrece cuota gratuita (1 GiB almacenado, 20.000 escrituras y 50.000 lecturas diarias según la tabla vigente).
- Si se excede una cuota Spark, el servicio afectado se detiene hasta el siguiente ciclo; no se debe enlazar facturación ni pasar a Blaze.
- La recuperación y el acceso desde varios dispositivos podrían resolverse con códigos de dispositivo de un solo uso que añadan una nueva sesión anónima al mismo miembro. Debe probarse con reglas reales y emulador antes de usarlo con el grupo.
- No habilitar limpieza automática de cuentas anónimas: podría borrar cuentas necesarias para la continuidad del acceso.

## Propuesta provisional actualizada

Investigar primero **Firebase Spark + Firebase Authentication anónima + Cloud Firestore + Firebase Hosting**, porque la documentación oficial confirma que Spark no requiere información de pago y que Authentication anónima, Firestore y Hosting permiten cubrir el caso básico dentro de cuotas gratuitas.

No se considera seleccionado ni listo para producción hasta:
1. Crear el proyecto sin añadir método de pago y comprobar que el panel permanece en Spark.
2. Desactivar cualquier flujo que invite a enlazar facturación o pasar a Blaze.
3. Diseñar y probar las reglas de Firestore en el emulador: invitación de un uso, diez miembros, lectura grupal y escritura exclusiva del calendario propio.
4. Probar los códigos de acceso desde varios dispositivos y la revocación de dispositivos.
5. Confirmar que no se guardan explicaciones ni detalles íntimos de las caídas.

Cloudflare Workers Free + D1 sigue siendo alternativa técnica, pero el registro sin tarjeta no está verificado. Workers Paid cuesta al menos 5 USD/mes y queda expresamente descartado.

## Medidas de seguridad que se exigirán

- Ninguna clave secreta en JavaScript del navegador ni en GitHub.
- Invitaciones aleatorias, de un solo uso, caducidad y almacenamiento mediante hash.
- Sesiones revocables, cookies HttpOnly/Secure/SameSite y protección CSRF.
- Autorización en el servidor en cada operación; no confiar en ocultar botones.
- Roles mínimos: administrador y miembro.
- Los datos privados nunca serán accesibles desde consultas comunitarias ni desde el panel de administración.
- Sin chat privado, sin recopilación de detalles sexuales y sin publicar datos íntimos.
- Copias exportables y procedimiento probado de restauración.
- Pruebas de acceso no autorizado antes de invitar a los miembros.

## Condición de despliegue

No publicar todavía la aplicación como web privada. El sitio de demostración puede ser visible, pero no se deben introducir datos personales reales. La publicación para el grupo queda bloqueada hasta que autenticación, permisos, privacidad y recuperación se hayan probado.


## Revisión oficial adicional — 9 de diciembre de 2026

Fuentes oficiales:
- Firebase Auth anónimo: https://firebase.google.com/docs/auth/web/anonymous-auth
- Reglas de Firestore y operaciones atómicas: https://firebase.google.com/docs/firestore/security/rules-conditions
- Cuotas de Hosting: https://firebase.google.com/docs/hosting/usage-quotas-pricing
- Planes Firebase: https://firebase.google.com/docs/projects/billing/firebase-pricing-plans
- Cloudflare D1: https://developers.cloudflare.com/d1/platform/pricing/
- Cloudflare Workers: https://developers.cloudflare.com/workers/platform/pricing/

**Diseño que se debe validar para el MVP:** sesión anónima de Firebase por dispositivo; invitación secreta aleatoria de un solo uso; perfil público separado del documento privado de autorización; marcas diarias guardadas como registros mínimos (miembro + fecha + estado), sin texto libre; reglas que permitan leer el calendario del grupo a miembros activos y modificar únicamente las marcas propias. Un código de dispositivo de un solo uso permitiría añadir otro dispositivo al miembro, sin correo. Todo ello debe validarse con Firebase Emulator Suite antes de desplegar.

No almacenar en el calendario comentarios, motivos, historial de tentaciones ni datos de salud. La señal de apoyo anónima se pospone hasta poder garantizar expiración y ausencia de historial identificable.
