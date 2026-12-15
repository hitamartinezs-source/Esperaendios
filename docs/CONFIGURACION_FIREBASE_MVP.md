# Configuración de Firebase para la primera versión

**Estado del proyecto:** el proyecto Firebase `espera-en-dios`, la aplicación web y Firestore ya existen; la configuración web está en el repositorio y los tests se ejecutan automáticamente en GitHub. Las reglas todavía deben publicarse en el proyecto real y el primer administrador debe inicializarse manualmente. No invitar al grupo hasta confirmar la publicación y probar el acceso desde dos dispositivos.

## Decisión de coste

Usaremos únicamente el plan **Spark**:

- Firebase indica que no hace falta facilitar información de pago para empezar con Spark.
- Authentication (incluido el acceso anónimo) está disponible sin coste.
- Cloud Functions no está disponible en Spark. No se utilizará en esta versión.
- No se usarán funciones de Firestore que requieren facturación, como TTL, copias de seguridad o recuperación a un punto en el tiempo.
- Cloud Firestore y Hosting tienen cuotas gratuitas.
- En Spark, al superar la cuota gratuita de un producto, ese producto se detiene durante el resto del periodo de cuota; no se factura automáticamente el exceso.
- No vincular una cuenta de Cloud Billing. Vincularla cambia el proyecto a Blaze.
- No activar Blaze, Cloud Functions ni productos de Google Cloud que exijan facturación.
- No habilitar Cloud Storage for Firebase: para proyectos Spark nuevos requiere Blaze. La primera versión no necesita subir fotos ni archivos.
- Si la consola pide tarjeta, datos de facturación o actualización a Blaze, cancelar y detener el proceso.

Cuotas gratuitas que figuran en la documentación oficial consultada el 14/12/2026:
- Firestore: 1 GiB almacenado, 50.000 lecturas de documentos/día, 20.000 escrituras/día, 20.000 eliminaciones/día y 10 GiB/mes de transferencia saliente. La cuota gratuita se aplica a una sola base de datos del proyecto.
- Hosting: 10 GB de almacenamiento y 10 GB/mes de transferencia.
- Authentication anónima: disponible mediante el proveedor Anonymous en Spark; no activar Identity Platform ni la limpieza automática de cuentas anónimas.

Fuentes oficiales:
- [Planes de precios Firebase (Spark y Blaze)](https://firebase.google.com/docs/projects/billing/firebase-pricing-plans)
- [Cuotas de Cloud Firestore](https://firebase.google.com/docs/firestore/quotas)
- [Cuotas de Firebase Hosting](https://firebase.google.com/docs/hosting/usage-quotas-pricing)
- [Autenticación anónima en web](https://firebase.google.com/docs/auth/web/anonymous-auth)

Con diez miembros y marcas simples de calendario, estas cuotas deberían ser suficientes para un uso moderado. Si se alcanzan, esperaremos al reinicio gratuito o reduciremos consultas; nunca pagaremos para ampliar.

## Qué está preparado en el repositorio

- `firebase-config.js`: plantilla para la configuración web pública del proyecto Firebase. No contiene secretos.
- `firebase-app.js`: inicialización modular del SDK, entrada por invitación, sesión anónima, escucha de calendarios compartidos y creación de invitaciones para el administrador.
- `firestore.rules`: borrador de reglas restrictivas. **No desplegar hasta probarlo en Emulator Suite.**
- `firebase.json`: Hosting sirve los archivos de la raíz y excluye documentación y reglas.
- `index.html`: si no se ha configurado Firebase, funciona como demostración local. Cuando Firebase está configurado, muestra una pantalla de acceso y no deja entrar a los datos en modo local si falla la conexión.

La web está publicada en GitHub Pages en `https://hitamartinezs-source.github.io/Esperaendios/`. El frontend carga la configuración real de Firebase y exige una invitación. La publicación del frontend no publica las reglas de Firestore: hasta que estas se publiquen, las operaciones de datos deben seguir bloqueadas por las reglas predeterminadas.

## Comprobaciones de la configuración ya creada

1. Abrir [Firebase Console](https://console.firebase.google.com/) con la cuenta del propietario y seleccionar `espera-en-dios`.
2. Confirmar que el proyecto sigue en el plan Spark y que no hay cuenta de facturación vinculada.
3. Verificar que la aplicación web registrada coincide con la configuración que ya está en `firebase-config.js`.
4. No reemplazar la configuración actual salvo que Firebase muestre valores distintos:
   - `REEMPLAZAR_API_KEY`
   - `REEMPLAZAR_AUTH_DOMAIN`
   - `REEMPLAZAR_PROJECT_ID`
   - `REEMPLAZAR_APP_ID`

La configuración web (apiKey, authDomain, projectId y appId) identifica el proyecto y es pública por diseño. **No** copiar claves privadas, archivos de cuenta de servicio ni credenciales de administrador al repositorio. Antes de la primera publicación, dejar esta configuración ya rellenada. Si se cambia después de haber abierto la web en un dispositivo, incrementar también la versión de caché en `sw.js` para que no se reutilice una configuración antigua.

5. Comprobar que Authentication → Sign-in method mantiene habilitado **Anonymous** y que `hitamartinezs-source.github.io` figura entre los dominios autorizados.
6. Confirmar que Firestore existe en `europe-southwest1` (Madrid) y permanece en modo producción.
7. Mantener el proyecto en Spark. No añadir una cuenta de facturación.

## Preparar el primer administrador

La primera cuenta se inicializa manualmente para no dejar una puerta de administrador abierta en el código público.

1. En Firestore Console, crear la colección `invitations`.
2. Crear un documento con un ID personalizado de exactamente 18 cifras aleatorias (solo números). Ese será el número inicial del administrador. No uses fechas, secuencias ni números fáciles de adivinar.
3. Añadir estos campos:
   - `memberId`: string con un UUID aleatorio nuevo.
      - `status`: string `active`.
   - `createdAt`: timestamp actual.
4. Abrir la web con la configuración Firebase y canjear ese código con el nombre visible del administrador.
5. En Firebase Console → Authentication → Users, localizar el usuario anónimo recién creado y copiar su UID.
6. En Firestore, abrir `memberAccess/{UID}` y cambiar únicamente el campo `role` de `member` a `admin`.
7. Recargar la web. El panel de invitaciones deberá aparecer para el administrador.

La creación manual inicial se hace desde la consola del propietario, que tiene permisos de administración. Una vez activado el primer administrador, las siguientes invitaciones se crean desde la propia aplicación. No compartir el UID ni el código de invitación públicamente.

## Flujo de los miembros

1. El administrador crea un QR individual con un número aleatorio de 18 cifras desde la aplicación.
2. El QR personal no caduca y solo se puede usar una vez. Al escanearlo, queda consumido y vinculado al perfil y al dispositivo de ese hermano. El administrador puede borrarlo manualmente desde Firestore Console si todavía no se ha utilizado; la interfaz aún no incluye una pantalla para gestionar invitaciones pendientes.
3. El miembro escanea el QR (o introduce sus 18 cifras manualmente), elige su nombre visible y acepta el consentimiento. No se solicita correo ni contraseña.
4. Firebase Authentication crea una identidad anónima para ese dispositivo.
5. En una transacción de Firestore se consume la invitación y se crean el perfil y el permiso privado del dispositivo.
6. Antes de entrar, el miembro debe aceptar que los estados y estadísticas serán visibles para los miembros activos del grupo.
7. Cada miembro puede registrar cada día como `fall` (He caído), `clear` (No he caído) o dejarlo sin documento (Sin registrar). Puede consultar todos los calendarios, pero solo crear, cambiar o borrar los registros de su propio calendario.
8. Las estadísticas distinguen caídas anotadas, días sin caída anotados y rachas de días consecutivos marcados expresamente como `clear`. Un día vacío nunca aumenta la racha.
9. Las solicitudes de apoyo se guardan en `helpRequests/{memberId}`: el miembro crea y retira únicamente su propio documento; los miembros activos pueden leer las solicitudes del grupo. Solo se almacena el nombre visible, el identificador y la fecha. La notificación es en directo dentro de la aplicación abierta; no es una notificación push.

**Importante:** la sesión anónima queda vinculada al dispositivo/navegador. La aplicación ya incluye un panel para generar un código temporal de un solo uso, válido durante 30 minutos, que permite vincular otro dispositivo mientras se conserva acceso desde el dispositivo original. No borres los datos del navegador ni cambies de móvil antes de preparar otro acceso. No hay recuperación por correo o contraseña.

## Reglas y pruebas obligatorias

Antes de desplegar `firestore.rules`:
- Probar en Firebase Emulator Suite el alta con invitación activa y el rechazo de una invitación ya utilizada. Las invitaciones QR no caducan; el administrador puede borrar una invitación que todavía no se haya utilizado.
- Probar dos canjes simultáneos del mismo código: solo uno puede completarse.
- Probar que una persona sin sesión no puede leer perfiles ni calendarios.
- Probar que un miembro puede leer los calendarios del grupo.
- Probar que un miembro no puede escribir ni borrar marcas de otro.
- Probar que no se pueden añadir notas, explicaciones ni campos extra a una caída.
- Probar que las fechas futuras se rechazan.
- Probar el código temporal de vinculación de otro dispositivo, su caducidad a los 30 minutos y el rechazo de su segundo uso.
- Probar que el administrador puede revocar/reactivar un dispositivo y que el dispositivo revocado pierde acceso.
- Comprobar que no se almacenan correos, contraseñas ni detalles íntimos.

La lista de aceptación está en `docs/PRUEBAS_MVP.md`. Las reglas han superado la batería de pruebas automatizadas de Firebase Emulator Suite del repositorio; esto no sustituye la comprobación de publicación en el proyecto real ni las pruebas finales entre móviles, y no equivale a una certificación de seguridad. Los registros compartidos se agrupan en un documento `calendarYears/{año}` por miembro, con un mapa de fechas y estados, para reducir las lecturas repetidas. La interfaz solo muestra los estados `fall` y `clear`; no se guardan explicaciones ni motivos.

## Despliegue cuando se hayan superado las pruebas

La web ya está publicada en GitHub Pages, así que para habilitar el backend no hace falta desplegar Hosting otra vez. Desde un ordenador con Node.js:
1. Instalar o ejecutar Firebase CLI: `npx firebase-tools login`.
2. Seleccionar el proyecto `espera-en-dios`: `npx firebase-tools use --add`.
3. Ejecutar Emulator Suite y superar las pruebas.
4. Desplegar **solo las reglas**: `npx firebase-tools deploy --only firestore:rules`.
5. Abrir la consola Firebase → Firestore Database → Rules y comprobar que la fecha de publicación ha cambiado y que el contenido coincide con `firestore.rules`.
6. Verificar el acceso sin invitación, con una invitación activa, con la misma invitación ya usada, y con un miembro.
7. Confirmar que el proyecto sigue en Spark y que no existe cuenta de facturación vinculada.

No desplegar reglas sin pruebas ni invitar a los diez miembros mientras la autenticación y los permisos no estén comprobados.

## Fuentes oficiales

- [Planes Firebase Spark y Blaze](https://firebase.google.com/docs/projects/billing/firebase-pricing-plans)
- [Autenticación anónima en web](https://firebase.google.com/docs/auth/web/anonymous-auth)
- [Cuotas y precios de Hosting](https://firebase.google.com/docs/hosting/usage-quotas-pricing)
- [Configuración del SDK web](https://firebase.google.com/docs/web/setup)
- [Reglas de seguridad de Firestore](https://firebase.google.com/docs/firestore/security/get-started)
