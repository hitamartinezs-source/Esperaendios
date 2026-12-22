# Espera en Dios

> «Velad y orad para no caer en la tentación» — Mateo 26, 41

Aplicación web privada para el grupo de Espera en Dios. Está pensada para acompañar la vida espiritual diaria, ayudarnos a perseverar y permitir que los hermanos se apoyen entre sí.

## Qué ofrece la web

- Calendario personal y compartido para registrar los días.
- Solicitudes de ayuda y acompañamiento entre hermanos.
- Lectura espiritual diaria y dos santos cada día. Cada santo se presenta en un único párrafo de un máximo aproximado de quince líneas, integrando identidad, biografía, camino de santidad, virtudes, escritos, legado, aplicación a la vida, oración y fuentes. Se conservan las nueve secciones completas en la base de datos, pero no se muestran como apartados separados.
- Biblia y citas bíblicas.
- Intenciones comunitarias.
- Reflexiones vinculadas al calendario.
- Mural de publicaciones con revisión del administrador.
- Notificaciones push en el móvil.
- Instalación como PWA desde un navegador compatible.

## Notificaciones push

Los avisos automáticos llegan con el mismo contenido a todos los dispositivos que hayan activado las notificaciones:

- **Lunes a viernes:** 15:20, 17:30 y 20:30, hora peninsular de invierno.
- **Sábados y domingos:** 09:30, 11:30, 16:30 y 19:30, hora peninsular de invierno.

La programación se ejecuta en UTC; en horario de verano peninsular los avisos aparecen una hora más tarde en el reloj local. Los horarios de Cron pueden sufrir pequeños retrasos.

Cada hermano debe pulsar **Activar / comprobar notificaciones** en el apartado de acompañamiento y aceptar el permiso del navegador en cada móvil o navegador que quiera utilizar.

El administrador dispone de un apartado para enviar mensajes personalizados a toda la comunidad o a un miembro concreto. También puede consultar el historial y el resultado de los envíos.

Consulta [la guía de notificaciones push](docs/NOTIFICACIONES_PUSH.md) para conocer su funcionamiento y sus condiciones.

## Web publicada

**https://hitamartinezs-source.github.io/Esperaendios/**

La aplicación está publicada desde la rama `gh-pages`. El repositorio es público, pero el acceso a la comunidad se controla mediante autenticación y aprobación de miembros. Compartir la URL no concede acceso a los datos del grupo.

## Infraestructura y coste

La versión publicada utiliza:

- **GitHub Pages** para servir la web.
- **Supabase** para autenticación, base de datos, funciones y notificaciones push.
- **Supabase Cron y pg_net** para programar los avisos automáticos.
- **Web Push** para enviar notificaciones a los navegadores suscritos.

El proyecto Supabase existente está en el plan gratuito. El objetivo sigue siendo **0 €**: no activar facturación, no contratar servicios adicionales ni añadir datos de facturación. Si se alcanza un límite gratuito, debe pausarse o reducirse el uso, nunca ampliarse mediante un plan de pago sin una decisión expresa.

Las claves privadas y los secretos de envío permanecen en el entorno seguro del proyecto Supabase. No se deben incluir en los archivos públicos del repositorio ni compartir por chat.

## Privacidad y permisos

- Los miembros aprobados pueden acceder a los contenidos comunitarios según las políticas RLS de Supabase.
- El administrador puede aprobar accesos y moderar las publicaciones del mural.
- Cada miembro gestiona su propia suscripción push desde el dispositivo.
- El historial de notificaciones y el envío personalizado están reservados al administrador.
- Los días sin registrar no se interpretan como días sin caída.

## Archivos principales

- `index.html`: interfaz principal y paneles de administración.
- `supabase-app.js`: autenticación, sincronización, contenidos y funciones de la interfaz.
- `supabase-config.js`: URL y clave publicable de Supabase; no contiene credenciales privadas.
- `mascota-reto.js`: cálculo de rachas, etapas e hitos del reto de los 100 días.
- `mascota-virtual.js` y `mascota-virtual.css`: prototipo interactivo de Esperín, escena por capas y controles.
- `mascota-mundo.js`: pequeño mundo explorable de Esperín y decoración personal local.
- `sw.js`: service worker, caché PWA y recepción de notificaciones push.
- `docs/NOTIFICACIONES_PUSH.md`: funcionamiento y horarios de las notificaciones.
- `docs/AUTENTICACION_E_INVITACIONES.md`: acceso y gestión de miembros.
- `docs/MODELO_DATOS_Y_PERMISOS.md`: modelo de datos y permisos.
- `docs/ARQUITECTURA_MASCOTAS_INTERACTIVAS.md`: diseño técnico del nuevo sistema de mascotas virtuales interactivas.


La interfaz familiar por generaciones se implementa en `mascota-familia.js` y `mascota-familia.css`.
