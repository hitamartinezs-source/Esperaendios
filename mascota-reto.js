/* El reto de los 100 días: hitos, espiritualidad y árbol familiar.
   La fuente de verdad de las rachas sigue siendo el calendario de Supabase. */
(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const ROOT_EGGS = [
    { day: 50, name: "Primer hijo" },
    { day: 57, name: "Segundo hijo" },
    { day: 64, name: "Tercer hijo" },
    { day: 71, name: "Cuarto hijo" },
    { day: 78, name: "Quinto hijo" },
    { day: 85, name: "Sexto hijo" },
    { day: 92, name: "Séptimo hijo" }
  ];

  const MILESTONES = [
    { day: 0, title: "Comienza el camino: el huevo inicial", chapter: 1, type: "Vida", verse: "Dios creó al ser humano a su imagen.", ref: "Génesis 1, 27", lesson: "La vida es un don recibido, no un premio que tengamos que ganarnos. El reto comienza recordando que Dios nos ama antes de cualquier logro y que nuestra dignidad no depende de la racha.", prayer: "Padre, gracias por el don de la vida. Enséñame a vivir cada día como un regalo tuyo y a buscarte por encima de cualquier recompensa. Amén." },
    { day: 3, title: "Se rompe el huevo y nace la mascota", chapter: 1, type: "Nacimiento", verse: "Te he llamado por tu nombre: tú eres mío.", ref: "Isaías 43, 1", lesson: "Dios conoce a cada persona por su nombre y sale a su encuentro. Nacer es comenzar un camino acompañado: incluso cuando nos sintamos solos, podemos volvernos hacia Él.", prayer: "Señor, gracias porque me conoces y me llamas por mi nombre. Ayúdame a reconocer tu presencia y a caminar contigo. Amén." },
    { day: 6, title: "Etapa de bebé y chupete", chapter: 1, type: "Confianza", verse: "Si no os convertís y os hacéis como niños…", ref: "Mateo 18, 3", lesson: "Jesús nos invita a recuperar la confianza, la sencillez y la capacidad de recibir. La humildad no es despreciarnos, sino reconocer que necesitamos a Dios y dejarnos cuidar por Él.", prayer: "Jesús, dame un corazón sencillo. Líbrame del orgullo y enséñame a confiar en el Padre como un hijo que se sabe amado. Amén." },
    { day: 12, title: "Se convierte en niño", chapter: 1, type: "Crecimiento", verse: "Jesús crecía en sabiduría, en estatura y en gracia.", ref: "Lucas 2, 52", lesson: "También Jesús vivió un crecimiento humano. Crecer en la fe significa aprender, escuchar, corregir lo que nos aleja del bien y dejar que Dios forme nuestro corazón poco a poco.", prayer: "Señor Jesús, acompaña mi crecimiento. Dame ganas de aprender tu Palabra y fuerza para elegir el bien en las cosas pequeñas. Amén." },
    { day: 15, title: "Primer accesorio: la humildad", chapter: 1, type: "Virtud", verse: "Con humildad, considerad a los demás superiores a vosotros.", ref: "Filipenses 2, 3", lesson: "La humildad nos libera de vivir pendientes de sobresalir. Nos permite servir, pedir perdón, reconocer nuestros errores y alegrarnos sinceramente del bien de los demás.", prayer: "Jesús humilde, aparta de mí la soberbia y la necesidad de tener siempre razón. Enséñame a servir sin buscar aplausos. Amén." },
    { day: 18, title: "Segundo accesorio: la paciencia", chapter: 1, type: "Virtud", verse: "Revestíos de compasión, bondad, humildad, mansedumbre y paciencia.", ref: "Colosenses 3, 12", lesson: "La paciencia nos ayuda a no responder impulsivamente y a perseverar cuando algo cuesta. Ante la tentación, podemos detenernos, orar y elegir una respuesta que construya en lugar de herir.", prayer: "Padre, dame paciencia en las dificultades y mansedumbre en mis respuestas. Que no me domine el impulso y que sepa esperar confiando en Ti. Amén." },
    { day: 21, title: "Cambio de aspecto: dejarse transformar", chapter: 1, type: "Conversión", verse: "Transformaos por la renovación de la mente.", ref: "Romanos 12, 2", lesson: "La conversión cristiana no consiste en aparentar ser distintos, sino en permitir que Dios renueve nuestra manera de pensar, mirar y actuar. La transformación comienza dentro del corazón.", prayer: "Espíritu Santo, renueva mi mente y mi corazón. Muéstrame qué debo cambiar y dame valentía para dejar aquello que me aparta de Dios. Amén." },
    { day: 28, title: "Se convierte en adolescente", chapter: 2, type: "Discernimiento", verse: "Hijo, si te acercas a servir al Señor, prepara tu alma para la prueba.", ref: "Eclesiástico 2, 1", lesson: "Madurar en la fe también implica atravesar pruebas. No tenemos que afrontarlas solos: la oración, la Palabra y el acompañamiento de los hermanos nos ayudan a discernir y resistir la tentación.", prayer: "Señor, cuando aparezcan las pruebas, recuérdame que estás conmigo. Dame lucidez para reconocer la tentación y firmeza para escoger lo que me acerca a Ti. Amén." },
    { day: 32, title: "Recibe una Biblia pequeña", chapter: 2, type: "Palabra", verse: "Lámpara es tu palabra para mis pasos.", ref: "Salmo 119, 105", lesson: "La Palabra de Dios ilumina decisiones concretas. No basta con tener una Biblia: estamos llamados a leerla, meditarla y permitir que sus enseñanzas orienten nuestras elecciones.", prayer: "Habla, Señor, que quiero escucharte. Haz que tu Palabra ilumine mis decisiones y me ayude a reconocer aquello que me conduce al bien. Amén." },
    { day: 35, title: "Accesorio adolescente: fortaleza", chapter: 2, type: "Fortaleza", verse: "Sé modelo para los fieles en la palabra y en la conducta.", ref: "1 Timoteo 4, 12", lesson: "La fortaleza cristiana no consiste en no sentir nunca debilidad, sino en perseverar en el bien. Podemos ser ejemplo con nuestras palabras, decisiones y manera de tratar a los demás.", prayer: "Señor, fortalece mi voluntad. Que mis palabras y mis actos sean coherentes con el Evangelio, también cuando nadie me esté mirando. Amén." },
    { day: 38, title: "Se convierte en joven", chapter: 2, type: "Seguimiento", verse: "Que se niegue a sí mismo, tome su cruz cada día y me siga.", ref: "Lucas 9, 23", lesson: "Seguir a Jesús es una decisión cotidiana. A veces exige renunciar a algo que nos atrae, alejarnos de una ocasión de pecado o elegir el amor cuando sería más fácil pensar solo en nosotros.", prayer: "Jesús, quiero seguirte cada día. Dame libertad para renunciar a lo que me hace daño y valentía para cargar con responsabilidad mi camino. Amén." },
    { day: 41, title: "Recibe una Biblia grande", chapter: 2, type: "Escucha", verse: "Dichosos los que escuchan la palabra de Dios y la cumplen.", ref: "Lucas 11, 28", lesson: "Escuchar a Dios alcanza su fruto cuando ponemos en práctica lo que hemos recibido. La Escritura debe convertirse en vida: perdonar, servir, decir la verdad y apartarnos de la tentación.", prayer: "Padre, que no me quede solo en escuchar tu Palabra. Ayúdame a vivirla con obras concretas y a volver a ella cuando me encuentre perdido. Amén." },
    { day: 44, title: "Elige un instrumento musical", chapter: 2, type: "Alabanza", verse: "Todo ser que alienta alabe al Señor.", ref: "Salmo 150, 6", lesson: "La música puede convertirse en oración cuando nace de un corazón que alaba. Los talentos no son motivo de orgullo: son dones que podemos poner al servicio de Dios y de los demás.", prayer: "Señor, recibe mi alegría, mi voz y mis talentos. Que todo lo que haga pueda convertirse en alabanza y que nunca olvide darte gracias. Amén." },
    { day: 47, title: "Se convierte en adulto y aparece su compañera", chapter: 3, type: "Amor y fidelidad", verse: "Lo que Dios ha unido, que no lo separe el hombre.", ref: "Mateo 19, 6", lesson: "La pareja representa una vocación de amor, entrega y fidelidad. El amor cristiano no utiliza al otro: lo respeta, lo cuida y busca su bien. La familia está llamada a crecer sobre la roca de Cristo.", prayer: "Señor, enséñanos a amar con generosidad y fidelidad. Que nuestras relaciones estén marcadas por el respeto, la verdad y la entrega. Amén." },
    { day: 50, title: "Aparece el primer huevo", chapter: 3, type: "Fruto", verse: "El que permanece en mí y yo en él, ese da fruto abundante.", ref: "Juan 15, 5", lesson: "El primer hijo simboliza el fruto de una vida compartida. Jesús enseña que el fruto verdadero nace de permanecer unidos a Él. No se trata solo de construir una familia, sino de aprender a amar y transmitir el bien.", prayer: "Jesús, ayúdame a permanecer unido a Ti. Que mi vida dé frutos de amor, generosidad y servicio, y que todo lo que nazca de ella te acerque a los demás. Amén." },
    { day: 57, title: "Aparece el segundo huevo", chapter: 3, type: "Fraternidad", verse: "Amaos cordialmente unos a otros con amor fraterno.", ref: "Romanos 12, 10", lesson: "La fraternidad nos enseña a no vivir como si los demás fueran rivales. Cada hermano merece atención, respeto y cuidado. La tentación del egoísmo se combate aprendiendo a compartir.", prayer: "Padre, enséñame a mirar a los demás como hermanos. Líbrame del egoísmo, la envidia y la comparación, y hazme generoso con lo que he recibido. Amén." },
    { day: 64, title: "Tercer huevo y casa familiar", chapter: 3, type: "Hogar", verse: "El que escucha estas palabras mías y las pone en práctica…", ref: "Mateo 7, 24", lesson: "Una casa firme necesita buenos cimientos. La familia encuentra su fundamento cuando escucha a Jesús y procura vivir el Evangelio: con diálogo, perdón, oración y ayuda mutua.", prayer: "Señor Jesús, sé el cimiento de nuestro hogar. Enséñanos a escucharnos, perdonarnos y construir una casa donde haya paz y lugar para Ti. Amén." },
    { day: 71, title: "Aparece el cuarto huevo", chapter: 3, type: "Generosidad", verse: "Que cada uno ponga al servicio de los demás el don que ha recibido.", ref: "1 Pedro 4, 10", lesson: "Los dones recibidos no son solo para beneficio propio. La generosidad consiste en ofrecer tiempo, capacidades y atención para que otros también puedan crecer.", prayer: "Dios mío, muéstrame qué dones puedo compartir. Que no guarde para mí lo que puede ayudar a otra persona y que sepa servir con alegría. Amén." },
    { day: 78, title: "Aparece el quinto huevo", chapter: 3, type: "Transmitir la fe", verse: "Graba estas palabras en tu corazón y enséñaselas a tus hijos.", ref: "Deuteronomio 6, 6-7", lesson: "La fe se transmite sobre todo con el testimonio cotidiano. Enseñar a amar a Dios implica vivir la oración, la misericordia y la verdad, no limitarse a repetir palabras.", prayer: "Señor, que mi vida hable de Ti. Ayúdame a transmitir la fe con paciencia, alegría y coherencia, respetando siempre la libertad de cada persona. Amén." },
    { day: 80, title: "Se abre el cofre de accesorios para los hijos", chapter: 3, type: "Dones", verse: "Hay diversidad de dones, pero un mismo Espíritu.", ref: "1 Corintios 12, 4", lesson: "Cada hijo y cada persona tiene talentos y una manera propia de servir. La diversidad no debe convertirse en comparación: todos podemos contribuir al bien común.", prayer: "Espíritu Santo, ayúdame a reconocer los dones de cada hermano. Líbranos de compararnos y enséñanos a poner nuestras capacidades al servicio del amor. Amén." },
    { day: 85, title: "Aparece el sexto huevo", chapter: 3, type: "Perseverancia", verse: "No nos cansemos de hacer el bien.", ref: "Gálatas 6, 9", lesson: "El bien cotidiano puede parecer pequeño, pero construye una vida fiel. Perseverar significa volver a elegir lo correcto, incluso cuando no vemos resultados inmediatos.", prayer: "Señor, sostén mi perseverancia. Cuando me canse o me desanime, recuérdame por qué quiero seguirte y ayúdame a hacer el bien con constancia. Amén." },
    { day: 92, title: "Séptimo huevo y cuadro familiar", chapter: 3, type: "Comunión", verse: "Conservad la unidad del Espíritu con el vínculo de la paz.", ref: "Efesios 4, 3", lesson: "La familia y la comunidad no son perfectas: necesitan paciencia, reconciliación y cuidado. La unidad cristiana no exige ser iguales, sino aprender a caminar juntos en la paz de Cristo.", prayer: "Padre, conserva nuestra unidad. Enséñanos a pedir perdón, a escuchar y a cuidar los vínculos que nos has regalado. Amén." },
    { day: 95, title: "Bodas de plata simbólicas de la pareja original", chapter: 4, type: "Fidelidad", verse: "Más valen dos que uno… si caen, uno levanta al otro.", ref: "Eclesiastés 4, 9-10", lesson: "Esta celebración es un símbolo narrativo de fidelidad y ayuda mutua, no una equivalencia de años reales. Nos recuerda que amar también significa sostener al otro en sus caídas.", prayer: "Señor, enséñanos a ser apoyo y no tropiezo para quienes caminan a nuestro lado. Danos fidelidad, paciencia y un amor dispuesto a levantar. Amén." },
    { day: 97, title: "El primer hijo alcanza la adultez y forma su pareja", chapter: 4, type: "Nueva generación", verse: "Si nos amamos unos a otros, Dios permanece en nosotros.", ref: "1 Juan 4, 12", lesson: "El primer hijo alcanza los 47 días de vida propia: se hace adulto y forma su pareja. La nueva generación repite el mismo camino, con la misma llamada a amar, respetar y permanecer en Dios.", prayer: "Padre, acompaña a quienes comienzan una nueva familia. Que aprendan a amarse con generosidad y a poner a Cristo en el centro de su hogar. Amén." },
    { day: 99, title: "Bodas de oro simbólicas de la pareja original", chapter: 4, type: "Gratitud", verse: "Bendice, alma mía, al Señor, y no olvides sus beneficios.", ref: "Salmo 103, 2", lesson: "Esta segunda celebración también es simbólica. Antes del cierre de la primera generación, invita a mirar el camino recorrido con gratitud, reconociendo el bien recibido y a las personas que nos han acompañado.", prayer: "Señor, gracias por cada bien recibido y por las personas que has puesto en nuestro camino. Que nunca dé por supuesto tu amor ni el de mis hermanos. Amén." },
    { day: 100, title: "Despedida de los adultos originales y primer huevo del nieto", chapter: 4, type: "Esperanza", verse: "Yo soy la resurrección y la vida.", ref: "Juan 11, 25", lesson: "En el recorrido inicial, el primer hijo cumple 50 días propios y aparece el huevo del primer nieto. A la vez, los dos adultos originales concluyen su historia dentro del relato. La despedida recuerda la fragilidad de la vida y la esperanza cristiana en la resurrección: para Jesús, la muerte no tiene la última palabra.", prayer: "Jesús, Señor de la vida, enséñame a vivir con amor y a poner mi esperanza en Ti. Que la memoria de quienes nos preceden nos impulse a amar mejor y a caminar hacia tu promesa. Amén." }
  ];

  const CHAPTERS = [
    { id: 1, title: "Dios nos da la vida", range: "Días 0–21", description: "Recibir la vida, crecer y dejarse transformar." },
    { id: 2, title: "Aprender a seguir a Jesús", range: "Días 28–44", description: "Discernir, escuchar la Palabra y poner los dones al servicio de Dios." },
    { id: 3, title: "Permanecer y dar fruto", range: "Días 47–92", description: "Amar, formar un hogar y aprender la fraternidad." },
    { id: 4, title: "Esperanza y legado", range: "Días 95–100", description: "Transmitir la fe, agradecer y mirar la vida desde la esperanza en Cristo." }
  ];

  function dayDifference(a, b) {
    const first = new Date(a + "T12:00:00");
    const second = new Date(b + "T12:00:00");
    return Math.round((second - first) / 86400000);
  }

  function analyseCalendar(statuses) {
    const entries = Object.entries(statuses || {})
      .filter(([date, status]) => /^\d{4}-\d{2}-\d{2}$/.test(date) && (status === "clear" || status === "fall"))
      .sort(([a], [b]) => a.localeCompare(b));

    const runs = [];
    let previousDate = null;
    let previousWasClear = false;

    for (const [date, status] of entries) {
      if (status !== "clear") {
        previousDate = date;
        previousWasClear = false;
        continue;
      }

      const isConsecutive = previousWasClear && previousDate && dayDifference(previousDate, date) === 1;
      if (isConsecutive && runs.length) {
        runs[runs.length - 1].length += 1;
        runs[runs.length - 1].end = date;
      } else {
        runs.push({ start: date, end: date, length: 1 });
      }
      previousDate = date;
      previousWasClear = true;
    }

    const latest = entries.length ? entries[entries.length - 1] : null;
    const currentRunIndex = latest && latest[1] === "clear" ? runs.length - 1 : -1;
    const current = currentRunIndex >= 0 ? runs[currentRunIndex].length : 0;
    const record = runs.reduce((max, run) => Math.max(max, run.length), 0);

    return { entries, runs, currentRunIndex, current, record };
  }

  function findSpawnEvent(runs, threshold, startIndex = 0, offset = threshold) {
    for (let index = startIndex; index < runs.length; index += 1) {
      const needed = index === startIndex ? offset : threshold;
      if (runs[index].length >= needed) return { runIndex: index, offset: needed };
    }
    return null;
  }

  function personProgress(spawn, analysis) {
    let recordAge = 0;
    for (let index = spawn.runIndex; index < analysis.runs.length; index += 1) {
      const age = index === spawn.runIndex
        ? Math.max(0, analysis.runs[index].length - spawn.offset)
        : analysis.runs[index].length;
      recordAge = Math.max(recordAge, age);
    }

    let currentAge = 0;
    if (analysis.currentRunIndex >= spawn.runIndex) {
      currentAge = analysis.currentRunIndex === spawn.runIndex
        ? Math.max(0, analysis.current - spawn.offset)
        : analysis.current;
    }

    const child = findSpawnEvent(analysis.runs, 50, spawn.runIndex, spawn.offset + 50);
    return { recordAge, currentAge, child };
  }

  const LIFE_STAGES = Object.freeze([
    { id: "huevo", label: "Huevo", day: 0 },
    { id: "nacimiento", label: "Recién nacido", day: 3 },
    { id: "bebe", label: "Bebé", day: 6 },
    { id: "nino", label: "Niño", day: 12 },
    { id: "adolescente", label: "Adolescente", day: 28 },
    { id: "joven", label: "Joven", day: 38 },
    { id: "adulto", label: "Adulto", day: 47 },
    { id: "vejez", label: "Vejez", day: 95 }
  ]);

  function stageForAge(age) {
    let current = LIFE_STAGES[0];
    for (const stage of LIFE_STAGES) {
      if (age >= stage.day) current = stage;
    }
    return current;
  }

  // La base de datos es la única fuente de verdad de las elecciones.
  const COMPANION_ROSTER = [
    { id: "leon", label: "León", symbol: "🦁" },
    { id: "cordero", label: "Cordero", symbol: "🐑" },
    { id: "paloma", label: "Paloma", symbol: "🕊️" },
    { id: "ciervo", label: "Ciervo", symbol: "🦌" },
    { id: "zorro", label: "Zorro", symbol: "🦊" },
    { id: "osito", label: "Osito", symbol: "🧸" },
    { id: "buho", label: "Búho", symbol: "🦉" },
    { id: "erizo", label: "Erizo", symbol: "🦔" },
    { id: "conejo", label: "Conejo", symbol: "🐰" },
    { id: "tortuga", label: "Tortuga", symbol: "🐢" },
    { id: "potro", label: "Potro", symbol: "🐴" },
    { id: "pinguino", label: "Pingüino", symbol: "🐧" },
    { id: "pequeno-pastor", label: "Pequeño pastor", symbol: "🧑‍🌾" },
    { id: "burrito-jerusalen", label: "Burrito de Jerusalén", symbol: "🫏" },
    { id: "animal-arca", label: "Animal del Arca", symbol: "🦒" },
    { id: "pez-jonas", label: "Pez de Jonás", symbol: "🐟" },
    { id: "oveja-rebano", label: "Oveja del rebaño", symbol: "🐑" },
    { id: "mensajero-dios", label: "Mensajero de Dios", symbol: "🕊️" },
    { id: "pequeno-peregrino", label: "Pequeño peregrino", symbol: "🥾" },
    { id: "cordero-alianza", label: "Cordero de la alianza", symbol: "🐏" },
    { id: "lucero", label: "Lucero", symbol: "⭐" },
    { id: "guardian-camino", label: "Guardián del Camino", symbol: "🛡️" },
    { id: "esperin", label: "Esperín", symbol: "✨" },
    { id: "dragon", label: "Dragón", symbol: "🐉" },
    { id: "caballerito", label: "Caballerito", symbol: "⚔️" },
    { id: "nube", label: "Nube", symbol: "☁️" },
    { id: "habitante-jardin", label: "Habitante del jardín", symbol: "🌼" },
    { id: "semillita", label: "Semillita", symbol: "🌱" },
    { id: "estrellita-guardiana", label: "Estrellita guardiana", symbol: "🌟" },
    { id: "caminante", label: "Caminante", symbol: "🚶" },
    { id: "ornitorrinco", label: "Ornitorrinco", symbol: "🦦" }
  ];

  const COMPANION_STAGE_FILES = Object.freeze({ huevo: "huevo", nacimiento: "recien-nacido", bebe: "bebe", nino: "nino", adolescente: "adolescente", joven: "joven", adulto: "adulto", vejez: "anciano" });
  function companionImagePath(companion, age) {
    if (!companion) return "";
    const stage = stageForAge(age);
    const fileStage = COMPANION_STAGE_FILES[stage.id] || "huevo";
    return "./assets/" + companion.id + "-" + fileStage + ".jpg";
  }
  function setCompanionImage(container, companion, age, className, alt) {
    if (!container) return;
    container.replaceChildren();
    if (!companion) return;
    const image = document.createElement("img");
    image.className = className || "mascot-stage-art";
    image.alt = alt || (companion.label + " · " + stageForAge(age).label);
    image.loading = "lazy";
    image.decoding = "async";
    // Nunca sustituir una ilustración individual ausente por la mascota
    // genérica: solo mostramos imágenes propias que existan.
    image.addEventListener("error", () => { image.hidden = true; });
    image.src = companionImagePath(companion, age);
    container.append(image);
  }

  function companionFor(person) {
    if (!person?.companionChoice) return null;
    return COMPANION_ROSTER.find(item => item.id === person.companionChoice)
      || { id: person.companionChoice, label: person.companionChoice, symbol: "✧" };
  }

  function renderEvolution(analysis, companion) {
    const list = $("mascotEvolutionStages");
    const progressText = $("mascotEvolutionProgress");
    const progressFill = $("mascotEvolutionProgressFill");
    const progressBar = $("mascotEvolutionProgressBar");
    if (!list) return;

    list.replaceChildren();
    const currentStage = stageForAge(analysis.record);
    const nextStage = LIFE_STAGES.find(stage => stage.day > analysis.record);
    // La evolución se presenta como progreso, no como una galería de
    // etapas repetidas. La ilustración principal ya identifica la etapa actual.
    const currentArt = $("mascotEvolutionCurrentArt");
    if (currentArt) currentArt.replaceChildren();

    const identity = $("mascotEvolutionIdentity");
    if (identity) identity.textContent = companion
      ? companion.symbol + " " + companion.label + " · evolución propia"
      : "Compañero aún por elegir · evolución preparada";

    if (nextStage) {
      const percent = Math.min(100, Math.round((analysis.current / nextStage.day) * 100));
      if (progressText) progressText.textContent = "Tu racha actual: " + analysis.current + " de " + nextStage.day + " días para alcanzar " + nextStage.label.toLowerCase() + ".";
      if (progressFill) progressFill.style.width = percent + "%";
      if (progressBar) progressBar.setAttribute("aria-valuenow", String(percent));
    } else {
      if (progressText) progressText.textContent = "Has desbloqueado todas las etapas de la primera generación. Tu historia continúa en la familia.";
      if (progressFill) progressFill.style.width = "100%";
      if (progressBar) progressBar.setAttribute("aria-valuenow", "100");
    }
    return currentStage;
  }

  function isMilestoneUnlocked(milestone, analysis, firstbornProgress) {
    if (milestone.day === 97) return analysis.record >= 97 || Boolean(firstbornProgress && firstbornProgress.recordAge >= 47);
    if (milestone.day === 100) return analysis.record >= 100 && Boolean(firstbornProgress && firstbornProgress.child);
    return analysis.record >= milestone.day;
  }

  function make(tag, className, value) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (value !== undefined) node.textContent = value;
    return node;
  }

  function renderFaith(milestone, unlocked) {
    if (!milestone) return;
    $("mascotFaithDay").textContent = "HITO " + milestone.day;
    $("mascotFaithType").textContent = milestone.type;
    $("mascotFaithTitle").textContent = milestone.title;
    $("mascotFaithVerse").textContent = "«" + milestone.verse + "»";
    $("mascotFaithReference").textContent = milestone.ref;
    $("mascotFaithLesson").textContent = milestone.lesson;
    $("mascotFaithPrayer").textContent = milestone.prayer;
    $("mascotFaithStatus").textContent = unlocked
      ? "Hito alcanzado · La enseñanza permanece disponible para volver a ella."
      : "Vista previa · Esta enseñanza quedará vinculada al hito cuando lo alcances.";
  }

  function renderMilestoneCatalogue(analysis, firstbornProgress) {
    const list = $("mascotMilestoneList");
    if (!list) return;
    list.replaceChildren();

    for (const chapter of CHAPTERS) {
      const group = make("section", "mascot-chapter");
      const heading = make("div", "mascot-chapter-heading");
      const titleWrap = make("div");
      titleWrap.append(make("h3", "", chapter.title), make("p", "muted", chapter.description));
      heading.append(titleWrap, make("span", "mascot-chapter-range", chapter.range));
      group.append(heading);

      const entries = MILESTONES.filter(item => item.chapter === chapter.id);
      for (const item of entries) {
        const unlocked = isMilestoneUnlocked(item, analysis, firstbornProgress);
        const button = make("button", "mascot-milestone-button" + (unlocked ? " is-unlocked" : " is-locked"));
        button.type = "button";
        button.setAttribute("aria-label", "Día " + item.day + ": " + item.title + (unlocked ? ", alcanzado" : ", vista previa"));
        const day = make("span", "mascot-milestone-day", "Día " + item.day);
        const textWrap = make("span", "mascot-milestone-copy");
        textWrap.append(make("strong", "", item.title), make("small", "", unlocked ? "Hito alcanzado" : "Por alcanzar"));
        const state = make("span", "mascot-milestone-state", unlocked ? "✓" : "○");
        button.append(day, textWrap, state);
        button.addEventListener("click", () => {
          renderFaith(item, unlocked);
          $("mascotFaithCard")?.scrollIntoView({ behavior: "smooth", block: "center" });
        });
        group.append(button);
      }
      list.append(group);
    }
  }

  function renderFamilyPerson(person, depth = 0) {
    const card = make("article", "mascot-family-person depth-" + Math.min(depth, 4));
    const top = make("div", "mascot-family-person-top");
    const identity = make("div", "mascot-family-person-identity");
    identity.append(make("strong", "", person.name), make("span", "", "Generación " + person.generation));
    top.append(identity, make("span", "mascot-family-stage", person.stage));
    card.append(top);

    // La pareja es una relación narrativa, no una mascota descendiente.
    if (person.recordAge >= 47) {
      const partner = make("div", "mascot-family-partner");
      partner.append(
        make("span", "mascot-family-partner-symbol", "♡"),
        make("span", "", "Pareja · formada al alcanzar los 47 días propios")
      );
      card.append(partner);
    }

    const meters = make("div", "mascot-family-person-metrics");
    meters.append(
      make("span", "", "Contador actual: " + person.currentAge + " días"),
      make("span", "", "Mayor edad alcanzada: " + person.recordAge + " días")
    );
    card.append(meters);

    const notes = [];
    if (person.recordAge >= 47) {
      notes.push("Etapa histórica conservada: alcanzó la adultez y formó pareja.");
    } else {
      notes.push("La pareja aparece al alcanzar 47 días propios.");
    }
    if (person.child) notes.push("Su primer huevo ya ha aparecido y permanece en el árbol.");
    else notes.push("Su primer huevo aparecerá al cumplir 50 días propios.");
    if (person.recordAge > person.currentAge) {
      notes.push("El récord de crecimiento se conserva; el contador actual avanza desde la última caída.");
    }
    card.append(make("p", "mascot-family-person-note", notes.join(" ")));

    if (person.descendant) {
      const connector = make("div", "mascot-family-connector", "↓");
      card.append(connector, renderFamilyPerson(person.descendant, depth + 1));
    }
    return card;
  }

  function buildPerson(spawn, name, generation, analysis, depth = 0) {
    const progress = personProgress(spawn, analysis);
    const child = depth < 6 && progress.child
      ? buildPerson(progress.child, descendantName(generation), generation + 1, analysis, depth + 1)
      : null;

    return {
      name,
      generation,
      currentAge: progress.currentAge,
      recordAge: progress.recordAge,
      stage: stageForAge(progress.recordAge).label,
      child: Boolean(progress.child),
      descendant: child
    };
  }

  function descendantName(generation) {
    const labels = ["Primer nieto", "Primer bisnieto", "Primera generación posterior", "Siguiente descendiente", "Nueva generación", "Descendiente"];
    return labels[Math.min(generation - 2, labels.length - 1)];
  }

  function renderFamily(analysis) {
    const list = $("mascotFamilyTree");
    const summary = $("mascotFamilySummary");
    if (!list || !summary) return;
    list.replaceChildren();

    const branches = [];
    for (const egg of ROOT_EGGS) {
      const spawn = findSpawnEvent(analysis.runs, egg.day);
      if (spawn) branches.push({ egg, person: buildPerson(spawn, egg.name, 1, analysis) });
    }

    const descendantCount = countDescendants(branches.map(branch => branch.person));
    const latestEntry = analysis.entries.length ? analysis.entries[analysis.entries.length - 1] : null;
    const latestWasFall = Boolean(latestEntry && latestEntry[1] === "fall");
    const familySummary = branches.length
      ? branches.length + " de 7 hijos han aparecido · " + descendantCount + " descendientes posteriores en sus propias ramas"
      : "La primera generación comenzará con el primer huevo del día 50.";
    summary.textContent = familySummary;

    // La caída reinicia el contador de crecimiento, pero el árbol se calcula
    // con todas las rachas históricas: no se eliminan vínculos ni hitos.
    if (latestWasFall) {
      const resetNote = make("p", "mascot-family-reset-note",
        "La última marca es una caída. El crecimiento actual vuelve a empezar desde cero; se conservan las parejas, los hijos, las generaciones, las etapas históricas y los hitos ya alcanzados.");
      list.append(resetNote);
    }

    if (!branches.length) {
      list.append(make("p", "muted mascot-family-empty", "El primer huevo aparecerá al alcanzar 50 días consecutivos sin caída. Cada hijo tendrá su propio contador y repetirá el mismo ciclo vital."));
      return;
    }

    for (const branch of branches) {
      const wrapper = make("section", "mascot-family-branch");
      const heading = make("div", "mascot-family-branch-heading");
      heading.append(make("strong", "", branch.egg.name), make("span", "", "Hito de llegada: día " + branch.egg.day));
      wrapper.append(heading, renderFamilyPerson(branch.person));
      list.append(wrapper);
    }
  }

  function countDescendants(persons) {
    let total = 0;
    for (const person of persons) {
      let node = person.descendant;
      while (node) {
        total += 1;
        node = node.descendant;
      }
    }
    return total;
  }

  const STAGE_ORDER = LIFE_STAGES.map(stage => stage.id);
  function revealNewStage(person, companion, stage, age) {
    if (!person || !companion || !stage || typeof window === "undefined") return;
    const key = "espera-mascot-stage-" + person.id;
    let previous = null;
    try { previous = localStorage.getItem(key); } catch (_) {}
    try { localStorage.setItem(key, stage.id); } catch (_) {}
    if (!previous || previous === stage.id) return;
    const oldIndex = STAGE_ORDER.indexOf(previous);
    const newIndex = STAGE_ORDER.indexOf(stage.id);
    if (oldIndex < 0 || newIndex <= oldIndex || document.getElementById("mascotStageReveal")) return;

    let style = document.getElementById("mascotStageRevealStyles");
    if (!style) {
      style = document.createElement("style");
      style.id = "mascotStageRevealStyles";
      style.textContent = `
        .mascot-reveal-backdrop{position:fixed;inset:0;z-index:10000;display:grid;place-items:center;padding:20px;background:rgba(12,18,31,.88);backdrop-filter:blur(12px);animation:mascotRevealFade .35s ease both}
        .mascot-reveal-dialog{position:relative;overflow:hidden;width:min(100%,440px);max-height:min(90dvh,760px);overflow-y:auto;text-align:center;padding:30px 24px 24px;border:1px solid rgba(255,255,255,.2);border-radius:28px;color:#fff;background:radial-gradient(circle at 50% 0,rgba(244,202,119,.24),transparent 42%),linear-gradient(155deg,#26354a,#111b2b 75%);box-shadow:0 24px 90px rgba(0,0,0,.5)}
        .mascot-reveal-kicker{font-size:.72rem;letter-spacing:.2em;text-transform:uppercase;color:#f4d79b;font-weight:800}
        .mascot-reveal-title{font-family:inherit;font-size:clamp(1.7rem,7vw,2.4rem);line-height:1.12;margin:12px 0 8px;color:#fff}
        .mascot-reveal-copy{color:rgba(255,255,255,.78);line-height:1.55;margin:0 auto 18px;max-width:34ch}
        .mascot-reveal-stage{display:inline-block;padding:7px 14px;border:1px solid rgba(244,215,155,.45);border-radius:99px;color:#f4d79b;font-weight:750;margin:5px 0 16px}
        .mascot-reveal-image-wrap{position:relative;min-height:180px;display:grid;place-items:center;margin:8px auto 18px}
        .mascot-reveal-image{display:block;width:min(100%,290px);max-height:340px;object-fit:contain;border-radius:20px;opacity:0;transform:translateY(18px) scale(.86);filter:drop-shadow(0 12px 25px rgba(0,0,0,.35));transition:opacity .7s ease,transform .8s cubic-bezier(.2,.8,.2,1)}
        .mascot-reveal-dialog.is-revealed .mascot-reveal-image{opacity:1;transform:translateY(0) scale(1)}
        .mascot-reveal-seal{font-size:4.5rem;line-height:1.2;filter:drop-shadow(0 0 22px rgba(244,215,155,.45));animation:mascotRevealPulse 2s ease-in-out infinite}
        .mascot-reveal-dialog.is-revealed .mascot-reveal-seal{display:none}
        .mascot-reveal-button{width:100%;border:0;border-radius:14px;padding:15px 20px;font:inherit;font-weight:800;color:#172235;background:linear-gradient(135deg,#f6dfa9,#d6ad63);cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,.22)}
        .mascot-reveal-button:focus-visible{outline:3px solid #fff;outline-offset:3px}
        .mascot-reveal-spark{position:absolute;inset:0;pointer-events:none;background:radial-gradient(circle at 50% 42%,rgba(255,235,184,.35),transparent 38%);opacity:0}
        .mascot-reveal-dialog.is-revealed .mascot-reveal-spark{animation:mascotRevealFlash 1s ease-out}
        @keyframes mascotRevealFade{from{opacity:0}to{opacity:1}}
        @keyframes mascotRevealPulse{50%{transform:scale(1.09);filter:drop-shadow(0 0 34px rgba(244,215,155,.8))}}
        @keyframes mascotRevealFlash{0%{opacity:0}25%{opacity:1}100%{opacity:0}}
        @media(prefers-reduced-motion:reduce){.mascot-reveal-backdrop,.mascot-reveal-seal,.mascot-reveal-spark{animation:none!important}.mascot-reveal-image{transition:none!important}}
      `;
      document.head.append(style);
    }

    const backdrop = document.createElement("div");
    backdrop.id = "mascotStageReveal";
    backdrop.className = "mascot-reveal-backdrop";
    backdrop.setAttribute("role", "dialog");
    backdrop.setAttribute("aria-modal", "true");
    backdrop.setAttribute("aria-labelledby", "mascotRevealTitle");
    const dialog = document.createElement("section");
    dialog.className = "mascot-reveal-dialog";
    const kicker = make("div", "mascot-reveal-kicker", "Un nuevo paso en vuestro camino");
    const title = make("h2", "mascot-reveal-title", "¡Ha llegado una nueva etapa!");
    title.id = "mascotRevealTitle";
    const copy = make("p", "mascot-reveal-copy", companion.label + " ha crecido gracias a tu perseverancia. Hay una nueva apariencia esperándote.");
    const stageLabel = make("div", "mascot-reveal-stage", stage.label + " · día " + stage.day);
    const imageWrap = make("div", "mascot-reveal-image-wrap");
    const seal = make("div", "mascot-reveal-seal", "✦");
    seal.setAttribute("aria-hidden", "true");
    const image = document.createElement("img");
    image.className = "mascot-reveal-image";
    image.alt = companion.label + " · " + stage.label;
    image.src = companionImagePath(companion, age);
    image.addEventListener("error", () => { image.hidden = true; });
    const spark = make("div", "mascot-reveal-spark");
    imageWrap.append(seal, image, spark);
    const button = make("button", "mascot-reveal-button", "Descubrir mi nueva etapa");
    button.type = "button";
    button.addEventListener("click", () => {
      if (!dialog.classList.contains("is-revealed")) {
        dialog.classList.add("is-revealed");
        title.textContent = "¡Mira cuánto ha crecido!";
        copy.textContent = companion.label + " ha alcanzado la etapa de " + stage.label.toLowerCase() + ". ¡Enhorabuena por este nuevo hito!";
        button.textContent = "Continuar mi camino";
        image.focus?.();
      } else {
        backdrop.remove();
      }
    });
    dialog.append(kicker, title, copy, stageLabel, imageWrap, button);
    backdrop.append(dialog);
    document.body.append(backdrop);
    button.focus();
  }

  function render(people, ownId) {
    if (!Array.isArray(people)) people = [];
    const own = people.find(person => person.id === ownId);
    const community = $("mascotCommunityList");

    if (!own) {
      window.ESPERA_VIRTUAL_MASCOT?.clear();
      $("mascotMemberName").textContent = "hermano";
      $("mascotStreak").textContent = "0";
      $("mascotRecord").textContent = "0";
      if ($("mascotRecordMirror")) $("mascotRecordMirror").textContent = "0";
      $("mascotStreakNote").textContent = "Todavía no se han podido cargar tus registros del calendario.";
      if ($("mascotOwnPlaceholderStage")) $("mascotOwnPlaceholderStage").textContent = "Huevo";
      if ($("mascotOwnSymbol")) $("mascotOwnSymbol").textContent = "🥚";      if ($("mascotOwnArt")) $("mascotOwnArt").hidden = true;
      if ($("mascotOwnCompanionName")) $("mascotOwnCompanionName").textContent = "Compañero por elegir";
      if ($("mascotOwnChoiceStatus")) $("mascotOwnChoiceStatus").textContent = "Elige una mascota disponible para comenzar vuestro camino juntos.";
      if (community) community.textContent = "Todavía no se ha podido cargar la comunidad.";
      renderFaith(MILESTONES[0], true);
      return;
    }

    const analysis = analyseCalendar(own.statuses || {});
    const firstEggEvent = findSpawnEvent(analysis.runs, ROOT_EGGS[0].day);
    const firstbornProgress = firstEggEvent ? personProgress(firstEggEvent, analysis) : null;
    const firstBornHasPartner = Boolean(firstbornProgress && firstbornProgress.recordAge >= 47);
    const stage = stageForAge(analysis.record);
    revealNewStage(own, companionFor(own), stage, analysis.record);

    $("mascotMemberName").textContent = own.displayName || "hermano";
    $("mascotStreak").textContent = String(analysis.current);
    $("mascotRecord").textContent = String(analysis.record);
    if ($("mascotRecordMirror")) $("mascotRecordMirror").textContent = String(analysis.record);
    $("mascotStage").textContent = "Etapa histórica: " + (analysis.record >= 100 ? "Legado familiar" : stage.label);
    $("mascotCurrentStage").textContent = analysis.record >= 100 ? "Legado familiar" : stage.label;
    if ($("mascotOwnPlaceholderStage")) {
      $("mascotOwnPlaceholderStage").textContent = analysis.record >= 100 ? "Legado familiar" : stage.label;
    }
    const ownCompanion = companionFor(own);
    const choicePanel = $("mascotChoicePanel");
    if (choicePanel) {
      choicePanel.hidden = Boolean(ownCompanion);
      const select = $("mascotChoiceSelect");
      if (select) {
        const used = new Set(people.map(person => person.companionChoice).filter(Boolean));
        select.replaceChildren(new Option("Selecciona tu compañero…", ""));
        COMPANION_ROSTER.filter(item => !used.has(item.id)).forEach(item => {
          select.add(new Option(item.symbol + " " + item.label, item.id));
        });
        const save = $("mascotChoiceSave");
        if (save) save.disabled = !select.value;
        select.onchange = () => { if (save) save.disabled = !select.value; };
        if (save && !save.dataset.bound) {
          save.dataset.bound = "true";
          save.addEventListener("click", async () => {
            if (!select.value || !window.ESPERA_SAVE_COMPANION) return;
            save.disabled = true;
            save.textContent = "Guardando…";
            try {
              await window.ESPERA_SAVE_COMPANION(select.value);
            } catch (error) {
              const status = $("mascotOwnChoiceStatus");
              if (status) status.textContent = error.message || "No se pudo guardar la elección. Inténtalo de nuevo.";
              save.disabled = false;
              save.textContent = "Confirmar elección";
            }
          });
        }
      }
    }
    if ($("mascotOwnSymbol")) $("mascotOwnSymbol").textContent = ownCompanion ? ownCompanion.symbol : "🥚";
    const ownArt = $("mascotOwnArt");
    if (ownArt) {
      ownArt.hidden = !ownCompanion;
      setCompanionImage(ownArt, ownCompanion, analysis.record, "mascot-own-image", ownCompanion ? ownCompanion.label + " · " + stage.label : "");
    }
    const virtualMascotReady = window.ESPERA_VIRTUAL_MASCOT?.render({
      personId: own.id,
      companionId: ownCompanion?.id || null,
      companionLabel: ownCompanion?.label || "",
      stageId: stage.id,
      stageLabel: stage.label,
      recordAge: analysis.record,
      currentAge: analysis.current
    }) === true;
    if (ownArt && virtualMascotReady) ownArt.hidden = true;
    const identityPanel = $("mascotVirtualStage")?.closest(".mascot-identity-placeholder");
    if (identityPanel) identityPanel.classList.toggle("has-virtual-companion", virtualMascotReady);

    if ($("mascotOwnCompanionName")) $("mascotOwnCompanionName").textContent = ownCompanion ? ownCompanion.label : "Compañero por elegir";
    if ($("mascotOwnChoiceStatus")) {
      const companion = companionFor(own);
      $("mascotOwnChoiceStatus").textContent = companion
        ? companion.label + " · elección guardada de forma definitiva."
        : "Todavía no has elegido tu compañero. Puedes escoger entre las mascotas que siguen disponibles.";
    }

    const progressFill = $("mascotProgressFill");
    if (progressFill) progressFill.style.width = Math.min(100, analysis.record) + "%";
    const progressBar = $("mascotProgressBar");
    if (progressBar) progressBar.setAttribute("aria-valuenow", String(Math.min(100, analysis.record)));

    const nextMilestone = MILESTONES.find(item => !isMilestoneUnlocked(item, analysis, firstbornProgress));
    $("mascotNextMilestone").textContent = nextMilestone
      ? "Próximo hito nuevo: día " + nextMilestone.day + " · " + nextMilestone.title + "."
      : "¡Has completado el primer recorrido de 100 días! La historia continúa en las ramas de tus descendientes.";

    const latest = analysis.entries.length ? analysis.entries[analysis.entries.length - 1] : null;
    const latestWasFall = latest && latest[1] === "fall";
    $("mascotGreeting").textContent = analysis.current > 0
      ? "¡Qué alegría caminar contigo, " + (own.displayName || "hermano") + "! Cada día es una nueva oportunidad para permanecer cerca de Jesús."
      : latestWasFall
        ? "Estoy contigo también en los días difíciles. Una caída no borra lo vivido: la misericordia de Dios te invita a levantarte."
        : analysis.record >= 100
          ? "La primera generación ha llegado al cierre de su historia. El legado continúa en sus descendientes."
          : "Estoy aquí para acompañarte. Tu camino crece con cada día consecutivo sin caída.";
    $("mascotStreakNote").textContent = latestWasFall
      ? "La caída reinicia la racha actual y los contadores de crecimiento de todas las generaciones. Los nombres, etapas y logros ya desbloqueados se conservan."
      : "El récord histórico conserva todo lo alcanzado. Las nuevas recompensas solo llegan al superar el siguiente hito; la racha no mide cuánto te ama Dios.";
    
    const unlocked = MILESTONES.filter(item => isMilestoneUnlocked(item, analysis, firstbornProgress));
    const selected = unlocked.length ? unlocked[unlocked.length - 1] : MILESTONES[0];
    renderFaith(selected, true);
    renderEvolution(analysis, companionFor(own));
    renderMilestoneCatalogue(analysis, firstbornProgress);
    renderFamily(analysis);

    if (community) {
      community.replaceChildren();
      const ordered = [own, ...people.filter(person => person.id !== ownId)];
      for (const person of ordered) {
        const stats = analyseCalendar(person.statuses || {});
        const stage = stageForAge(stats.record).label;
        const card = make("article", "mascot-member-card");
        const stageMark = make("div", "mascot-member-stage-mark" + (stage === "Huevo" ? " is-egg" : ""));
        stageMark.setAttribute("role", "img");
        stageMark.setAttribute("aria-label", "Etapa histórica: " + stage);
        const companion = companionFor(person);
        if (companion) {
          const art = make("div", "mascot-member-art");
          setCompanionImage(art, companion, stats.record, "mascot-member-image", companion.label + " · " + stage);
          stageMark.append(art);
        } else {
          stageMark.append(make("span", "", stage === "Huevo" ? "🥚" : "✧"));
        }
        stageMark.append(make("small", "", stage));
        const info = make("div", "mascot-member-info");
        info.append(
          make("strong", "", (person.displayName || "Miembro") + (person.id === ownId ? " · Tú" : "")),
          make("span", "mascot-member-companion", companion ? companion.symbol + " " + companion.label : "Mascota pendiente de elección"),
          make("span", "", stats.current + " " + (stats.current === 1 ? "día" : "días") + " de racha actual"),
          make("small", "", "Récord: " + stats.record + " días · " + Math.min(100, stats.record) + "% del reto"),
          make("span", "mascot-member-choice", person.companionChoice ? "Elección guardada" : "Por elegir")
        );
        card.append(stageMark, info);
        community.append(card);
      }
      $("mascotGroupCount").textContent = people.length + " " + (people.length === 1 ? "hermano" : "hermanos");
    }
  }

  window.ESPERA_APPLY_MASCOT_DATA = render;
})();
