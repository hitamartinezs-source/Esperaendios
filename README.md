# Espera en Dios

> «Velad y orad para no caer en la tentación» — Mateo 26, 41

Proyecto web católico para acompañarse en la fe, con una primera versión deliberadamente reducida a dos herramientas: calendario personal y ayuda inmediata.

## Estado actual

**Primera versión básica en construcción.** El prototipo actual contiene:

- **Calendario personal:** vista mensual, navegación entre meses, marcas que se pueden deshacer, botón para marcar o desmarcar hoy y recuento del mes y del total. Las fechas futuras no se pueden marcar.
- **Ayuda inmediata:** pasos concretos para cambiar de contexto, apartarse del estímulo, hacer algo saludable y buscar compañía de confianza. Incluye una orientación compasiva para después de una caída, sin pedir detalles íntimos.
- **Respiración guiada:** ejercicio de 60 segundos con controles para comenzar, pausar y reiniciar.
- **Acompañamiento espiritual:** oración breve y cita bíblica.
- Diseño adaptable a móvil y ordenador, controles accesibles y tema del sistema.

### Limitaciones que se muestran en la propia web

- Las marcas se guardan únicamente en el almacenamiento local del navegador.
- No hay todavía cuentas, invitaciones, sincronización entre dispositivos ni calendario compartido entre los diez miembros.
- El botón de apoyo grupal anónimo todavía no está conectado; la web lo indica expresamente y no simula notificaciones.
- No se ha desplegado como web privada. No publicar datos personales ni utilizar esta versión como sistema de registro compartido.

## Prioridades inmediatas

1. Confirmar una infraestructura gratuita de verdad, sin tarjeta, sin facturación automática y sin posibilidad de cargos.
2. Implementar acceso privado por invitación individual, sin correo obligatorio.
3. Implementar almacenamiento compartido y autorización por miembro; cada usuario solo podrá modificar sus propias marcas.
4. Implementar el aviso de apoyo anónimo y temporal, sin conservar un historial identificable.
5. Probar seguridad, privacidad y funcionamiento en móvil antes de invitar a nadie.

## Condiciones no negociables

- **Coste total: 0 €.** No contratar dominios, hosting, bases de datos, servicios, licencias ni planes de pago. No introducir tarjetas ni activar facturación.
- Comunidad inicial de diez miembros, incluidos menores y adultos.
- No recopilar detalles íntimos ni explicaciones sobre las caídas.
- No crear clasificaciones ni comparaciones entre miembros.
- Un día sin marca no debe interpretarse automáticamente como un día sin caída.
- No habilitar el acceso público a los datos del grupo.

## Pruebas

- [Lista de comprobación de la primera versión](docs/PRUEBAS_MVP.md)
- [Preparación de Firebase para el MVP](docs/CONFIGURACION_FIREBASE_MVP.md)
- `firestore.rules`: borrador restrictivo, pendiente de pruebas en emulador (no desplegar todavía).
- `firebase.json`: configuración inicial de Hosting y Firestore.

## Estructura

- `index.html`: interfaz de la primera versión.
- `manifest.webmanifest`, `sw.js`, `icons/icon.svg`: soporte PWA básico.
- `docs/`: decisiones técnicas, modelo de permisos y especificaciones de seguridad de las fases posteriores.

Para probar el prototipo local, abre `index.html` en un navegador. Las marcas permanecen en ese navegador y no se envían a ningún servidor.
