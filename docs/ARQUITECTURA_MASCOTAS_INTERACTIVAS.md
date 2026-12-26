# Arquitectura técnica: mascotas virtuales interactivas

**Proyecto:** Espera en Dios  
**Estado:** propuesta técnica aprobada como dirección de trabajo; todavía no desplegada  
**Primer personaje piloto:** Esperín (luciérnaga)  
**Objetivo económico:** 0 € de coste adicional

---

## Estado de implementación del primer prototipo

Se ha integrado en la rama `gh-pages` un primer piloto de Esperín:

- escena SVG compuesta por piezas y grupos independientes;
- flotación, aleteo, movimiento de antenas/cabeza, parpadeo y brillo;
- escala visual por etapa histórica, con huevo representado separadamente;
- interacción por toque/teclado sobre Esperín y sobre una luz del jardín;
- acciones de acariciar, jugar, descansar y saludar;
- dos accesorios de prueba equipables (aureola y pañuelo) y control de iluminación del jardín;
- jardín explorable con desplazamiento al tocar un punto, tres lugares que visitar y decoración colocable/retirable (flor lunar, seta brillante y farolito);
- habitación personal guardada en almacenamiento local por miembro y dispositivo; todavía no sincronizada con Supabase.
- respeta `prefers-reduced-motion` y pausa la animación cuando el panel de mascota no está activo;
- se aísla el estado temporal de personalización por miembro en el dispositivo.

Archivos integrados: `mascota-virtual.js`, `mascota-virtual.css`, `mascota-mundo.js`, el punto de montaje en `index.html` y caché PWA `v110` o posterior.

**Pendiente de validación:** todavía no se ha hecho una prueba visual real en Android Chrome ni en otros navegadores. La aureola y las luces son temporales y no se guardan en la cuenta. El resto de mascotas siguen usando sus ilustraciones actuales. El prototipo no modifica el calendario ni concede tokens.

---

## 1. Objetivo

Transformar el módulo actual de mascotas —que calcula la evolución y muestra una ilustración JPG— en una experiencia de compañero virtual:

- personaje animado y formado por piezas independientes;
- reacciones al tacto y a acciones del usuario;
- accesorios que se compran con tokens internos y se ven realmente equipados;
- pequeño mundo propio que se puede decorar;
- progreso sincronizado con las ocho etapas ya existentes;
- vista de los compañeros de los demás miembros en modo lectura.

La mascota debe acompañar el camino espiritual, no competir con él. No habrá micropagos, anuncios, suscripciones, hambre, castigos por no entrar ni pérdida de objetos por una caída.

## 2. Qué se conserva del sistema actual

No se sustituye el calendario ni se reescribe el reto de los 100 días.

Se mantienen como fuente de verdad:

- los registros de `calendar_entries` en Supabase;
- el cálculo de rachas actuales e históricas;
- los hitos, nacimientos y árbol familiar;
- las ocho etapas: huevo, recién nacido, bebé, niño, adolescente, joven, adulto y vejez;
- las elecciones de mascota guardadas en `companion_choices`;
- las reglas de caída: reinicia el crecimiento actual, pero no elimina los hitos ni las recompensas obtenidas.

El código actual de `mascota-reto.js` seguirá calculando la edad y la etapa. El nuevo motor recibirá esos datos y decidirá qué personaje, animación y apariencia mostrar. Así se separa la lógica espiritual del sistema visual.

Las 80 ilustraciones JPG que ya existen se conservan como referencia y respaldo visual. No son, por sí solas, piezas articulables: cada JPG es una imagen compuesta. Para vestir y animar al personaje necesitaremos nuevos recursos separados por capas y con transparencia.

## 3. Decisión tecnológica

### Primera versión: escena SVG por capas + JavaScript + Web Animations API

La escena se construirá con un SVG principal de coordenadas estables (`viewBox`). Dentro habrá grupos anidados para el fondo, el suelo, el personaje, los accesorios y los objetos decorativos.

El cuerpo no será una imagen plana. Estará compuesto por piezas independientes —por ejemplo, cabeza, tronco, alas, antenas y extremidades— unidas mediante grupos con puntos de pivote. Cada grupo podrá rotar, desplazarse, escalar o cambiar de opacidad sin mover el resto del escenario.

Las piezas artísticas podrán ser SVG o imágenes WebP/PNG transparentes. Los elementos vectoriales se usarán donde convenga; las piezas pintadas se podrán producir con más detalle sin perder la capacidad de articulación.

El motor JavaScript controlará:
- carga y composición de las piezas;
- selección de etapa;
- estado actual de la mascota;
- reproducción y cancelación de animaciones;
- zonas táctiles y reacciones;
- equipamiento de accesorios;
- colocación de decoración.

La Web Animations API permite reproducir animaciones por fotogramas clave y controlarlas desde JavaScript. SVG permite agrupar y transformar elementos y recibir eventos de puntero. No necesitamos instalar un motor externo para el primer prototipo.

### Por qué no empezamos con otras opciones

- **Rive:** es una herramienta válida para animación e interactividad, pero su plan gratuito indica que los archivos exportados para distribución muestran una pantalla de marca. No la elegimos como base porque queremos una experiencia limpia y sin coste.
- **PixiJS:** es una alternativa abierta y potente, con escena gráfica, carga de recursos, animaciones y eventos. La reservamos como posible evolución si la escena llega a necesitar muchos sprites, partículas o efectos que hagan insuficiente el SVG.
- **Three.js / 3D real:** no será la primera fase. Introducir modelos 3D, rigging, texturas y optimización móvil multiplicaría el trabajo artístico y técnico antes de validar la experiencia básica.

No se añade ninguna dependencia externa en esta primera fase. El motor será local, versionado en el repositorio y compatible con la PWA.

## 4. Cómo se construirá un personaje

Cada mascota tendrá un manifiesto que describirá sus recursos, su esqueleto, sus puntos de unión y sus animaciones.

Ejemplo orientativo de organización:

```text
assets/
  companions/
    esperin/
      manifest.json
      rig.json
      stages/
        huevo/
        nacimiento/
        bebe/
        nino/
        adolescente/
        joven/
        adulto/
        vejez/
      accessories/
        head/
        neck/
        back/
        body/
        hand/
      expressions/
      effects/
  worlds/
    luciernaga/
      background.webp
      middle.webp
      foreground.webp
      decor/
`

### Rig y articulaciones

El `rig.json` definirá:
- jerarquía de partes;
- origen y pivote de cada parte;
- posición y escala en el escenario;
- orden de dibujo;
- puntos de unión para accesorios;
- qué piezas existen en cada etapa.

El manifiesto describirá las rutas de recursos y las animaciones disponibles. Los datos serán declarativos para poder añadir especies sin reescribir el motor.

### Primer rig: Esperín

Esperín será la mascota piloto porque es la elegida del usuario principal y permite comprobar bien las animaciones de vuelo y luz.

Piezas previstas:
- cabeza y ojos con parpadeo;
- antenas articuladas;
- tórax y abdomen;
- brillo del abdomen con intensidad variable;
- alas independientes;
- seis patas articuladas;
- boca y expresiones.

Animaciones iniciales:
- `idle`: flotar suavemente, mover antenas y emitir un brillo tenue;
- `blink`: parpadear;
- `look`: mirar hacia el punto tocado;
- `pet`: reaccionar a una caricia;
- `happy`: aletear y brillar con alegría;
- `play`: perseguir un pequeño objeto luminoso;
- `sleep`: cerrar los ojos y reducir el brillo;
- `celebrate`: festejar un hito o una nueva etapa.

El huevo será un objeto animado aparte: podrá temblar y balancearse antes de la animación de nacimiento. No se forzará el mismo esqueleto para todas las etapas.

## 5. Interacción real

La escena admitirá ratón, pantalla táctil y teclado.

- Tocar la cabeza o el cuerpo provocará una reacción contextual.
- Deslizar suavemente sobre el personaje permitirá acariciarlo.
- Un botón accesible permitirá jugar o iniciar una acción sin depender únicamente de gestos.
- Los objetos interactivos de la habitación responderán al toque.
- La mascota tendrá estados controlados: reposo, saludo, caricia, juego, sueño y celebración.

Las acciones serán gratuitas y no consumirán tokens. Las interacciones no darán tokens por repetición, para evitar que pulsar muchas veces se convierta en una forma artificial de conseguir moneda.

No habrá barras de hambre, sed, energía obligatoria ni penalizaciones por ausentarse. La mascota no se enfadará ni perderá objetos porque un hermano haya tenido un día difícil.

## 6. El pequeño mundo

El entorno tendrá varias capas visuales:

1. fondo lejano;
2. elementos intermedios;
3. suelo o superficie de apoyo;
4. personaje;
5. decoración en primer plano.

Se podrán añadir pequeños efectos de profundidad (parallax muy suave, luz, partículas limitadas y sombras) para dar sensación de espacio sin exigir una escena 3D real.

El primer entorno de Esperín será un pequeño claro nocturno o rincón luminoso. El diseño definitivo se decidirá cuando se prepare el prototipo visual.

En móvil, la escena ocupará una zona proporcionada y no obligará a recorrer una página interminable. Las estadísticas y controles estarán fuera de la escena, agrupados en paneles breves.

## 7. Accesorios y tienda

Los accesorios serán recursos gráficos independientes que se colocarán en puntos de unión del personaje.

Categorías iniciales:
- cabeza: sombreros, coronas, aureolas y diademas;
- cuello: pañuelos, lazos y colgantes;
- espalda: capas, alas decorativas y mochilas;
- cuerpo: armaduras suaves, chalecos y adornos;
- mano: pequeños objetos que pueda sostener;
- efectos: estelas, destellos y auras.

Cada objeto tendrá un identificador, nombre, categoría, rareza, precio en tokens, recurso visual y reglas de compatibilidad. La rareza determinará el acabado artístico y el nivel de elaboración, no una ventaja espiritual.

Para que un mismo objeto pueda vestirse en distintas etapas o especies, cada rig tendrá puntos de anclaje por etapa. Se podrá ajustar la escala y orientación de un accesorio sin crear una fotografía nueva del personaje entero.

La tienda mostrará una vista previa sobre la mascota concreta antes de confirmar la compra. Comprar incorporará el objeto al inventario; equipar lo mostrará en el personaje. Tenerlo en inventario no obliga a llevarlo puesto.

## 8. Tokens y seguridad

La economía tendrá dos clases de eventos:

- constancia: días, rachas e hitos confirmados por los registros del calendario;
- actividades: lecturas, oraciones, retos y objetivos completados mediante eventos válidos de la aplicación.

Todavía no se fijan importes ni precios. Se decidirán antes de activar recompensas reales.

### Propuesta de datos en Supabase

El esquema definitivo se revisará contra las tablas y políticas ya existentes antes de crear nada. Como diseño inicial:

- `companion_wallets`: saldo de tokens por miembro;
- `companion_transactions`: historial de ingresos y gastos, con referencia única al evento que los originó;
- `companion_inventory`: objetos propiedad de cada miembro;
- `companion_equipment`: objeto equipado por ranura;
- `companion_room_layout`: objetos colocados en el espacio personal.

El catálogo de objetos podrá mantenerse en archivos JSON versionados en el repositorio en la primera versión, evitando una tabla administrativa innecesaria.

### Regla de seguridad obligatoria

**Primera entrega funcional del cofre (v116):** los hitos ya alcanzados se calculan desde el récord histórico del calendario y se presentan en una apertura individual, uno por uno. Reclamar un regalo lo incorpora al inventario local; la aureola y el pañuelo pueden equiparse en Esperín desde ese inventario. El catálogo inicial incluye los hitos de los días 6, 15, 18, 21, 32, 35, 41 y 44. El estado se guarda en `localStorage` por perfil y dispositivo, por lo que todavía no se sincroniza entre dispositivos ni es una persistencia de servidor. Esta fase no altera rachas, calendario ni tokens.

El navegador nunca podrá escribir directamente el saldo, inventario o compras. Las operaciones se realizarán mediante funciones de base de datos con validación de usuario, saldo suficiente, propiedad del objeto y compatibilidad de ranura. Cada evento que dé tokens tendrá una clave única para impedir recompensas duplicadas.

RLS estará activado en todas las tablas expuestas. Cada miembro podrá leer y modificar solamente su propio inventario, equipamiento y habitación. La comunidad podrá consultar los datos visuales que se decida compartir, pero nunca editar mascotas ajenas.

No se desplegará ninguna función de economía sin revisar permisos, probar casos de doble clic, compras repetidas, saldo insuficiente e intentos de modificar peticiones desde el navegador.

## 9. Arquitectura de archivos prevista

Se mantendrá `mascota-reto.js` para cálculos de progreso. El nuevo módulo visual no duplicará ni alterará esas reglas.

```text
mascota-virtual.js          # controlador y estado de la mascota
mascota-virtual.css         # escena, capas y controles
mascota-reto.js             # progreso espiritual y etapas (existente)
mascota-economia.js         # interfaz de tokens, tienda e inventario
assets/companions/...       # piezas, rigs, animaciones y accesorios
assets/worlds/...           # fondos y decoración
docs/ARQUITECTURA_MASCOTAS_INTERACTIVAS.md
```

La integración se hará desde el panel actual del reto. El motor recibirá un objeto de entrada con:
- usuario actual;
- mascota elegida;
- etapa histórica;
- edad/racha actual si resulta necesaria para el contexto;
- accesorios equipados;
- distribución del mundo.

Devolverá eventos de interacción al controlador, pero no escribirá directamente en el calendario.

## 10. Plan de implementación por fases

### Fase 0 — Preparación, sin alterar la web
- cerrar el diseño funcional;
- fijar los contratos de manifiestos, rigs, animaciones y accesorios;
- comprobar límites reales de la PWA y de Supabase;
- mantener la versión fotográfica como respaldo.

### Fase 1 — Prototipo técnico de Esperín
- crear la escena SVG;
- montar piezas separadas de Esperín;
- probar flotación, parpadeo, alas y brillo;
- tocar y acariciar con respuesta visible;
- comprobar móvil, orientación y accesibilidad.

**Criterio para avanzar:** Esperín debe reaccionar de forma consistente en Android Chrome y no debe bloquear el resto de la aplicación.

### Fase 2 — Habitación y accesorios
- añadir el primer pequeño mundo;
- implementar puntos de anclaje;
- crear una selección pequeña de accesorios de prueba;
- equipar y retirar objetos;
- validar que el personaje conserva proporciones en distintas etapas.

### Fase 3 — Persistencia personal
- revisar el esquema real de Supabase;
- crear las tablas y funciones mínimas necesarias;
- guardar inventario, equipamiento y habitación;
- probar RLS y operaciones duplicadas;
- sincronizar entre sesiones según el modelo de acceso actual, sin reintroducir correo y contraseña.

### Fase 4 — Economía
- aprobar reglas e importes de tokens;
- activar ingresos por constancia y actividades;
- validar el libro de movimientos;
- abrir la tienda y las compras internas.

### Fase 5 — Comunidad y expansión
- mostrar las mascotas de los demás miembros en modo lectura;
- ampliar el entorno y el catálogo;
- adaptar el motor a las demás especies;
- producir las ocho etapas por mascota y sus accesorios compatibles.

## 11. Alcance artístico real

Hay 11 mascotas elegidas y ocho etapas: el alcance completo implica preparar hasta 88 diseños base de personaje, además de piezas de animación, accesorios y entornos. No es realista fingir que una sola ilustración plana se convertirá automáticamente en 88 personajes articulados.

Por eso se hará una prueba vertical completa con Esperín antes de producir todo el catálogo. Cuando el rig y el proceso artístico estén validados, se podrán reutilizar herramientas y estructuras para las demás mascotas, pero cada especie conservará su anatomía y personalidad.

Las imágenes actuales no se borrarán. Se mantendrán de respaldo hasta que el personaje interactivo de cada miembro esté terminado y comprobado.

## 12. Rendimiento, accesibilidad y PWA

- Todos los recursos estarán en el propio repositorio; no habrá CDN obligatorio ni llamadas a servicios de pago.
- Los recursos nuevos se añadirán a la caché del service worker con una versión nueva.
- La escena reducirá o pausará animaciones cuando la pestaña esté oculta.
- Se respetará `prefers-reduced-motion`; habrá una alternativa con movimiento reducido.
- Se limitarán partículas y efectos para móviles modestos.
- La escena tendrá botones y nombres accesibles; la interacción no dependerá solo del color o de gestos.
- Se comprobará la carga con conexión lenta y el comportamiento sin conexión.
- Si no se puede sincronizar un cambio, se informará al usuario y no se fingirá que quedó guardado.

## 13. Condiciones de aceptación

La remodelación no se considerará terminada hasta cumplir todo esto:

1. El personaje tiene varias partes y animaciones independientes; no es una foto con filtros.
2. Reacciona a al menos tres interacciones táctiles diferentes.
3. Se puede equipar y retirar al menos un accesorio, viéndolo colocado correctamente.
4. La etapa mostrada coincide con la etapa histórica calculada por el reto.
5. El pequeño mundo tiene al menos un objeto decorativo interactivo.
6. Los cambios personales se guardan y se recuperan desde Supabase.
7. Un miembro no puede modificar la mascota de otro.
8. Una caída no elimina tokens, objetos comprados ni logros anteriores.
9. El calendario, el árbol familiar y los demás módulos siguen funcionando.
10. No se contrata ningún servicio ni se activa facturación: coste adicional 0 €.

---

## Referencias técnicas

- [SVG: atributo transform (MDN)](https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Attribute/transform)
- [SVG y JavaScript: eventos y coordenadas (MDN)](https://developer.mozilla.org/en-US/docs/Web/SVG/Guides/Scripting)
- [Web Animations API (MDN)](https://developer.mozilla.org/en-US/docs/Web/API/Web_Animations_API)
- [Movimiento reducido (MDN)](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/%40media/prefers-reduced-motion)
- [PixiJS: arquitectura, como posible evolución](https://pixijs.com/8.x/guides/basics/architecture-overview/)
- [Rive: condiciones del plan gratuito](https://rive.app/pricing)


## 14. Estado de la primera implementación (22 de diciembre de 2026)

Se ha integrado un primer prototipo técnico en la rama `gh-pages`:

- `mascota-virtual.js`: motor de escena SVG, estados de interacción y controles;
- `mascota-virtual.css`: composición visual, animaciones y adaptación móvil;
- `index.html`: punto de montaje y carga de estilos/motor;
- `mascota-reto.js`: entrega al motor el identificador de mascota y la etapa histórica;
- `sw.js`: caché PWA `espera-en-dios-static-v107`.

### Funciones disponibles en el prototipo

- Esperín aparece en un jardín nocturno compuesto por varias capas SVG.
- Cuerpo, alas, cabeza, ojos, antenas y abdomen luminoso son grupos separados.
- Las alas, la cabeza, los destellos y la luz del abdomen tienen movimiento.
- Se puede tocar directamente a Esperín o usar los botones para acariciar, jugar, descansar y saludar.
- Se puede probar una aureola y encender/apagar las luces del jardín.
- Las interacciones respetan la preferencia del dispositivo por reducir el movimiento.
- El motor solo se activa cuando el identificador guardado es `esperin`; las demás especies siguen mostrando su imagen individual.

### Límites explícitos de esta versión

- El arte es un primer dibujo vectorial funcional para probar composición e interacción; **todavía no es el acabado cinematográfico final**.
- La aureola y las luces son una demostración local. No hay todavía tienda, tokens, inventario ni guardado de accesorios en Supabase.
- Las acciones de interacción son gratuitas, no consumen recursos y no generan recompensas.
- No se ha modificado el calendario, el árbol familiar ni la base de datos.
- Se ha comprobado la sintaxis de JavaScript y la conexión de archivos/caché desde GitHub. **Todavía falta probar el comportamiento visual y táctil en un navegador real, especialmente Android Chrome y los distintos tamaños de pantalla.**

El siguiente paso será validar la experiencia en el móvil y ajustar tamaño, posición, respuesta táctil y calidad visual antes de construir el rig artístico definitivo y replicar el motor en otras especies.


## 15. Arquitectura familiar: jardín compartido y espacios personales

**Decisión funcional aprobada:** la familia tendrá un jardín común y un espacio personal para cada personaje. El jardín será dinámico: el usuario elegirá qué familiares están presentes en cada momento. No se mostrarán obligatoriamente todos los descendientes a la vez.

### 15.0. Espacios personales temáticos por especie

**Decisión aprobada:** cada mascota tendrá un espacio personal propio, inspirado en su especie y personalidad. No se utilizará un único jardín nocturno clonado para todos.

- Cada espacio tendrá identidad visual, ambiente, paleta, elementos naturales y objetos interactivos coherentes con la especie.
- Las mascotas conservarán el mismo nivel de calidad artística y de interacción, aunque cada escenario tendrá composición y elementos distintivos.
- Los espacios serán independientes: decorar la habitación de un personaje no modificará la de otro.
- Los accesorios del personaje y la decoración del espacio serán categorías distintas; los accesorios se anclarán al cuerpo y los objetos al escenario.
- Los escenarios se adaptarán a las ocho etapas de crecimiento sin perder la identidad de la especie.
- El jardín familiar compartido seguirá siendo una tercera experiencia distinta; no sustituirá los espacios personales.
- La implementación será progresiva, empezando por un prototipo completo para una especie y reutilizando infraestructura, no copiando una escena genérica.

**Primer prototipo funcional iniciado:** el hábitat de David (ornitorrinco) se incorpora como segundo mundo personal, con ribera australiana, personaje SVG interactivo, huevo para la etapa inicial, animación suave, acciones de acariciar/jugar/explorar/descansar y decoración de juncos, nenúfares y piedras. La decoración se guarda localmente por perfil y especie. Es un prototipo artístico/técnico inicial; requiere prueba visual en navegador y posterior mejora del rig para las ocho etapas.

**Dirección artística inicial (propuesta técnica, pendiente de validación visual):** ornitorrinco — ribera australiana; Guardián del Camino — claro de peregrinación; Lucero — observatorio celeste; Mensajero de Dios — jardín luminoso; Dragón — valle volcánico fantástico; Potro — pradera y establo abierto; León — sabana dorada; Oveja — colinas pastoriles; Semillita — huerto encantado; Osito — bosque acogedor; Esperín — jardín nocturno de luciérnagas.

### 15.1. Tres vistas conectadas

1. **Jardín familiar compartido:** escenario común de encuentro. Muestra únicamente los personajes seleccionados para la sesión del jardín. Desde cada personaje se podrá abrir su ficha o entrar en su espacio personal.
2. **Espacio personal:** habitación, rincón o pequeño mundo propio de cada personaje. Su decoración, objetos y configuración serán independientes de los demás familiares.
3. **Árbol familiar:** vista genealógica completa, sin límite visual impuesto por el tamaño del jardín. Permitirá recorrer generaciones, abrir fichas y seleccionar familiares para el jardín.

Estas vistas comparten los mismos identificadores de personaje y datos familiares; no crean copias independientes de una mascota.

### 15.2. Selección dinámica de presencia

- El jardín tendrá una selección explícita de quién está presente.
- Se podrá añadir o retirar personajes sin borrar su ficha, parentesco, edad, etapa, objetos ni espacio personal.
- La presencia en el jardín es una preferencia de visualización, no un acontecimiento de la historia familiar.
- La aplicación limitará el número de personajes renderizados simultáneamente para mantener fluidez en móviles. El límite concreto se fijará tras pruebas de rendimiento; no se fija todavía un número definitivo.
- La selección podrá organizarse por familiares, generaciones o búsqueda, pero no se impondrá una vista por generaciones como única forma de navegación.
- La ausencia de un personaje en el jardín no significa que haya desaparecido ni que deje de progresar según las reglas del reto.

### 15.3. Identidad y datos familiares

Cada personaje tendrá un identificador permanente independiente del nombre visible o de su posición en el árbol. El modelo lógico deberá contemplar, como mínimo:

- propietario de la familia;
- identificador del personaje y personaje progenitor;
- identificador de pareja, cuando exista;
- especie/compañero y perfil artístico;
- generación y orden de nacimiento dentro de su familia;
- hito o evento que originó su nacimiento;
- edad histórica, edad de la racha actual y etapa calculada;
- configuración del espacio personal;
- estado de presencia en el jardín, separado de los datos genealógicos.

La pareja no cuenta como hijo. Los siete nacimientos de la primera familia de Esperín siguen los hitos ya definidos en mascota-reto.js (días 50, 57, 64, 71, 78, 85 y 92). Los descendientes podrán tener sus propias familias de acuerdo con las reglas de parentesco y progreso existentes. Los eventos de nacimiento deberán ser idempotentes: recalcular el calendario nunca podrá duplicar personajes.

### 15.4. Separación de responsabilidades

- mascota-reto.js: fuente de cálculo de rachas, edades y etapas; no se sustituye por la interfaz familiar.
- mascota-familia.js (módulo futuro): construcción/consulta del árbol, relaciones, eventos de nacimiento y selección de familiares.
- mascota-mundo.js (evolución futura): escenario compartido, presencia seleccionada, movimiento y renderizado de los personajes presentes.
- mascota-habitacion.js (módulo futuro): espacio personal y decoración asociada a un identificador de personaje.
- mascota-virtual.js: motor visual y animaciones de cada especie/etapa, reutilizable desde el jardín y las fichas.

La selección de presencia no se almacenará mezclada con el parentesco ni con el progreso espiritual. El diseño de persistencia deberá permitir guardar la selección del jardín por usuario/dispositivo y, cuando se implemente sincronización, definir expresamente qué preferencias son personales y cuáles se comparten.

### 15.5. Persistencia, permisos y coste

Antes de crear tablas se inspeccionará el esquema Supabase real. La persistencia futura deberá distinguir datos familiares, espacios personales y preferencias de presencia. RLS y las operaciones validadas garantizarán que cada miembro solo pueda modificar su propia familia y sus espacios. La consulta comunitaria, si se habilita, será de solo lectura y respetará la visibilidad aprobada.

No se crearán servicios externos de pago, ni se introducirán cuotas, anuncios o micropagos. El diseño seguirá condicionado a un coste total de 0 €.

### 15.6. Criterios de aceptación de la arquitectura familiar

1. Un personaje conserva su identidad al entrar/salir del jardín.
2. Se puede seleccionar un conjunto de familiares para mostrar y cambiarlo después.
3. El jardín no intenta renderizar todos los descendientes cuando la familia crece.
4. Cada familiar abre su ficha y su espacio personal correctos.
5. El árbol genealógico conserva todas las generaciones aunque no estén presentes en el jardín.
6. Cambiar la presencia no altera nacimientos, edades, etapas ni recompensas.
7. Los eventos de nacimiento no crean duplicados al recalcular el calendario.
8. Las caídas siguen las reglas ya aprobadas y no borran miembros ni hitos familiares.
9. Los permisos impiden modificar familias o espacios de otros usuarios.
10. La experiencia mantiene el objetivo de coste total 0 €.

**Estado actualizado:** la primera capa de interfaz familiar está implementada en `gh-pages`. La decisión de espacios personales temáticos por especie está aprobada y documentada; su implementación visual está pendiente. 
- `mascota-familia.js` construye la pantalla del árbol por generaciones, fichas desplegables y selector de presencia;
- `mascota-familia.css` proporciona la presentación adaptable a móvil y tema oscuro;
- `mascota-reto.js` entrega los descendientes calculados desde el calendario y genera identificadores deterministas por rama y generación;
- `index.html` integra la vista en la sección de mascotas;
- `sw.js` incluye los nuevos recursos en la caché estática v114.

La presencia se guarda en `localStorage` por usuario y dispositivo. De momento solo se administra la selección: **la escena visual no representa todavía varios personajes simultáneamente**, los descendientes aún no tienen espacios personales interactivos y no existe sincronización familiar con Supabase. El botón de espacio personal abre el espacio actual del personaje original; el de los descendientes queda marcado como pendiente. No se ha modificado la base de datos ni el cálculo del calendario.

La siguiente fase será conectar esta selección con el renderizado multi-personaje del jardín y dotar a cada descendiente de identidad visual y espacio propio, tras validar el modelo y los permisos.
