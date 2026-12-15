# Pruebas del calendario compartido

Todas las pruebas deben realizarse primero con datos ficticios. No invitar a miembros ni registrar datos reales hasta superar los apartados de privacidad y autorización.

## Calendario y registro diario

- [ ] Se abre en el mes actual y la semana comienza en lunes.
- [ ] Los botones de mes anterior y siguiente cambian el calendario correctamente.
- [ ] Los días futuros no se pueden seleccionar ni registrar.
- [ ] Al elegir una fecha se puede marcar «He caído».
- [ ] La misma fecha se puede cambiar a «No he caído».
- [ ] Una fecha registrada se puede dejar de nuevo «Sin registrar».
- [ ] El calendario distingue visualmente los tres estados: caída, no caída y sin registrar.
- [ ] El mes muestra los recuentos de caídas, no caídas y días sin registrar.
- [ ] Los registros permanecen al recargar la misma sesión.
- [ ] En modo local, otro navegador no recibe los registros.

## Estadísticas por miembro

- [ ] El selector permite consultar a cada miembro.
- [ ] El resumen del grupo muestra una tarjeta por miembro sin ordenar ni clasificar por racha.
- [ ] Desde «Ver calendario» se abre el calendario de ese miembro.
- [ ] Las estadísticas cambian al seleccionar otro miembro.
- [ ] Se cuentan por separado caídas anotadas y días sin caída anotados.
- [ ] La racha se forma solo con días consecutivos marcados expresamente «No he caído».
- [ ] Una caída rompe la racha.
- [ ] Un día sin registrar también interrumpe la racha y no se cuenta como no caída.
- [ ] Se muestra la última caída anotada y el último día registrado.
- [ ] Un miembro no puede editar el calendario de otro.

## Solicitudes de apoyo
- [ ] Un miembro activo puede publicar una solicitud con el botón «Necesito ayuda».
- [ ] Los miembros activos pueden ver en directo las solicitudes mientras tienen la aplicación abierta.
- [ ] La solicitud solo contiene el identificador del miembro, su nombre visible, estado y fecha; no admite motivos ni mensajes.
- [ ] Un miembro no puede crear ni retirar la solicitud de otra persona.
- [ ] El autor puede retirar su propia solicitud con «Ya estoy mejor».
- [ ] Una persona sin sesión activa no puede leer ni crear solicitudes.
- [ ] Si la aplicación está cerrada, no se promete una notificación push; la solicitud aparece al volver a abrirla.

## Acceso y consentimiento

- [ ] La pantalla de acceso no pide correo ni contraseña.
- [ ] Se exige aceptar que los miembros activos podrán ver los registros y estadísticas.
- [ ] La aceptación se guarda en el perfil con fecha y las reglas impiden crear un perfil sin consentimiento.
- [ ] Una invitación válida se consume una única vez.
- [ ] Una invitación usada o inventada no permite entrar (las invitaciones QR activas no caducan).
- [ ] Sin sesión válida no se muestran datos del calendario.
- [ ] Una sesión revocada no puede seguir leyendo ni escribiendo.
- [ ] La cuenta puede vincularse a otro dispositivo mediante un código temporal de un solo uso, válido durante 30 minutos.
- [ ] El administrador puede generar invitaciones y gestionar accesos.

## Reglas Firestore

- [ ] Usuarios no autenticados no pueden leer perfiles ni calendarios.
- [ ] Miembros activos pueden leer los calendarios del grupo.
- [ ] Cada miembro solo puede crear, cambiar y borrar registros de su calendario.
- [ ] Cada documento anual pertenece al miembro correcto y no admite campos adicionales fuera de `year`, `statuses` y `updatedAt`.
- [ ] Cada documento anual limita su mapa a un máximo de 366 fechas.
- [ ] La interfaz bloquea la selección de fechas futuras. La veracidad de cada registro sigue siendo responsabilidad de quien lo introduce.
- [ ] Invitaciones activas se consumen con transacción y no se pueden reutilizar.
- [ ] Los documentos privados de autorización no son visibles para otros miembros.
- [ ] Las rutas no declaradas quedan denegadas por defecto.

## Coste y despliegue

- [ ] Firebase permanece en Spark.
- [ ] No se introduce tarjeta ni se vincula facturación.
- [ ] No se activa Blaze ni ningún producto de pago.
- [ ] No se publica GitHub Pages ni una versión pública sin autenticación.
- [ ] Se prueba el acceso desde móvil y ordenador.
- [ ] Las reglas se compilan y prueban con Firebase Emulator Suite antes del despliegue.
- [ ] Se comprueba en Firebase Console que las reglas han quedado publicadas en el proyecto real.
- [ ] Se prueba el flujo completo desde dos móviles distintos antes de repartir las invitaciones.

**Criterio de salida:** no considerar la aplicación lista para el grupo hasta superar las pruebas de autenticación, permisos y privacidad. El prototipo local no equivale a un calendario compartido.
