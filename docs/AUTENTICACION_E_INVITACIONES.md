# Acceso, invitaciones y recuperación sin correo

**Estado:** diseño funcional y de seguridad; todavía no implementado ni desplegado.  
**Restricción:** coste total 0 €. Ningún paso puede activar facturación, exigir tarjeta o contratar un servicio.

## 1. Objetivo y límites

La comunidad comienza con diez cuentas (administrador + nueve miembros), sin correo electrónico, contraseña ni registro público. El acceso se concede mediante invitación individual y el usuario elige un nombre visible.

Una invitación demuestra que quien la presenta conoce el secreto. **No demuestra por sí sola la identidad civil del destinatario.** Para que sea razonablemente individual, el administrador debe entregar cada invitación directamente a la persona prevista por un canal que ya conozca y no publicar códigos en el muro ni en grupos abiertos. Si se comparte antes de consumirse, otra persona podría usarla primero; el flujo debe explicarlo y permitir revocarla.

## 2. Emisión de invitaciones

Cada invitación tendrá:
- identificador interno aleatorio;
- secreto criptográficamente aleatorio, generado en servidor;
- hash del secreto almacenado, nunca el secreto en claro;
- fecha de creación, caducidad y creador;
- estado: pendiente, consumida, caducada o revocada;
- miembro previsto como etiqueta administrativa opcional (no constituye verificación de identidad);
- fecha de consumo y cuenta creada.

### Formato y transporte
- El QR contiene una URL de activación con un token aleatorio de al menos 128 bits.
- La alternativa manual será un código aleatorio de alta entropía, no una secuencia predecible. Si se usa un código numérico más corto por facilidad, debe compensarse con caducidad breve, límites estrictos por IP/dispositivo y bloqueo progresivo; no se considerará equivalente a un token largo.
- Mostrar el secreto una sola vez al administrador. No guardarlo en logs, analítica, historial de errores ni repositorio.
- Entregarlo de forma individual al destinatario previsto. No enviarlo mediante notificaciones visibles en pantalla bloqueada.
- La página de invitación no debe cargar analítica ni recursos de terceros que puedan recibir el token en la URL. Tras validarlo, limpiar la URL y evitar que el secreto quede en el historial o en cabeceras Referer.

### Consumo atómico
El servidor debe validar y consumir la invitación en una única operación transaccional:
1. comprobar hash, caducidad, revocación y que no esté usada;
2. comprobar que no se ha alcanzado el límite de diez cuentas activas/iniciales sin autorización del administrador;
3. crear el miembro y su primer dispositivo;
4. marcar la invitación como consumida;
5. confirmar todo junto.

Si cualquier paso falla, no se crea una cuenta parcial ni se consume el código. Dos intentos simultáneos no pueden crear dos cuentas.

## 3. Primer acceso

1. Abrir la invitación o introducir el código.
2. El servidor valida el secreto y muestra una confirmación antes de consumirlo.
3. Elegir nombre visible; foto opcional; versículo favorito opcional; preferencias de apariencia.
4. Crear sesión segura en ese dispositivo.
5. Mostrar explicación de privacidad, normas comunitarias y funcionamiento de la invitación.
6. La cuenta queda activa solo cuando la operación se confirma en servidor.

No pedir fecha de nacimiento exacta, dirección, teléfono, correo ni datos sensibles. Como la comunidad incluye menores y adultos, antes de abrir el servicio debe definirse y revisarse un procedimiento adecuado de protección, consentimiento y respuesta ante incidentes.

## 4. Sesiones y varios dispositivos

- Cada dispositivo recibe un token de sesión aleatorio e independiente (mínimo 256 bits).
- En base de datos se guarda únicamente su hash, junto con member_id, creación, última actividad y revocación.
- El token se entrega en cookie HttpOnly, Secure, SameSite adecuada y alcance mínimo. No guardarlo en localStorage, JavaScript, URL ni logs.
- Rotar la sesión tras autenticación y cambios sensibles; expirar sesiones inactivas y establecer una duración máxima razonable.
- Cada miembro puede ver y revocar sus propios dispositivos. El administrador puede revocar una sesión por seguridad, registrando la acción sin acceder al contenido privado.
- Un dispositivo nuevo se vincula desde una sesión ya autenticada mediante un código temporal de un solo uso, o mediante recuperación administrada. No basta con escribir el nombre visible de otra persona.
- Aplicar protección CSRF, límites de intentos, validación de origen y respuestas de error que no revelen si un miembro existe.

## 5. PIN opcional del dispositivo

El PIN de 4 o 6 cifras será únicamente un bloqueo de comodidad en ese dispositivo, no un método de autenticación de cuenta ni un sustituto de la sesión del servidor. No debe prometer cifrado fuerte de datos locales: una aplicación web no puede proteger un PIN frente a un dispositivo comprometido. Tras varios intentos fallidos, exigir de nuevo la sesión o recuperación; nunca permitir que el PIN desbloquee una cuenta en otro dispositivo.

## 6. Recuperación sin correo

La recuperación debe separar la verificación de acceso del contenido privado:
- El miembro solicita ayuda al administrador por un canal personal ya conocido.
- El administrador comprueba razonablemente que está hablando con la persona prevista, sin solicitar detalles íntimos ni documentos innecesarios.
- El administrador emite un código de recuperación aleatorio, de un solo uso y con caducidad breve. Se almacena solo su hash y se entrega directamente al miembro.
- El miembro introduce el código en el dispositivo nuevo. El servidor lo consume atómicamente, registra el nuevo dispositivo y revoca o conserva las sesiones antiguas según la opción elegida y el nivel de riesgo.
- La recuperación no permite al administrador ver diarios, reflexiones, estado de ánimo ni contenido cifrado.
- Tras recuperar, se notifica a los dispositivos existentes con un aviso genérico y se ofrece revocar los dispositivos perdidos.

Si el miembro pierde todos sus dispositivos y el código, no existe una recuperación automática fiable sin otro canal de verificación. El administrador tendrá que realizar una comprobación humana prudente; si no puede verificarlo, no debe entregar el acceso solo porque alguien conozca el nombre o foto del perfil.

## 7. Cuenta de administrador

- Crear la cuenta inicial mediante un procedimiento de instalación único, ejecutado localmente y con secreto de bootstrap que no se sube a GitHub.
- El secreto de bootstrap se invalida inmediatamente tras crear la cuenta.
- No establecer un nombre de usuario o código fijo en el código fuente.
- El administrador también usa sesiones revocables y recuperación controlada.
- Las acciones administrativas sensibles (emitir/revocar invitaciones, recuperar cuentas, suspender miembros, exportar o borrar datos) se registran en una auditoría mínima sin copiar contenido privado.

## 8. Reglas de seguridad obligatorias

- Denegar por defecto y autorizar cada operación en el servidor.
- No confiar en que un botón oculto o una ruta difícil de adivinar sea una barrera de seguridad.
- Hash de tokens con una función criptográfica adecuada y comparación segura; secretos de alta entropía.
- Límites de intentos por invitación, sesión y origen; retrasos/bloqueo progresivo y alertas administrativas discretas.
- Respuestas genéricas para códigos inválidos, usados, caducados o revocados.
- No incluir tokens en logs, métricas, capturas, URLs persistentes ni repositorio.
- Cabeceras de seguridad, CSP, HTTPS, protección CSRF y validación de entradas.
- No almacenar información sexual identificable. Los diarios privados no serán accesibles al administrador.
- No enviar información sensible en notificaciones push.
- Los códigos reales, secretos y datos de miembros nunca se usarán en pruebas públicas ni en commits.

## 9. Decisiones de producto ya fijadas

- Sin correo y sin contraseña.
- Diez cuentas iniciales: administrador y nueve miembros.
- Invitaciones individuales de un solo uso.
- Acceso desde varios dispositivos.
- Sesión persistente y revocable por dispositivo.
- Código de recuperación emitido con ayuda del administrador.
- PIN opcional de dispositivo.
- Nombre visible elegido por cada miembro.
- No hay chat privado ni grupal en la primera versión.

## 10. Pendiente antes de implementar

1. Validar el proveedor gratuito y confirmar alta sin tarjeta ni facturación.
2. Definir caducidad exacta de invitaciones, sesiones y códigos de recuperación.
3. Elegir si el alta inicial de cada miembro requiere entrega presencial o canal individual ya conocido.
4. Definir cómo verificar al administrador inicial sin guardar secretos en el repositorio.
5. Revisar requisitos de privacidad y protección de menores antes de tratar datos reales.
6. Implementar y probar el flujo con cuentas ficticias antes de invitar al grupo.

**No desplegar ni presentar este diseño como autenticación ya funcional.**
