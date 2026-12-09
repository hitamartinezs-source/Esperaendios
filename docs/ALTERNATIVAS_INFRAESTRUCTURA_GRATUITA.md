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

Evaluación:
- La autenticación estándar y notificaciones son atractivas, pero el requisito de acceso sin correo y recuperación por códigos propios exige backend seguro.
- Como Cloud Functions no está disponible en Spark, Firebase no resuelve por sí solo esa lógica de servidor dentro del plan estrictamente gratuito.
- No se debe enlazar facturación ni pasar a Blaze.

## Propuesta provisional

Investigar primero **Cloudflare Workers Free + D1**, manteniendo la web estática como interfaz y toda la lógica privada en el servidor. No declararlo seleccionado hasta verificar el registro sin tarjeta, el control de facturación y las condiciones vigentes de la cuenta.

Firebase Spark queda como alternativa parcial, no como solución completa confirmada.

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
