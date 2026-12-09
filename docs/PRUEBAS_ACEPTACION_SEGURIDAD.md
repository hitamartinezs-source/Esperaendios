# Pruebas de aceptación — acceso y privacidad

**Estado:** lista de verificación para una futura implementación. Ninguna prueba se considera superada hasta ejecutarla contra el sistema real.

## Invitaciones
- [ ] Una invitación válida crea exactamente una cuenta.
- [ ] Dos solicitudes simultáneas con el mismo token no crean dos cuentas.
- [ ] Una invitación consumida, caducada o revocada no permite registrarse.
- [ ] Un fallo durante el alta no deja una cuenta parcial ni consume el código.
- [ ] Los intentos repetidos activan límites sin revelar el estado de la invitación.
- [ ] No se permite el registro público ni superar el límite inicial sin acción administrativa.
- [ ] El token no aparece en logs, analítica, errores, historial persistente ni cabeceras Referer.
- [ ] El QR y el código manual conducen al mismo flujo seguro.

## Sesiones y dispositivos
- [ ] Cada dispositivo recibe una sesión independiente.
- [ ] Los tokens no se guardan en localStorage ni se exponen a JavaScript.
- [ ] Cerrar sesión invalida el token en servidor.
- [ ] Revocar un dispositivo impide nuevas peticiones con esa sesión.
- [ ] Un miembro no puede consultar ni revocar dispositivos de otro miembro.
- [ ] La sesión se rota tras autenticación y operaciones sensibles.
- [ ] CSRF, expiración y límites de intentos están probados.

## Roles y autorización
- [ ] Un miembro no puede ejecutar acciones administrativas modificando la petición.
- [ ] Un miembro solo puede editar su perfil y sus publicaciones.
- [ ] El muro devuelve exclusivamente publicaciones aprobadas.
- [ ] Editar una publicación la devuelve a pendiente.
- [ ] Las denuncias solo son visibles para el administrador y no revelan al denunciante.
- [ ] El administrador no puede leer diarios ni reflexiones privadas.
- [ ] Un usuario no autenticado no puede leer contenido de miembros ni datos comunitarios privados.

## Recuperación
- [ ] Un código de recuperación solo puede usarse una vez.
- [ ] Un código caducado o revocado falla de forma genérica.
- [ ] Dos consumos simultáneos no permiten duplicar recuperaciones.
- [ ] Recuperar acceso no revela contenido privado al administrador.
- [ ] El miembro puede revocar el dispositivo perdido.
- [ ] La acción administrativa queda auditada sin contenido íntimo.

## Privacidad, menores y notificaciones
- [ ] No se solicitan correo, teléfono, dirección ni fecha de nacimiento exacta.
- [ ] Las notificaciones push usan texto discreto y no incluyen motivo ni contenido íntimo.
- [ ] El aviso «Necesito ayuda» no identifica al solicitante ni conserva historial identificable.
- [ ] Los datos de progreso compartidos no incluyen estado de ánimo ni diario.
- [ ] Los días sin registro se muestran como «sin registrar», no como fracaso.
- [ ] No existe mensajería privada entre miembros en la primera versión.
- [ ] Hay procedimiento documentado para reportes, incidentes, eliminación y solicitudes de privacidad.

## Coste y despliegue
- [ ] El alta del proveedor se ha completado sin tarjeta.
- [ ] No hay cuenta de facturación vinculada ni upgrade automático.
- [ ] Al alcanzar cuotas, el sistema falla de forma segura sin cargos.
- [ ] No hay secretos en el repositorio ni en el bundle del navegador.
- [ ] La web no se publica como comunidad privada hasta superar las pruebas anteriores.
- [ ] Se ha probado una copia de seguridad y su restauración.

## Resultado de cada prueba
Registrar fecha, versión, entorno ficticio, resultado, evidencia no sensible y responsable. No incluir tokens, datos reales, diarios ni capturas con información personal.
