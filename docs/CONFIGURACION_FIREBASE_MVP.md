# Preparación de Firebase para el MVP

**Estado: preparación técnica; todavía no está conectado ni desplegado.**

El objetivo es una aplicación para diez miembros, sin correo ni contraseña, con calendario compartido y acceso privado.

## Arquitectura candidata

- Firebase Authentication con acceso anónimo: cada dispositivo obtiene una sesión autenticada sin pedir correo.
- Cloud Firestore: guarda perfiles públicos mínimos, autorización privada por dispositivo e indicadores diarios del calendario.
- Firebase Hosting: publica los archivos estáticos.
- Firebase Spark: permanecer siempre en el plan gratuito. No añadir tarjeta, no vincular facturación y no cambiar a Blaze.

La autenticación anónima por sí sola no demuestra quién es el destinatario de una invitación. Los códigos se deben entregar manualmente a la persona prevista y ser secretos, aleatorios, de un solo uso y con caducidad.

## Modelo mínimo previsto

| Colección | Contenido | Acceso |
|---|---|---|
| `members` | Nombre visible y fecha de incorporación | Lectura por miembros activos; edición del propio perfil |
| `memberAccess` | Relación privada UID de dispositivo → miembro, rol y estado | Solo el propio dispositivo y administración |
| `invitations` | Código secreto, miembro previsto, caducidad y consumo | Alta/gestión por administración; consulta individual con código |
| `members/{id}/falls` | Fecha y marca booleana, sin texto libre | Lectura del grupo; escritura y borrado solo por el titular |
| `deviceCodes` | Código temporal para añadir otro dispositivo | Creación por el miembro; consumo una vez |

No se guardan explicaciones, motivos, notas, estado de ánimo ni detalles íntimos asociados a las caídas.

## Flujo de invitación previsto

1. El administrador crea una invitación con identificador aleatorio de alta entropía y caducidad.
2. La entrega directamente a la persona prevista, mediante QR o código.
3. El dispositivo crea una sesión anónima de Firebase.
4. En una operación atómica, se consume la invitación y se crea la relación privada entre UID y miembro.
5. Se crea el perfil con un nombre visible elegido por el miembro.
6. Las reglas impiden reutilizar la invitación.

El código acredita que se conoce la invitación; no verifica por sí solo la identidad civil del destinatario.

## Varios dispositivos y revocación

Un miembro ya registrado podrá generar un código de dispositivo temporal y de un solo uso. En el nuevo dispositivo se crea otra sesión anónima y el código la vincula al mismo miembro. Cada dispositivo tendrá su propio UID y podrá revocarse desde administración.

Este flujo necesita pruebas de concurrencia, caducidad, reutilización y revocación en el emulador antes de habilitarse.

## Reglas de Firestore

El archivo `firestore.rules` es un borrador restrictivo, con denegación por defecto y validaciones iniciales de invitación, dispositivo y calendario. **No se debe desplegar todavía.** Antes hay que:
- instalar Firebase Emulator Suite en un entorno de desarrollo;
- probar todos los casos permitidos y denegados;
- probar transacciones de consumo simultáneo de una misma invitación;
- comprobar que un miembro no puede escribir en el calendario de otro;
- comprobar que ningún UID, código o dato privado se filtra al listado público;
- revisar el lenguaje de reglas y corregir cualquier error del emulador.

## Preparación de Hosting

`firebase.json` configura Hosting para servir los archivos de la raíz y excluir documentación, reglas y archivos locales. No existe aún un alias `.firebaserc` porque todavía no hay un proyecto Firebase creado.

## Pasos que requieren intervención en la cuenta del propietario

1. Crear un proyecto Firebase en el plan Spark, sin añadir información de pago.
2. Confirmar que el proyecto sigue en Spark y que no existe cuenta de facturación vinculada.
3. Habilitar Authentication anónima y crear Firestore.
4. Configurar el proyecto localmente con el ID real (no guardar claves de servicio ni secretos en el repositorio).
5. Ejecutar Emulator Suite y superar las pruebas.
6. Solo entonces desplegar Hosting y reglas; probar el acceso privado antes de invitar al grupo.

Si la consola ofrece actualizar a Blaze o vincular facturación, cancelar ese flujo. No aceptar pruebas gratuitas que soliciten tarjeta.

## Fuentes oficiales

- [Autenticación anónima web](https://firebase.google.com/docs/auth/web/anonymous-auth)
- [Reglas de seguridad de Firestore](https://firebase.google.com/docs/firestore/security/rules-conditions)
- [Planes Firebase](https://firebase.google.com/docs/projects/billing/firebase-pricing-plans)
- [Cuotas de Firebase Hosting](https://firebase.google.com/docs/hosting/usage-quotas-pricing)
