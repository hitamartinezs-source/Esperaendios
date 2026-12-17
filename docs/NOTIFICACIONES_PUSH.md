# Notificaciones de Espera en Dios

Este documento describe el sistema que está activo en la versión publicada desde la rama `gh-pages`.

## Qué recibe el grupo

Los avisos automáticos son comunes: todos los dispositivos que hayan activado las notificaciones reciben el mismo título y mensaje de cada franja. El texto alterna entre varias versiones para que no sea idéntico todos los días.

- **Lunes a viernes:** 15:20, 17:30 y 20:30 (hora peninsular de invierno).
- **Sábados y domingos:** 09:30, 11:30, 16:30 y 19:30 (hora peninsular de invierno).

El calendario de Supabase Cron está configurado en UTC. Por tanto, en horario de verano peninsular, al mantenerse el cron en UTC, los avisos aparecen una hora más tarde en el reloj local (por ejemplo, a las 16:20 en vez de las 15:20). Cron puede sufrir pequeños retrasos y no es un sistema de alarmas de precisión.

Los contenidos incluyen el santo del día, la lectura o la oración, mensajes para perseverar y recordatorios para terminar el día con Dios.

## Activación en cada móvil

Cada hermano debe entrar en la aplicación desde el dispositivo y navegador en que quiera recibir notificaciones y pulsar **Activar / comprobar notificaciones** en el apartado de acompañamiento. Después debe aceptar el permiso del navegador.

La autorización se registra por dispositivo. Si un mismo hermano utiliza más de un móvil o navegador, debe activarlo en cada uno. Si se bloqueó el permiso anteriormente, hay que habilitarlo en los ajustes del sitio y volver a pulsar el botón.

Una suscripción registrada no garantiza que el móvil esté conectado o que el sistema operativo no retrase la entrega; los dispositivos que revocan una suscripción se eliminan al detectar el error del proveedor push.

## Mensajes personalizados del administrador

En el panel **Estado de las notificaciones** aparece el formulario **Enviar un mensaje a los hermanos**.

1. Escribe un título (hasta 80 caracteres).
2. Escribe el mensaje (hasta 180 caracteres).
3. Elige **Todos los hermanos** o un miembro aprobado.
4. Pulsa **Enviar notificación ahora**.

El envío es inmediato a los dispositivos suscritos del destinatario. El formulario muestra el resultado y el historial registra el destinatario, la fecha y el número de entregas correctas o fallidas. El administrador también puede enviarse mensajes a sí mismo.

Los mensajes personalizados no sustituyen ni modifican los avisos automáticos.

## Arquitectura y seguridad

- La web publicada usa Supabase y GitHub Pages; las suscripciones push ya existentes se guardan en `public.push_subscriptions`.
- El envío se realiza desde la Edge Function `manage-community-notifications` con Web Push y las claves VAPID guardadas en los secretos del proyecto.
- Las llamadas automáticas se autentican mediante un secreto aleatorio generado y guardado en una tabla con RLS, no mediante una clave privada publicada en GitHub.
- La tabla `public.notification_history` permite consultar el historial solo al administrador.
- El botón «Necesito ayuda» conserva su función de notificar al grupo mediante la función `send-help-push`.

El sistema está montado sobre el proyecto Supabase existente en su plan gratuito y no requiere una función contratada ni un proveedor adicional. Deben respetarse siempre los límites de uso del plan gratuito.
