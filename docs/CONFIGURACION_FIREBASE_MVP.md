# Configuración de Firebase para la primera versión

**Estado del proyecto: Firebase está configurado en el frontend y Firestore existe, pero las reglas todavía no se han validado ni desplegado. No introducir datos reales ni compartir QR hasta completar las pruebas.** No introducir datos reales hasta completar la configuración y las pruebas.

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

La integración no está comprobada contra un proyecto real. No hay todavía datos compartidos activos ni una web privada desplegada.

## Crear el proyecto gratuito

1. Abrir [Firebase Console](https://console.firebase.google.com/) con la cuenta del propietario.
2. Crear el proyecto **Espera en Dios** y mantener el plan Spark. Google Analytics es opcional; se puede desactivar para esta primera versión.
3. Registrar una aplicación web desde el icono `</>`.
4. Copiar el objeto de configuración web que proporciona Firebase en `firebase-config.js`, sustituyendo:
   - `REEMPLAZAR_API_KEY`
   - `REEMPLAZAR_AUTH_DOMAIN`
   - `REEMPLAZAR_PROJECT_ID`
   - `REEMPLAZAR_APP_ID`

La configuración web (apiKey, authDomain, projectId y appId) identifica el proyecto y es pública por diseño. **No** copiar claves privadas, archivos de cuenta de servicio ni credenciales de administrador al repositorio. Antes de la primera publicación, dejar esta configuración ya rellenada. Si se cambia después de haber abierto la web en un dispositivo, incrementar también la versión de caché en `sw.js` para que no se reutilice una configuración antigua.

5. En Authentication → Sign-in method, habilitar **Anonymous**.
6. Crear Cloud Firestore en modo de producción. Elegir con cuidado la ubicación europea disponible más adecuada, ya que la ubicación de la base de datos no se puede cambiar después.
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
2. El QR personal no caduca y solo se puede usar una vez. Al escanearlo, queda consumido y vinculado al perfil y al dispositivo de ese hermano. El administrador puede revocarlo si todavía no se ha utilizado.
3. El miembro escanea el QR (o introduce sus 18 cifras manualmente), elige su nombre visible y acepta el consentimiento. No se solicita correo ni contraseña.
4. Firebase Authentication crea una identidad anónima para ese dispositivo.
5. En una transacción de Firestore se consume la invitación y se crean el perfil y el permiso privado del dispositivo.
6. Antes de entrar, el miembro debe aceptar que los estados y estadísticas serán visibles para los miembros activos del grupo.
7. Cada miembro puede registrar cada día como `fall` (He caído), `clear` (No he caído) o dejarlo sin documento (Sin registrar). Puede consultar todos los calendarios, pero solo crear, cambiar o borrar los registros de su propio calendario.
8. Las estadísticas distinguen caídas anotadas, días sin caída anotados y rachas de días consecutivos marcados expresamente como `clear`. Un día vacío nunca aumenta la racha.

**Importante:** una cuenta anónima de Firebase queda vinculada al dispositivo/navegador. El acceso desde otros dispositivos mediante códigos temporales está descrito en las reglas como fase posterior, pero la interfaz de recuperación y alta de dispositivos aún no está terminada.

## Reglas y pruebas obligatorias

Antes de desplegar `firestore.rules`:
- Probar en Firebase Emulator Suite las altas con invitación válida y ya utilizada. Las reglas actuales no implementan caducidad ni revocación de invitaciones; no prometer esas funciones hasta corregirlas y probarlas.
- Probar dos canjes simultáneos del mismo código: solo uno puede completarse.
- Probar que una persona sin sesión no puede leer perfiles ni calendarios.
- Probar que un miembro puede leer los calendarios del grupo.
- Probar que un miembro no puede escribir ni borrar marcas de otro.
- Probar que no se pueden añadir notas, explicaciones ni campos extra a una caída.
- Probar que las fechas futuras se rechazan.
- Probar acceso desde otro dispositivo solo cuando la interfaz de recuperación esté terminada. La revocación de invitaciones/accesos requiere pruebas específicas antes de habilitarla.
- Comprobar que no se almacenan correos, contraseñas ni detalles íntimos.

La lista de aceptación está en `docs/PRUEBAS_MVP.md`. Las reglas actuales son un borrador de trabajo, no una certificación de seguridad. Los registros compartidos se agrupan en un documento `calendarYears/{año}` por miembro, con un mapa de fechas y estados, para reducir las lecturas repetidas. La interfaz solo muestra los estados `fall` y `clear`; no se guardan explicaciones ni motivos.

## Despliegue cuando se hayan superado las pruebas

Desde un ordenador con Node.js:
1. Instalar o ejecutar Firebase CLI: `npx firebase-tools login`.
2. Vincular el proyecto con el ID real: `npx firebase-tools use --add`.
3. Ejecutar Emulator Suite y superar las pruebas.
4. Desplegar únicamente Hosting y reglas:
   ```bash
   npx firebase-tools deploy --only hosting,firestore:rules
   ```
5. Usar la URL gratuita `web.app` o `firebaseapp.com`. No comprar dominio.
6. Verificar el acceso desde una sesión sin invitación, con una invitación usada y con una cuenta miembro.
7. Confirmar en la consola que el proyecto sigue en Spark y que no existe cuenta de facturación vinculada.

No desplegar reglas sin pruebas ni invitar a los diez miembros mientras la autenticación y los permisos no estén comprobados.

## Fuentes oficiales

- [Planes Firebase Spark y Blaze](https://firebase.google.com/docs/projects/billing/firebase-pricing-plans)
- [Autenticación anónima en web](https://firebase.google.com/docs/auth/web/anonymous-auth)
- [Cuotas y precios de Hosting](https://firebase.google.com/docs/hosting/usage-quotas-pricing)
- [Configuración del SDK web](https://firebase.google.com/docs/web/setup)
- [Reglas de seguridad de Firestore](https://firebase.google.com/docs/firestore/security/get-started)
