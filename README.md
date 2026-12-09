# Espera en Dios

> «Velad y orad para no caer en la tentación» — Mateo 26, 41

Proyecto web católico privado para un grupo inicial de diez miembros. Su propósito es ofrecer oración, formación, acompañamiento y herramientas para crecer en la fe, sin juicios ni comparaciones.

## Estado actual

**Fase 1 — prototipo visual ampliado; backend y publicación privada todavía pendientes.**

- `index.html` contiene una demostración navegable de Inicio, Necesito ayuda, Formación, Oración (incluye Padrenuestro, Avemaría, Credo, Salve y acto de contrición), Mi progreso, Comunidad, Biblia, Santo Rosario, Reto de 30 días, Historias de esperanza, Comunicados, Música y Apariencia y datos.
- La navegación se adapta a móvil con barra inferior y menú Más; al cambiar de sección actualiza el estado accesible de navegación y devuelve el foco al contenido principal.
- La sección «Necesito ayuda» incorpora una pausa guiada de respiración de 60 segundos, con fases visuales, cuenta atrás, progreso y controles para comenzar, pausar y reiniciar. Se detiene al salir de la sección y no envía ni guarda datos.
- La oración guiada abre un diálogo accesible: foco inicial en Cerrar, navegación por teclado contenida en la ventana, cierre con Escape y retorno del foco al control que la abrió.
- La reflexión nocturna, los registros diarios (minutos de oración, lectura bíblica, actividad espiritual, objetivos, estado de ánimo y propósito para mañana), el calendario y el objetivo personal se guardan solo en el dispositivo; no se sincronizan ni se comparten.
- El reto de 30 días tiene 30 actividades diferenciadas y registra el avance solo en el navegador.
- Se puede elegir tema claro, oscuro o automático y exportar o borrar los datos locales de la demostración.
- Se ha añadido una primera estructura PWA (`manifest.webmanifest`, `sw.js` e `icons/icon.svg`) para instalación y caché básica del prototipo cuando se sirva mediante HTTPS. El service worker limita la caché a recursos estáticos conocidos y no intercepta rutas API; sigue sin equivaler a sincronización ni a una aplicación privada.
- Los datos de progreso y preferencias se guardan únicamente en el almacenamiento local del navegador.
- La sección Comunidad contiene ejemplos ficticios. No hay cuentas, servidor, moderación ni publicaciones compartidas.
- No existe todavía autenticación, invitaciones funcionales, sincronización entre dispositivos, notificaciones, panel de administración ni protección real de acceso.
- Este repositorio contiene código de desarrollo y documentación; no debe confundirse con una web privada ya publicada.

## Requisitos que guían el desarrollo

1. **Coste total de 0 €.** No contratar dominios, hosting, bases de datos, servicios, licencias ni planes de pago. No introducir tarjetas ni habilitar ampliaciones automáticas de pago.
2. Comunidad inicialmente limitada a diez miembros mediante invitaciones individuales de un solo uso. Sin registro público ni correo obligatorio.
3. Diseñar privacidad y seguridad desde el principio. El grupo incluye menores y adultos.
4. No incluir mensajería privada ni chat grupal en la primera versión.
5. Diarios, estado de ánimo y reflexiones íntimas privados. No recopilar datos sexuales identificables.
6. Las publicaciones comunitarias requieren aprobación del administrador.
7. El progreso compartido nunca debe convertirse en una clasificación. Un día sin registro no significa fracaso.
8. No publicar pinturas protegidas sin permiso. Usar recursos con licencia adecuada o ilustraciones originales.
9. La interfaz inicial será en castellano y adaptable a móvil, tablet y ordenador.

## Documentación del proyecto

- [Decisiones técnicas](docs/DECISIONES_TECNICAS.md)
- [Alternativas de infraestructura gratuita](docs/ALTERNATIVAS_INFRAESTRUCTURA_GRATUITA.md)
- [Modelo de datos y permisos](docs/MODELO_DATOS_Y_PERMISOS.md)
- [Diseño de autenticación, invitaciones y recuperación sin correo](docs/AUTENTICACION_E_INVITACIONES.md)
- [Pruebas de aceptación de seguridad y privacidad](docs/PRUEBAS_ACEPTACION_SEGURIDAD.md)

## Hoja de ruta

- [x] Incorporar el prototipo inicial y una estructura PWA con caché estática básica.
- [x] Añadir navegación móvil y una primera experiencia privada para terminar el día con Dios.
- [x] Documentar el modelo lógico de datos y la matriz de permisos.
- [x] Diseñar el flujo de autenticación sin correo, invitaciones de un solo uso y recuperación administrada.
- [x] Crear una lista de pruebas de aceptación para seguridad, privacidad y coste.
- [x] Ampliar el prototipo con las secciones de Biblia, Rosario, reto, historias, comunicados y música.
- [x] Añadir ajustes de apariencia, exportación y borrado de datos locales.
- [x] Añadir registro diario privado y 30 actividades diferenciadas para el reto.
- [x] Incorporar oraciones tradicionales católicas en la interfaz de oración.
- [ ] Revisar y consolidar el prototipo visual con la identidad artística acordada.
- [ ] Elegir una arquitectura realmente gratuita, sin tarjeta y sin facturación automática.
- [ ] Validar el alta del proveedor y sus límites antes de activar cualquier servicio.
- [ ] Implementar perfiles, roles y control de invitaciones.
- [ ] Implementar almacenamiento y sincronización con reglas de acceso verificables.
- [ ] Añadir contenido diario, Biblia, oración, Rosario, formación y reto de 30 días.
- [ ] Añadir comunidad con aprobación previa, denuncias y controles adecuados para menores.
- [ ] Añadir progreso compartido limitado y datos personales privados.
- [ ] Crear panel de administración, copias de seguridad y registro de cambios.
- [ ] Ejecutar las pruebas de seguridad, privacidad y accesibilidad antes de invitar al grupo.
- [ ] Publicar solo cuando exista una solución de acceso privado real. No activar GitHub Pages como sitio público para datos o funciones privadas.

## Desarrollo

Por ahora basta con abrir `index.html` en un navegador. No se necesita instalar dependencias.

Toda funcionalidad marcada como futura debe seguir identificándose como no implementada hasta que esté construida y probada.
