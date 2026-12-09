# Decisiones técnicas — Espera en Dios

**Estado:** propuesta de trabajo; pendiente de validar con pruebas reales antes de desplegar.

## Restricciones no negociables

- Coste total de 0 €: sin pagos, tarjeta, dominios de pago, upgrades ni consumo facturable.
- La web final no puede ser pública por defecto: el repositorio es público, pero el contenido privado y las funciones de miembros no deben exponerse.
- Diez cuentas iniciales, sin correo obligatorio, con invitaciones individuales de un solo uso.
- Hay menores y adultos: minimizar datos, evitar mensajería privada, proteger diarios y no registrar datos sexuales.
- Si un proveedor exige tarjeta, activa facturación por uso o puede generar cargos, queda descartado.

## Arquitectura por investigar y validar

Evaluar una solución de alojamiento estático y funciones/almacenamiento con cuotas gratuitas estrictas (por ejemplo, Cloudflare Pages + Workers + D1), comparándola con otras opciones gratuitas vigentes. No dar por hecho que el plan gratuito actual sea permanente, que no exija tarjeta o que cubra todas las funciones.

Antes de elegir, verificar en documentación oficial:
1. Registro y uso sin tarjeta bancaria.
2. Ausencia de cargos automáticos y posibilidad de no activar facturación.
3. Cuotas gratuitas de hosting, base de datos, almacenamiento y funciones.
4. Reglas de suspensión o límites al exceder cuota (preferir bloqueo/pausa, nunca facturación).
5. Reglas de acceso por fila/registro, copias de seguridad y exportación.
6. Soporte para notificaciones web push y requisitos de navegador.
7. Compatibilidad con PWA y acceso desde varios dispositivos.
8. Posibilidad de acceso privado real sin exponer claves ni datos.

## Diseño de identidad sin correo

No implementar autenticación casera basada únicamente en un código corto. Los códigos de invitación y recuperación deben ser aleatorios, de un solo uso, caducar, almacenarse como hash y vincularse a una cuenta. La sesión debe ser revocable y protegida con cookies seguras. La recuperación debe verificar la identidad del miembro mediante un procedimiento administrado y auditado, sin revelar diarios ni información íntima al administrador.

## Regla de publicación

No desplegar una versión que contenga funciones comunitarias o datos personales hasta completar autenticación, autorización, controles de acceso, moderación, pruebas de seguridad y revisión de privacidad. GitHub Pages público no satisface por sí solo el requisito de comunidad privada.
