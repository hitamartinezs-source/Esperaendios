# Pruebas de API del MVP compartido

Ejecutar solo en un entorno de prueba, con invitaciones y nombres ficticios.

## Acceso e invitaciones

- [ ] `GET /api/health` responde sin revelar configuración o secretos.
- [ ] Crear invitación requiere la clave de administrador correcta.
- [ ] Una clave incorrecta no crea invitaciones.
- [ ] El código de invitación tiene alta entropía y no se almacena en claro.
- [ ] La invitación caduca según el plazo definido.
- [ ] La misma invitación no puede canjearse dos veces, incluso con dos solicitudes simultáneas.
- [ ] El nombre visible se valida y no admite una cadena vacía ni más de 32 caracteres.
- [ ] Canjear una invitación establece una cookie Secure, HttpOnly y SameSite=Strict.
- [ ] Una petición con origen distinto al origen configurado se rechaza en las operaciones de escritura.

## Sesiones y calendario

- [ ] Sin sesión, `/api/me` y `/api/calendar` responden 401.
- [ ] Un miembro autenticado puede consultar el calendario compartido.
- [ ] Un miembro puede crear una marca propia de hoy o de un día pasado.
- [ ] No puede crear marcas en fechas futuras ni en fechas mal formadas.
- [ ] Un miembro no puede escribir ni borrar marcas de otro miembro porque el identificador se obtiene de la sesión, nunca del cuerpo de la petición.
- [ ] Desmarcar un día solo elimina la marca del miembro autenticado.
- [ ] Cerrar sesión invalida el token en la base de datos y expira la cookie.
- [ ] Una sesión caducada o revocada no permite acceder.

## Privacidad y publicación

- [ ] El calendario no recoge explicaciones, notas íntimas ni detalles de las caídas.
- [ ] No se registra la identidad de quien pide ayuda en el futuro sistema anónimo.
- [ ] El service worker no cachea respuestas de API.
- [ ] No se publican claves, códigos reales, datos personales ni volcados de base de datos.
- [ ] El despliegue se mantiene en el plan gratuito y no requiere tarjeta ni facturación.

**No abrir el acceso al grupo hasta que todas las pruebas de seguridad y aislamiento estén superadas.**
