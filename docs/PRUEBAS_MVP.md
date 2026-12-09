# Pruebas de la primera versión básica

Esta lista sirve para comprobar el prototipo antes de compartirlo. Las pruebas se realizan con datos ficticios y en un navegador de prueba.

## Calendario personal

- [ ] Al abrir, aparece el mes actual.
- [ ] Los nombres de los días empiezan en lunes.
- [ ] Los botones anterior y siguiente cambian el mes y el año correctamente.
- [ ] Los días futuros aparecen desactivados y no se pueden marcar.
- [ ] Pulsar un día pasado o el día de hoy lo marca como caída.
- [ ] Volver a pulsarlo quita la marca.
- [ ] El botón «Marcar hoy» marca hoy y cambia a «Quitar marca de hoy».
- [ ] El recuento del mes y el recuento total se actualizan.
- [ ] «Borrar marcas de este mes» solo elimina las marcas del mes mostrado y pide confirmación.
- [ ] Recargar la página conserva las marcas en el mismo navegador.
- [ ] Abrir la web en otro navegador o dispositivo no comparte las marcas (limitación intencionada de esta fase).

## Ayuda inmediata

- [ ] La pestaña «Necesito ayuda» muestra los pasos de acompañamiento.
- [ ] El ejercicio de respiración comienza, se puede pausar, continuar y reiniciar.
- [ ] Cambiar de sección detiene y reinicia el ejercicio.
- [ ] Se muestran la oración y la cita bíblica.
- [ ] Hay una orientación sin juicios para después de una caída.
- [ ] La interfaz no solicita explicaciones ni detalles íntimos.
- [ ] No se envían notificaciones ficticias al grupo.

## Privacidad y publicación

- [ ] La web explica que las marcas son locales y no están sincronizadas.
- [ ] No se introducen datos reales de miembros durante las pruebas.
- [ ] No se activa GitHub Pages público ni se publica información del grupo.
- [ ] No se invita a los miembros hasta que exista autenticación real, almacenamiento compartido y reglas de autorización probadas.

## Pendiente para la versión compartida

- [ ] Crear diez identidades de miembro sin exigir correo.
- [ ] Crear invitaciones de un solo uso, aleatorias y con caducidad.
- [ ] Cada miembro puede consultar el calendario del grupo.
- [ ] Cada miembro solo puede crear, cambiar o borrar sus propias marcas.
- [ ] El servidor valida permisos en cada lectura y escritura.
- [ ] Las solicitudes de apoyo son anónimas, temporales y no crean historial identificable.
- [ ] Verificar que la solución sigue siendo 0 € y no requiere tarjeta ni facturación.

**Criterio de salida:** no considerar la aplicación lista para el grupo hasta superar las pruebas de privacidad y autorización. El calendario local por sí solo no es un sistema compartido.


## Pruebas obligatorias de reglas Firestore (antes de desplegar)

- [ ] Un usuario sin sesión no puede leer ni escribir datos.
- [ ] Una sesión anónima sin invitación no puede crear un perfil ni leer calendarios.
- [ ] Una invitación activa y no caducada puede consumirse una sola vez.
- [ ] Dos dispositivos que intenten consumir la misma invitación a la vez no pueden crear dos miembros.
- [ ] Una invitación caducada o ya consumida se rechaza.
- [ ] Un miembro activo puede consultar las marcas de los diez miembros.
- [ ] Un miembro no puede crear, cambiar ni borrar marcas de otro miembro.
- [ ] Un miembro puede crear y borrar únicamente sus propias marcas.
- [ ] Las reglas rechazan cualquier campo adicional en una marca (texto, motivo o nota).
- [ ] La interfaz bloquea fechas futuras y las reglas rechazan una marca cuyo timestamp esté por delante de la hora del servidor.
- [ ] Los documentos privados de autorización no se pueden listar ni leer por otros miembros.
- [ ] Un miembro activo puede generar un código de dispositivo de un solo uso, válido durante 30 minutos.
- [ ] El código temporal permite vincular otro dispositivo al mismo miembro sin pedir correo ni contraseña.
- [ ] El rol del miembro (incluido administrador) se conserva al vincular el dispositivo.
- [ ] Un código de dispositivo caducado o ya utilizado se rechaza, incluso ante dos canjes simultáneos.
- [ ] El administrador puede revocar un dispositivo sin exponer los datos privados del calendario.
- [ ] Los documentos y rutas no declarados quedan denegados por defecto.

Estas pruebas deben ejecutarse con Firebase Emulator Suite. La existencia de `firestore.rules` no significa que las reglas estén validadas ni que el backend esté listo.

## Pruebas de la integración Firebase preparada

- [ ] Con valores de ejemplo en `firebase-config.js`, la web indica que está en modo local y que no hay sincronización.
- [ ] Con configuración Firebase real, la aplicación oculta el contenido privado hasta validar una sesión y un perfil activo.
- [ ] Si Firebase no carga o falla la autenticación, no se abre el modo local como alternativa.
- [ ] La pantalla de acceso solo solicita nombre visible y código; no solicita correo ni contraseña.
- [ ] Un código de invitación válido crea un perfil y una sesión anónima.
- [ ] Una invitación ya utilizada, caducada o inventada no permite entrar.
- [ ] El aviso explica que todos los miembros activos pueden ver las fechas marcadas y que compartirlas es voluntario.
- [ ] Antes de cargar datos reales, cada miembro ha entendido y aceptado esa visibilidad; nadie recibe presión para marcar.
- [ ] El selector muestra los calendarios de los miembros activos.
- [ ] Al consultar el calendario de otra persona, los controles de edición quedan desactivados.
- [ ] Al consultar el calendario propio, marcar o desmarcar una fecha se guarda en Firestore y se refleja en los demás dispositivos autorizados.
- [ ] Las marcas locales de la demostración no aparecen ni se mezclan con el calendario compartido.
- [ ] El panel para crear invitaciones solo aparece para el rol administrador.
- [ ] Un miembro normal no puede crear invitaciones ni cambiar roles.
- [ ] La invitación generada se muestra una sola vez, no se almacena como campo de texto y no se puede volver a consumir.
- [ ] El service worker no cachea respuestas de Firestore ni datos de sesión.

**Estado:** estas pruebas siguen pendientes. La comprobación de sintaxis JavaScript no sustituye a las pruebas con Emulator Suite ni demuestra que el proyecto Firebase esté configurado.
