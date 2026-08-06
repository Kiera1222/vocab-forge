#!/usr/bin/env node
/**
 * Generates DELE-style Spanish reading articles: ≥50 passages per CEFR level A1–C2.
 *
 * Length & genre targets:
 *   A1  100+ words       notices, menus, posters, SMS, ads, tables
 *   A2  250+ words       emails, notices, travel info, short news, life stories
 *   B1  600+ words       news reports, blogs, interviews, short comments
 *   B2  1,000+ words     newspaper articles, columns, social issues, popular science
 *   C1  1,800+ words     in-depth reports, literary excerpts, popular academic, reviews
 *   C2  3,000+ words     literary works, professional articles, philosophy/culture, long essays
 */
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "src/data/es/articles.json");
const PER_LEVEL = 50;

const RANGES = {
  A1: [100, 180],
  A2: [250, 400],
  B1: [600, 900],
  B2: [1000, 1400],
  C1: [1800, 2400],
  C2: [3000, 4000],
};

const NAMES = [
  "Sofía", "Hugo", "Lucía", "Mateo", "Valeria", "Daniel", "Martina", "Pablo", "Emma", "Lucas",
  "Camila", "Noah", "Lina", "Gabriel", "Nina", "Adrián", "Clara", "Julián", "Laura", "Marcos",
  "Elena", "Enzo", "Julia", "David", "Nora", "Bruno", "Inés", "Álex", "Lea", "Omar",
  "Ágata", "Tomás", "Amelia", "Samir", "Irene", "Karim", "Paula", "Rami", "Helena", "Boris",
  "Carmen", "Marc", "Aitana", "Yara", "Esteban", "Diana", "Vicente", "Tara", "Óscar", "Selim",
];

const CITIES = [
  "Madrid", "Barcelona", "Valencia", "Sevilla", "Zaragoza", "Málaga", "Bilbao", "Murcia",
  "Alicante", "Córdoba", "Valladolid", "Vigo", "Gijón", "Granada", "Vitoria", "A Coruña",
  "Elche", "Oviedo", "Badajoz", "Salamanca", "Burgos", "Santander", "Pamplona", "Castellón",
  "Almería", "Logroño", "Cádiz", "León", "Tarragona", "Girona",
];

const DAYS = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"];
const FOODS = [
  "pan", "queso", "manzanas", "leche", "tomates", "arroz", "pasta", "yogur", "huevos",
  "mantequilla", "ensalada", "sopa", "pescado", "pollo", "patatas", "café", "té", "zumo",
];
const PLACES = [
  "biblioteca", "museo", "parque", "café", "cine", "piscina", "mercado", "estación",
  "hospital", "escuela", "universidad", "oficina", "restaurante", "teatro",
];

function pick(arr, i) {
  return arr[((i % arr.length) + arr.length) % arr.length];
}

function wordCount(text) {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function q(question, english, options, answer) {
  if (!options.includes(answer)) throw new Error(`Answer missing: ${answer}`);
  if (options.length !== 4) throw new Error(`Need 4 options: ${question}`);
  return { question, english, options, answer };
}

function article(level, title, source, passage, passageEnglish, questions) {
  return { level, title, source, passage, passageEnglish, questions };
}

function assertRange(level, title, passage) {
  const [min, max] = RANGES[level];
  const n = wordCount(passage);
  if (n < min || n > max) {
    throw new Error(`${level} "${title}" has ${n} words (expected ${min}–${max})`);
  }
}

function compose(baseEs, baseEn, extrasEs, extrasEn, min, max, seed) {
  const esParts = [...baseEs];
  const enParts = [...baseEn];
  const target = Math.min(max, Math.round(min + (max - min) * 0.45));
  let i = 0;
  while (wordCount(esParts.join("\n\n")) < target && i < extrasEs.length * 12) {
    esParts.push(extrasEs[(seed + i) % extrasEs.length]);
    enParts.push(extrasEn[(seed + i) % extrasEn.length]);
    i += 1;
  }
  while (wordCount(esParts.join("\n\n")) < min && i < extrasEs.length * 16) {
    esParts.push(extrasEs[(seed + i) % extrasEs.length]);
    enParts.push(extrasEn[(seed + i) % extrasEn.length]);
    i += 1;
  }
  let es = esParts.join("\n\n");
  let en = enParts.join("\n\n");
  while (wordCount(es) > max && esParts.length > baseEs.length) {
    esParts.pop();
    enParts.pop();
    es = esParts.join("\n\n");
    en = enParts.join("\n\n");
  }
  return { es, en };
}

function padToMin(es, en, min, max, seed) {
  const addEs = [
    "Por favor, conserve esta información.",
    "Para cualquier duda, diríjase a recepción.",
    "Los horarios pueden cambiar sin previo aviso.",
    "Le recomendamos llegar unos minutos antes.",
    "Esta información también está en el tablón de anuncios.",
    "Gracias por su comprensión.",
    "Hay un plano del edificio en la entrada.",
    "En caso de emergencia, llame al número indicado.",
  ];
  const addEn = [
    "Please keep this information.",
    "For any question, go to reception.",
    "Hours may change without notice.",
    "Please arrive a few minutes early.",
    "This information is also on the notice board.",
    "Thank you for your understanding.",
    "A building map is available at the entrance.",
    "In an emergency, dial the number shown.",
  ];
  let s = es;
  let e = en;
  let i = 0;
  while (wordCount(s) < min && i < 40) {
    s = `${s}\n${addEs[(seed + i) % addEs.length]}`;
    e = `${e}\n${addEn[(seed + i) % addEn.length]}`;
    i += 1;
  }
  while (wordCount(s) > max && i > 0) {
    const sl = s.split("\n");
    const el = e.split("\n");
    sl.pop();
    el.pop();
    s = sl.join("\n");
    e = el.join("\n");
    i -= 1;
  }
  return { es: s, en: e };
}

function longExtras(city, name, themeEs, themeEn, seed) {
  const es = [
    `En ${city}, especialistas observan desde hace años evoluciones parecidas. Muchos hogares dicen que la vida diaria y la organización se acercan cuando los servicios públicos están mejor conectados. Al mismo tiempo, crece la necesidad de responsabilidades claras.`,
    `${name} insiste en una entrevista en que las buenas soluciones rara vez nacen de una sola medida. Hacen falta paciencia, datos y voluntad de evaluar con honestidad los pasos intermedios. Los anuncios simbólicos casi nunca crean confianza.`,
    `Otro aspecto es la financiación. Los ayuntamientos deben fijar prioridades y explicar por qué ciertos proyectos van primero. Presupuestos transparentes facilitan el debate público y reducen rumores.`,
    `Las críticas suelen apuntar a la falta de participación. Informar pronto y tomar en serio las opiniones puede suavizar conflictos. Decidir a puerta cerrada arriesga protestas y retrasos.`,
    `Ciudades comparables muestran que una puesta en marcha gradual es realista. Los proyectos piloto ofrecen una curva de aprendizaje antes de grandes inversiones. El fracaso forma parte de la evaluación y no debe ser tabú.`,
    `Las crónicas sobre ${themeEs} oscilan entre el optimismo y el alarmismo. Una lectura sobria distingue titulares del momento de tendencias de largo plazo. Muchos expertos piden exactamente esa distinción.`,
    `Para la ciudadanía cuenta sobre todo el efecto concreto en el día a día: trayectos más cortos, normas comprensibles y horarios fiables. Los indicadores abstractos rara vez convencen solos.`,
    `Los ejemplos internacionales se citan a menudo, pero no se copian tal cual. El derecho, la cultura y los presupuestos difieren. Aun así se pueden adoptar principios como la evaluación y la participación.`,
    `En el espacio político, la urgencia y el cuidado se enfrentan. Los ciclos electorales favorecen promesas rápidas, mientras los sistemas complejos necesitan horizontes más largos. La tensión sigue siendo estructural.`,
    `Al final decide la calidad de la puesta en marcha. Buenos conceptos fallan por mala coordinación; ideas medianas pueden volverse eficaces con un seguimiento constante. ${name} llama a eso la «prueba cotidiana» de la política.`,
    `Los datos no resuelven solos los conflictos, pero hacen visibles los intereses. Paneles abiertos e indicadores trazables ayudan a comprobar afirmaciones. Sin una base fáctica común, el debate sigue ruidoso y poco productivo.`,
    `La educación y el asesoramiento juegan un papel subestimado. Entender los vínculos permite decisiones más informadas y ayuda a reconocer promesas de marketing. De ahí la demanda de explicaciones públicas, no solo de prohibiciones.`,
    `El mercado laboral también está ligado a ${themeEs}. La formación, los turnos y la conciliación influyen en el uso real de los nuevos dispositivos. Aquí se cruzan política social e infraestructura.`,
    `Históricamente, las reformas rara vez son lineales. Fases de aceleración alternan con pausas y correcciones. Mirar solo el mes en curso subestima ese ritmo.`,
    `Por último queda la cuestión de la legitimidad. Las decisiones deben parecer no solo eficientes, sino también justificadas. Una participación sin verdadero poder de influencia crea frustración en lugar de confianza.`,
  ];
  const en = [
    `In ${city}, specialists have observed similar developments for years. Many households say everyday life and planning grow closer once public services are better connected. At the same time, the need for clear responsibilities is growing.`,
    `${name} stresses in an interview that good solutions rarely come from a single measure. Patience, data and a willingness to evaluate interim steps honestly are needed. Symbolic announcements rarely create trust.`,
    `Another aspect is funding. Municipalities must set priorities and explain why certain projects come first. Transparent budgets ease public debate and reduce rumors.`,
    `Criticism often targets a lack of participation. Informing early and taking feedback seriously can soften conflicts. Deciding behind closed doors risks protest and delays.`,
    `Comparable cities show that gradual implementation is realistic. Pilot projects provide a learning curve before heavy investments. Failure belongs in the evaluation and should not be taboo.`,
    `Coverage of ${themeEn} swings between optimism and alarmism. A sober reading distinguishes short-term headlines from long-term trends. Many experts demand exactly this distinction.`,
    `For residents, what mainly counts is tangible everyday impact: shorter trips, understandable rules and reliable hours. Abstract indicators alone rarely convince.`,
    `International examples are often cited but cannot be copied as-is. Law, culture and budgets differ. Still, principles such as evaluation and participation can be adopted.`,
    `In the political sphere, urgency and care compete. Election cycles favor quick promises, while complex systems need longer horizons. The tension remains structural.`,
    `In the end, implementation quality decides. Good concepts fail through poor coordination; average ideas can become effective with constant follow-up. ${name} calls this politics’ “everyday test.”`,
    `Data alone do not settle conflicts, but they make interests visible. Open dashboards and traceable indicators help check claims. Without a shared factual basis, debate stays loud and unproductive.`,
    `Education and counseling play an underestimated role. Understanding connections enables more informed decisions and helps spot marketing promises. Hence the call for public explanation, not only bans.`,
    `The labor market is also linked to ${themeEn}. Training, schedules and work–life balance affect whether new schemes are actually used. Social policy and infrastructure intersect here.`,
    `Historically, reforms are rarely linear. Phases of acceleration alternate with pauses and corrections. Looking only at the current month underestimates this rhythm.`,
    `Finally, legitimacy remains. Decisions must seem not only efficient but also justified. Participation without real influence creates frustration rather than trust.`,
  ];
  const rot = seed % es.length;
  return {
    es: [...es.slice(rot), ...es.slice(0, rot)],
    en: [...en.slice(rot), ...en.slice(0, rot)],
  };
}

function academicExtras(city, name, topicEs, topicEn, seed) {
  const es = [
    `La presente reflexión sobre ${topicEs} se apoya en informes municipales de ${city} y en estudios comparativos de la última década. Metodológicamente se combinan indicadores cuantitativos y entrevistas cualitativas para comprobar hipótesis de impacto.`,
    `Un resultado central es que las intervenciones aisladas rara vez producen efectos duraderos. Solo la articulación entre infraestructura, incentivos y comunicación modifica las rutinas de forma significativa.`,
    `La validez externa, sin embargo, sigue siendo limitada. Los estudios de caso en ${city} no se transfieren sin precaución a regiones demográficamente distintas. Los autores piden, por tanto, cautela al generalizar.`,
    `${name} sostiene que los protocolos de evaluación deben fijarse pronto. Las mediciones retrospectivas suelen crear causalidades engañosas y debilitan el aprendizaje político.`,
    `Aparecen tensiones normativas cuando los objetivos de eficiencia chocan con exigencias de justicia. Las cuestiones de distribución no se resuelven de forma puramente tecnocrática; exigen justificación pública.`,
    `Las revisiones de literatura muestran hallazgos contradictorios sobre el papel de lo digital. Algunos estudios ven bajar los costes de transacción; otros subrayan riesgos de exclusión y nuevas dependencias de plataformas.`,
    `La dependencia de la senda institucional explica los bloqueos: competencias existentes, convenios y reglas de financiación crean inercia. El cambio sin ajuste jurídico permanece cosmético.`,
    `Los formatos participativos pueden reforzar la legitimidad si los canales de influencia son claros. Una falsa concertación sin poder de decisión mina la confianza de forma más duradera que la falta de información.`,
    `Desde una perspectiva centrada en actores, asociaciones, administraciones y sociedad civil desempeñan roles desiguales. Las asimetrías de poder configuran la agenda y la elección de objetivos medibles.`,
    `Las recomendaciones apuntan a una puesta en marcha por etapas, balances intermedios obligatorios y evaluación independiente. Las medidas simbólicas sin recursos se juzgan con escepticismo.`,
    `En el plano teórico, el análisis se vincula a enfoques de gobernanza que ven la dirección como un proceso multinivel. Experimentos locales y marco nacional son mutuamente dependientes.`,
    `Las críticas reprochan a los sistemas de indicadores que acorten conductas complejas. Aun así, la transparencia sin métricas es difícil; la solución pasa por medidas plurales, debatidas en público.`,
    `Las comparaciones históricas muestran que las crisis abren ventanas de reforma, pero también favorecen errores precipitados. Una preparación cuidadosa en periodos calmados sigue siendo esencial.`,
    `Por último, ${name} defiende una cultura de la revisión: la política debe poder corregir errores sin que salvar la cara sea el principal obstáculo. La capacidad de aprender se convierte entonces en un recurso democrático.`,
    `El debate sobre ${topicEs} ilustra cómo interactúan expertise, intereses y opinión pública. La incertidumbre científica no absuelve de responsabilidad; exige una comunicación honesta de esa incertidumbre.`,
  ];
  const en = [
    `This discussion of ${topicEn} draws on municipal reports from ${city} and comparative studies of the past decade. Methodologically, quantitative indicators are combined with qualitative interviews to test impact assumptions.`,
    `A central finding is that isolated interventions rarely produce lasting effects. Only linking infrastructure, incentives and communication changes routines meaningfully.`,
    `External validity nevertheless remains limited. Case studies in ${city} cannot be transferred unchecked to demographically different regions. The authors therefore urge caution with generalizations.`,
    `${name} argues that evaluation protocols must be set early. Retrospective measures often create spurious causality and weaken political learning.`,
    `Normative tensions appear when efficiency goals collide with justice claims. Distribution questions cannot be solved technocratically alone; they require public justification.`,
    `Literature reviews show conflicting findings on digitalization’s role. Some studies see lower transaction costs; others stress exclusion risks and new platform dependencies.`,
    `Institutional path dependence explains blockages: existing responsibilities, collective agreements and funding rules create inertia. Change without legal adjustment stays cosmetic.`,
    `Participatory formats can raise legitimacy if influence channels are clear. Fake consultation without decision power undermines trust more lastingly than missing information.`,
    `From an actor-centered view, associations, administrations and civil society play unequal roles. Power asymmetries shape the agenda and the choice of measurable goals.`,
    `Recommendations aim at staged implementation, mandatory interim reviews and independent evaluation. Symbolic measures without resources are viewed skeptically.`,
    `Theoretically, the analysis connects to governance approaches that see steering as a multi-level process. Local experiments and national framing are mutually dependent.`,
    `Critics complain that indicator systems shorten complex behavior. Still, transparency without metrics is hard; the solution lies in plural measures debated publicly.`,
    `Historical comparisons show that crises open windows for reform but also favor rushed mistakes. Careful preparation in calm periods remains essential.`,
    `Finally, ${name} argues for a culture of revision: politics should correct errors without face-saving becoming the main obstacle. Learning capacity thus becomes a democratic resource.`,
    `The debate on ${topicEn} shows how expertise, interests and public opinion interact. Scientific uncertainty does not remove responsibility; it demands honest communication of that uncertainty.`,
  ];
  const rot = seed % es.length;
  return {
    es: [...es.slice(rot), ...es.slice(0, rot)],
    en: [...en.slice(rot), ...en.slice(0, rot)],
  };
}

function literaryExtras(name, motifEs, motifEn, seed) {
  const es = [
    `En el relato, ${motifEs} no aparece como un motivo decorativo, sino como un principio estructural. Las frases se quiebran cuando se quiebran las certezas; las repeticiones crean un ritmo de vacilación.`,
    `${name} deja hablar a personajes que sugieren más de lo que explican. Entre los diálogos nacen huecos donde las lectoras y los lectores depositan sus propios recuerdos.`,
    `El paisaje permanece frío y precisamente descrito: aceras mojadas, luz temprana, olor a metal después de la lluvia. Se evita el patetismo; la precisión ocupa su lugar.`,
    `El tiempo avanza de forma desigual. Algunas horas se estiran mientras años desaparecen en una subordinada. Esta economía del tiempo es un programa, no un azar.`,
    `La ironía no es aquí una toma de distancia, sino una protección. Quien ríe se sostiene; quien se queja arriesga ser engullido por su propia queja.`,
    `La memoria se presenta como un trabajo: ordenar, descartar, recomponer. La verdad aparece menos como posesión que como un arreglo provisional.`,
    `Una imagen recurrente es la ventana entreabierta. Promete aire y peligro a la vez, y marca el umbral entre el mundo interior y el ruido público.`,
    `El lenguaje mismo cae bajo sospecha. Las palabras que prometen seguridad se revelan frágiles. Por eso el texto insiste en una elección cuidadosa de los términos.`,
    `Los conflictos sociales entran de forma indirecta: por precios, horarios, colas. Lo político se muestra en lo pequeño, sin manifiesto.`,
    `Al final no espera ninguna catarsis. Solo un breve gesto de atención —suficiente para seguir, insuficiente para reconciliar.`,
    `Comentaristas leen ${motifEs} como un comentario del presente. El texto mismo permanece reacio y rechaza lecciones demasiado nítidas.`,
    `En el plano estilístico, una prosa concisa se mezcla con insertos ensayísticos. Las fronteras de género se mantienen deliberadamente borrosas para que forma y tema se reflejen.`,
    `El silencio gana peso. Lo no dicho estructura la escena con más fuerza que muchos juicios formulados.`,
    `${name} confía en la inteligencia del público y evita conclusiones didácticas. La pregunta ética permanece abierta y, por ello, eficaz.`,
    `Leer se convierte así en un ejercicio de tolerancia a la incertidumbre: no como debilidad, sino como una actitud ante un mundo que no se explica por completo.`,
  ];
  const en = [
    `In the narrative, ${motifEn} appears not as decorative motif but as structural principle. Sentences break when certainties break; repetitions create a rhythm of hesitation.`,
    `${name} lets characters speak who imply more than they explain. Between dialogues, gaps appear where readers insert their own memories.`,
    `The landscape stays cool and precisely described: wet pavements, early light, the smell of metal after rain. Pathos is avoided; precision takes its place.`,
    `Time moves unevenly. Some hours stretch while years vanish in a subordinate clause. This economy of time is program, not accident.`,
    `Irony here is not distance but protection. Those who laugh hold their ground; those who lament risk being swallowed by their own complaint.`,
    `Memory is shown as work: sorting, discarding, reassembling. Truth appears less as possession than as provisional arrangement.`,
    `A recurring image is the half-open window. It promises air and danger at once and marks the threshold between inner world and public noise.`,
    `Language itself comes under suspicion. Terms that promise security prove brittle. Precisely therefore the text insists on careful wording.`,
    `Social conflicts enter indirectly: through prices, timetables, queues. The political shows in the small, without a manifesto.`,
    `In the end no catharsis waits. Only a brief gesture of attention—enough to go on, insufficient to reconcile.`,
    `Commentators read ${motifEn} as a comment on the present. The text itself stays stubborn and refuses clear lessons.`,
    `Stylistically, spare prose mixes with essayistic inserts. Genre borders are kept deliberately blurred so form and theme mirror each other.`,
    `Silence gains weight. What remains unsaid structures the scene more than many fully stated judgments.`,
    `${name} trusts the audience’s intelligence and avoids didactic conclusions. The ethical question stays open and thus effective.`,
    `Reading thus becomes practice in tolerating uncertainty: not as weakness, but as a stance toward a world that cannot be fully explained.`,
  ];
  const rot = seed % es.length;
  return {
    es: [...es.slice(rot), ...es.slice(0, rot)],
    en: [...en.slice(rot), ...en.slice(0, rot)],
  };
}

/* ─── A1: 100+ — notices, menus, posters, SMS, ads, tables ─── */

function buildA1() {
  const out = [];
  for (let i = 0; i < PER_LEVEL; i++) {
    const name = pick(NAMES, i);
    const city = pick(CITIES, i + 3);
    const day = pick(DAYS, i);
    const food1 = pick(FOODS, i);
    const food2 = pick(FOODS, i + 4);
    const food3 = pick(FOODS, i + 8);
    const place = pick(PLACES, i);
    const hour = 8 + (i % 8);
    const price = (2 + (i % 6) + (i % 5) / 10).toFixed(2).replace(".", ",");
    const room = 10 + (i % 12);
    const n = i + 1;
    const rent = 450 + (i % 8) * 50;

    const templates = [
      () => {
        let es = `Aviso – ${place} de ${city}\n\nEl ${day}, el edificio permanece cerrado por limpieza y pequeños trabajos de seguridad. La reapertura es al día siguiente a partir de las ${hour}:00. Por favor, no deje bicicletas en la entrada y respete las instrucciones junto al ascensor.\n\nPara cualquier duda, pase por recepción, despacho ${room}, o llame a la centralita. Un plano sencillo indica las salidas de emergencia. Las personas usuarias del ${place} encontrarán también un resumen en la web del ayuntamiento.\n\nGracias por su comprensión. La dirección del ${place}.`;
        let en = `Notice – ${place} of ${city}\n\nOn ${day}, the building stays closed for cleaning and minor safety work. It reopens the next day from ${hour}:00. Please do not leave bikes in the entrance and follow the instructions by the lift.\n\nFor questions, go to reception, office ${room}, or call the switchboard. A simple map shows emergency exits. Users of the ${place} will also find a summary on the city website.\n\nThank you for your understanding. Management of the ${place}.`;
        ({ es, en } = padToMin(es, en, 100, 180, i));
        return article("A1", `Aviso ${place} ${n}`, "DELE A1 · Comprensión de lectura · Aviso", es, en, [
          q("¿Por qué está cerrado el edificio?", "Why is the building closed?", ["Por limpieza y trabajos", "Por una fiesta", "Para siempre", "Sin motivo"], "Por limpieza y trabajos"),
          q("¿Dónde preguntar?", "Where to ask?", [`En recepción, despacho ${room}`, "Solo en el extranjero", "Solo en la policía", "En ningún sitio"], `En recepción, despacho ${room}`),
        ]);
      },
      () => {
        let es = `SMS de ${name}:\n¡Hola! Llego unos ${hour} minutos tarde por el metro. Quedamos igual en el ${place} de ${city}. ¿Puedes traer ${food1} y una botella de agua? También necesitamos un bolígrafo para rellenar el formulario.\n\nSi llegas antes, espérame cerca de la entrada principal. Te escribo en cuanto baje. ¡Hasta ahora y gracias!`;
        let en = `SMS from ${name}:\nHi! I am about ${hour} minutes late because of the metro. We still meet at the ${place} in ${city}. Can you bring some ${food1} and a bottle of water? We also need a pen to fill in the form.\n\nIf you arrive before me, wait near the main entrance. I will message you as soon as I get off. See you soon and thanks!`;
        ({ es, en } = padToMin(es, en, 100, 180, i + 1));
        return article("A1", `SMS de ${name} ${n}`, "DELE A1 · Comprensión de lectura · SMS", es, en, [
          q(`¿Por qué llega tarde ${name}?`, `Why is ${name} late?`, ["Por el metro", "Por un avión", "Sin motivo", "Por un concierto"], "Por el metro"),
          q("¿Qué hay que traer?", "What should one bring?", [`${food1.charAt(0).toUpperCase() + food1.slice(1)} y agua`, "Solo un coche", "Nada", "Un billete de avión"], `${food1.charAt(0).toUpperCase() + food1.slice(1)} y agua`),
        ]);
      },
      () => {
        const p2 = (Number(price.replace(",", ".")) + 2).toFixed(2).replace(".", ",");
        const p3 = (Number(price.replace(",", ".")) + 4).toFixed(2).replace(".", ",");
        let es = `Menú del día – Café ${name}, ${city}\n\nEntrantes: sopa del día ${price} € · ensalada mixta ${p2} €\nPlatos: ${food1} con ${food2} ${p3} € · ${food3} a la plancha ${(Number(price.replace(",", ".")) + 5).toFixed(2).replace(".", ",")} €\nBebidas: café 2,50 € · té 2,20 € · zumo 3,00 €\n\nMenú de mediodía el ${day} hasta las 14:00: plato + bebida. Servicio continuo el fin de semana. Alergias: pida la lista en el mostrador. Pago con tarjeta o efectivo.`;
        let en = `Menu of the day – Café ${name}, ${city}\n\nStarters: soup of the day €${price.replace(",", ".")} · mixed salad €${p2.replace(",", ".")}\nMains: ${food1} with ${food2} €${p3.replace(",", ".")} · grilled ${food3} €${(Number(price.replace(",", ".")) + 5).toFixed(2)}\nDrinks: coffee €2.50 · tea €2.20 · juice €3.00\n\nLunch deal on ${day} until 14:00: main + drink. Continuous service on weekends. Allergies: ask for the list at the counter. Card or cash.`;
        ({ es, en } = padToMin(es, en, 100, 180, i + 2));
        return article("A1", `Menú del día ${n}`, "DELE A1 · Comprensión de lectura · Menú", es, en, [
          q("¿Cuánto cuesta el café?", "How much is coffee?", ["2,50 €", "20 €", "Gratis", "100 €"], "2,50 €"),
          q("¿Hasta qué hora vale el menú?", "Until when is the lunch deal valid?", ["Hasta las 14:00", "Solo de noche", "Nunca", "Solo a medianoche"], "Hasta las 14:00"),
        ]);
      },
      () => {
        let es = `Cartel – Fiesta del barrio ${city}\n\nEl próximo sábado, de ${hour}:00 a ${hour + 6}:00, en el ${place}.\nPrograma: música, puestos de ${food1} y ${food2}, taller para niños e información sobre asociaciones locales.\nEntrada libre. Traiga una silla plegable si puede. Si llueve, el acto será en la sala contigua.\n\nOrganiza: ayuntamiento de ${city} y voluntariado. Info: también en el ayuntamiento y en la web.`;
        let en = `Poster – Neighborhood festival ${city}\n\nNext Saturday, from ${hour}:00 to ${hour + 6}:00, at the ${place}.\nProgram: music, stalls with ${food1} and ${food2}, children’s workshop, and information on local associations.\nFree entry. Bring a folding chair if possible. If it rains, the event moves to the nearby hall.\n\nOrganized by ${city} town hall and volunteers. Info: also at the town hall and online.`;
        ({ es, en } = padToMin(es, en, 100, 180, i + 3));
        return article("A1", `Cartel fiesta ${n}`, "DELE A1 · Comprensión de lectura · Cartel", es, en, [
          q("¿La entrada es de pago?", "Is entry paid?", ["No, entrada libre", "Sí, 50 €", "Solo para niños", "Solo con pasaporte"], "No, entrada libre"),
          q("¿Qué pasa si llueve?", "What if it rains?", ["Se celebra en la sala contigua", "Se cancela sin aviso", "Se queda fuera sin opción", "Se aplaza un año sin aviso"], "Se celebra en la sala contigua"),
        ]);
      },
      () => {
        let es = `Horario bus línea ${20 + (i % 9)} – ${city}\n\nParada Mercado → Estación\nSalidas entre semana: ${hour}:00 · ${hour}:20 · ${hour}:40\nSábado: un bus cada 30 minutos de 8:00 a 20:00\nDomingo: sin servicio\nBillete: ${price} € (tarjeta o efectivo al conductor)\n\nCorrespondencia posible en la estación con el tranvía. En caso de huelga, consulte la app o el cartel en la estación. Animales solo en transportín.`;
        let en = `Bus timetable line ${20 + (i % 9)} – ${city}\n\nStop Market → Station\nWeekday departures: ${hour}:00 · ${hour}:20 · ${hour}:40\nSaturday: a bus every 30 minutes from 8:00 to 20:00\nSunday: no service\nTicket: €${price.replace(",", ".")} (card or cash with the driver)\n\nConnection possible at the station to the tram. In case of a strike, check the app or the station poster. Pets in a carrier only.`;
        ({ es, en } = padToMin(es, en, 100, 180, i + 4));
        return article("A1", `Horario bus ${n}`, "DELE A1 · Comprensión de lectura · Tabla", es, en, [
          q("¿Hay buses el domingo?", "Are there buses on Sunday?", ["No, sin servicio", "Sí, cada minuto", "Solo a medianoche", "Non-stop"], "No, sin servicio"),
          q("¿Cuánto cuesta un billete?", "How much is a ticket?", [`${price} €`, "0 €", "50 €", "Solo con tarjeta de oro"], `${price} €`),
        ]);
      },
      () => {
        let es = `Anuncio – Piso en ${city}\n\nSe alquila cerca del ${place}: 2 habitaciones, cocina equipada, baño, balcón. Alquiler ${rent} € + gastos. Libre a partir del ${day}. Visitas el fin de semana con cita.\n\nIdeal para estudiante o persona joven. No se admiten animales. Se valora no fumar. Contacto: 6${String(10 + (i % 80)).padStart(2, "0")} ${String(20 + i).padStart(2, "0")} ${String(30 + (i % 50)).padStart(2, "0")} ${String(40 + (i % 40)).padStart(2, "0")}. Envíe un mensaje con su disponibilidad.`;
        let en = `Ad – Apartment in ${city}\n\nFor rent near the ${place}: 2 rooms, fitted kitchen, bathroom, balcony. Rent €${rent} + charges. Available from ${day}. Weekend viewings by appointment.\n\nIdeal for a student or young person. No pets. Non-smoker preferred. Contact: 6${String(10 + (i % 80)).padStart(2, "0")} ${String(20 + i).padStart(2, "0")} ${String(30 + (i % 50)).padStart(2, "0")} ${String(40 + (i % 40)).padStart(2, "0")}. Please send a message with your availability.`;
        ({ es, en } = padToMin(es, en, 100, 180, i + 5));
        return article("A1", `Anuncio piso ${n}`, "DELE A1 · Comprensión de lectura · Anuncio", es, en, [
          q("¿Qué no está permitido?", "What is not allowed?", ["Animales", "La cocina", "El balcón", "Pagar el alquiler"], "Animales"),
          q("¿Dónde está el piso?", "Where is the apartment?", [`Cerca del ${place} en ${city}`, "Solo en el extranjero", "Sin dirección", "En un autobús"], `Cerca del ${place} en ${city}`),
        ]);
      },
    ];
    const a = templates[i % templates.length]();
    assertRange("A1", a.title, a.passage);
    out.push(a);
  }
  return out;
}

/* ─── A2: 250+ — email, notices, travel, short news, life stories ─── */

function buildA2() {
  const out = [];
  for (let i = 0; i < PER_LEVEL; i++) {
    const name = pick(NAMES, i + 2);
    const name2 = pick(NAMES, i + 9);
    const city = pick(CITIES, i + 5);
    const city2 = pick(CITIES, i + 11);
    const place = pick(PLACES, i + 1);
    const day = pick(DAYS, i + 2);
    const hour = 9 + (i % 7);
    const n = i + 1;
    const extras = longExtras(city, name, "la vida cotidiana", "everyday life", i);

    const templates = [
      () => {
        const baseEs = [
          `Asunto: cambio de cita`,
          `Hola ${name2},\n\ntengo que cambiar nuestra cita del ${day}. Tengo una visita médica importante por la mañana. ¿Podemos vernos el ${pick(DAYS, i + 3)} siguiente a las ${hour}:30 en el ${place} de ${city}? Llevaré los documentos y lo explicaré todo allí.`,
          `Si el nuevo horario no le viene bien, propóngame dos franjas. Responderé hoy mismo. Gracias de antemano.\n\nUn saludo,\n${name}`,
        ];
        const baseEn = [
          `Subject: Rescheduling`,
          `Hello ${name2},\n\nI have to move our appointment on ${day}. I have an important medical visit in the morning. Can we meet the following ${pick(DAYS, i + 3)} at ${hour}:30 at the ${place} in ${city}? I will bring the documents and explain everything there.`,
          `If the new time does not work, please suggest two slots. I will reply today. Thanks in advance.\n\nBest regards,\n${name}`,
        ];
        const { es, en } = compose(baseEs, baseEn, extras.es.slice(0, 6), extras.en.slice(0, 6), 250, 400, i);
        return article("A2", `Email cita ${n}`, "DELE A2 · Comprensión de lectura · Email", es, en, [
          q("¿Qué desea la persona que escribe?", "What does the writer want?", ["Cambiar la cita", "No escribir nunca más", "Solo irse de vacaciones", "Ocultar el lugar"], "Cambiar la cita"),
          q("¿Qué llevará?", "What will they bring?", ["Los documentos", "Nada", "Solo café", "Un coche"], "Los documentos"),
        ]);
      },
      () => {
        const baseEs = [
          `Aviso de la administración de fincas – ${city}`,
          `Estimadas vecinas, estimados vecinos,\n\nel día ${10 + (i % 17)} del mes próximo, técnicos revisarán la calefacción en todas las viviendas entre las 9:00 y las 12:00. Por favor, estén presentes o dejen la llave en la oficina de la planta baja. La intervención dura unos 20 minutos por piso y es gratuita.`,
          `Dejen libres los radiadores y mantengan a las mascotas en otra habitación durante la revisión. Para dudas, llámenos o escríbannos.\n\nAtentamente,\nAdministración de fincas de ${city}`,
        ];
        const baseEn = [
          `Notice from building management – ${city}`,
          `Dear neighbors,\n\non the ${10 + (i % 17)}th of next month, technicians will check the heating in all apartments between 9:00 and 12:00. Please be present or leave the key at the ground-floor office. The visit lasts about 20 minutes per apartment and is free.`,
          `Please clear the radiators and keep pets in another room during the check. For questions, call or email us.\n\nKind regards,\nBuilding management of ${city}`,
        ];
        const { es, en } = compose(baseEs, baseEn, extras.es.slice(0, 6), extras.en.slice(0, 6), 250, 400, i + 1);
        return article("A2", `Aviso calefacción ${n}`, "DELE A2 · Comprensión de lectura · Aviso", es, en, [
          q("¿Qué se va a revisar?", "What will be checked?", ["La calefacción", "Internet", "Las bicicletas", "Nada"], "La calefacción"),
          q("¿Cuánto dura la intervención?", "How long does the visit take?", ["Unos 20 minutos", "Dos días", "Un segundo", "Un año"], "Unos 20 minutos"),
        ]);
      },
      () => {
        const baseEs = [
          `Info de viaje – fin de semana en ${city}`,
          `¿Va a ${city}? Esto es lo esencial. La estación central conecta con el centro en tranvía cada diez minutos. Un abono diario sale más barato que dos billetes sueltos si hace varios trayectos.`,
          `El ${place} abre de 10:00 a 18:00. Lleve agua y mire el tiempo: el viento puede ser fuerte cerca del río. Hay consignas de equipaje junto a la salida norte.`,
          `Para dormir, reserve pronto el fin de semana. Los restaurantes del mercado ofrecen menús al mediodía. Si continúa hacia ${city2}, calcule unas dos horas de tren según el horario.`,
        ];
        const baseEn = [
          `Travel info – weekend in ${city}`,
          `Going to ${city}? Here are the essentials. The central station links to the center by tram every ten minutes. A day pass costs less than two single tickets if you make several trips.`,
          `The ${place} is open from 10:00 to 18:00. Bring water and check the weather: wind can be strong near the river. Left-luggage lockers are near the north exit.`,
          `For lodging, book early on weekends. Restaurants around the market offer lunch menus. If you continue to ${city2}, allow about two hours by train depending on the timetable.`,
        ];
        const { es, en } = compose(baseEs, baseEn, extras.es.slice(0, 5), extras.en.slice(0, 5), 250, 400, i + 2);
        return article("A2", `Info viaje ${n}`, "DELE A2 · Comprensión de lectura · Viaje", es, en, [
          q("¿Cómo llegar al centro desde la estación?", "How to reach the center from the station?", ["En tranvía cada diez minutos", "Solo a pie en un día", "Solo en avión", "Imposible"], "En tranvía cada diez minutos"),
          q("¿Cuándo abre el lugar cultural?", "When is the cultural place open?", ["De 10:00 a 18:00", "Solo de noche", "Nunca", "Solo en Navidad"], "De 10:00 a 18:00"),
        ]);
      },
      () => {
        const baseEs = [
          `Breve – ${city}`,
          `Este fin de semana abre en ${city} un nuevo centro de barrio cerca del ${place}. Hay sala de lectura, aula de cursos y un pequeño café. La entrada es libre. El día de la inauguración, de 10:00 a 16:00, voluntariado ofrece visitas cortas.`,
          `El ayuntamiento quiere reforzar los puntos de encuentro y ofrecer cursos de idioma y asesoramiento. Ya existen proyectos parecidos en ${city2}. Quien tenga interés puede inscribirse en línea.`,
        ];
        const baseEn = [
          `Short news – ${city}`,
          `This weekend a new neighborhood center opens in ${city} near the ${place}. There is a reading room, a course room and a small café. Entry is free. On opening day from 10:00 to 16:00 volunteers offer short tours.`,
          `The city wants to strengthen meeting places and offer language courses and advice. Similar projects already exist in ${city2}. Interested people can register online.`,
        ];
        const { es, en } = compose(baseEs, baseEn, extras.es.slice(0, 6), extras.en.slice(0, 6), 250, 400, i + 3);
        return article("A2", `Breve centro ${n}`, "DELE A2 · Comprensión de lectura · Breve", es, en, [
          q("¿La entrada es de pago?", "Is entry paid?", ["No, es libre", "Sí, 50 euros", "Solo con billete de avión", "Desconocida y cara"], "No, es libre"),
          q("¿Cuándo hay visitas?", "When are there tours?", ["El día de la inauguración, 10:00–16:00", "Nunca", "Solo a medianoche", "Solo en línea"], "El día de la inauguración, 10:00–16:00"),
        ]);
      },
      () => {
        const baseEs = [
          `Historia cotidiana: el día de ${name}`,
          `${name} vive en ${city}. Ayer decidió cambiar un poco su rutina. Por la mañana, tras un café, fue al ${place} a devolver un libro y sacar otros dos. Por el camino se encontró con ${name2}, una amistad de la infancia.`,
          `Hablaron largo rato en un banco. ${name2} se marcha pronto a ${city2} para unas prácticas. ${name} se puso un poco triste, pero contento/a por su amigo/a. Por la tarde preparó una receta sencilla y escribió una postal.`,
          `Por la noche vio una película en español con subtítulos para practicar. Antes de dormir anotó tres palabras nuevas en un cuaderno. «Mañana vuelvo a empezar», murmuró.`,
        ];
        const baseEn = [
          `Life story: ${name}’s day`,
          `${name} lives in ${city}. Yesterday they decided to change the routine a little. In the morning, after coffee, they went to the ${place} to return a book and borrow two others. On the way they met ${name2}, a childhood friend.`,
          `They talked for a long time on a bench. ${name2} is soon leaving for ${city2} for an internship. ${name} felt a little sad, but happy for the friend. In the afternoon they cooked a simple recipe and wrote a postcard.`,
          `In the evening they watched a Spanish film with subtitles to practice. Before sleep they wrote three new words in a notebook. “Tomorrow I start again,” they whispered.`,
        ];
        const { es, en } = compose(baseEs, baseEn, extras.es.slice(0, 5), extras.en.slice(0, 5), 250, 400, i + 4);
        return article("A2", `Historia ${name} ${n}`, "DELE A2 · Comprensión de lectura · Historia", es, en, [
          q(`¿Por qué se marcha ${name2}?`, `Why is ${name2} leaving?`, ["Por unas prácticas", "Sin motivo para siempre", "Para cerrar la biblioteca", "Para prohibir las películas"], "Por unas prácticas"),
          q(`¿Qué hace ${name} antes de dormir?`, `What does ${name} do before sleep?`, ["Anota tres palabras nuevas", "Destruye el cuaderno", `Parte a ${city2} de inmediato`, "Nada"], "Anota tres palabras nuevas"),
        ]);
      },
    ];
    const a = templates[i % templates.length]();
    assertRange("A2", a.title, a.passage);
    out.push(a);
  }
  return out;
}

/* ─── B1: 600+ — news, blogs, interviews, short comments ─── */

function buildB1() {
  const out = [];
  const topics = [
    ["el teletrabajo", "remote work", "menos desplazamientos", "fewer commutes", "menos encuentros espontáneos", "fewer spontaneous meetings"],
    ["el transporte público", "public transport", "boletos más asequibles", "more affordable tickets", "retrasos ocasionales", "occasional delays"],
    ["las bibliotecas de barrio", "neighborhood libraries", "talleres gratuitos", "free workshops", "a veces pocas plazas", "sometimes few seats"],
    ["los huertos compartidos", "community gardens", "verduras más frescas", "fresher vegetables", "listas de espera", "waiting lists"],
    ["la formación continua", "continuing training", "nuevas oportunidades laborales", "new career chances", "clases nocturnas tras el trabajo", "evening classes after work"],
  ];

  for (let i = 0; i < PER_LEVEL; i++) {
    const [tEs, tEn, proEs, proEn, conEs, conEn] = topics[i % topics.length];
    const name = pick(NAMES, i + 4);
    const name2 = pick(NAMES, i + 14);
    const city = pick(CITIES, i + 2);
    const place = pick(PLACES, i + 4);
    const day = pick(DAYS, i);
    const n = i + 1;
    const extras = longExtras(city, name, tEs, tEn, i);
    const more = longExtras(city, name2, tEs, tEn, i + 7);

    const templates = [
      () => {
        const baseEs = [
          `Blog: por qué ${tEs} apasiona a ${city}`,
          `Desde hace meses, las lectoras y los lectores comentan mis notas sobre ${tEs}. Muchos destacan ${proEs}; otros se irritan por ${conEs}. La semana pasada recogí diez testimonios alrededor del ${place}.`,
          `${name} trabaja tres días en casa y dos en la oficina. «Gano tiempo y me concentro mejor», dice. Al mismo tiempo, echa de menos la pausa del café. Esa mezcla de ganancia y pérdida vuelve una y otra vez.`,
          `El ayuntamiento estudia si lugares públicos —bibliotecas, cafés, mesas de trabajo— pueden servir mejor al trabajo híbrido. El éxito depende del Wi‑Fi, los horarios y normas claras.`,
          `Mi balance: ${tEs.charAt(0).toUpperCase() + tEs.slice(1)} no es una solución milagro. Quien pueda trabajar con flexibilidad debe gestionar pros y contras — y ver el ${place} como un complemento, no como un reemplazo total.`,
        ];
        const baseEn = [
          `Blog: why ${tEn} fascinates ${city}`,
          `For months readers have commented on my notes about ${tEn}. Many praise ${proEn}; others are annoyed by ${conEn}. Last week I collected ten testimonies around the ${place}.`,
          `${name} works three days from home and two in the office. “I save time and focus better,” they say. At the same time they miss the coffee break. This mix of gain and loss keeps returning.`,
          `The city is checking whether public places—libraries, cafés, work tables—can better serve hybrid work. Success depends on Wi‑Fi, hours and clear rules.`,
          `My takeaway: ${tEn.charAt(0).toUpperCase() + tEn.slice(1)} is no miracle cure. Those who can work flexibly should manage pros and cons—and see the ${place} as a complement, not a total replacement.`,
        ];
        const { es, en } = compose(baseEs, baseEn, [...extras.es, ...more.es], [...extras.en, ...more.en], 600, 900, i);
        return article("B1", `Blog ${tEs} ${n}`, "DELE B1 · Comprensión de lectura · Blog", es, en, [
          q("¿Qué destacan muchos lectores?", "What do many readers praise?", [proEs.charAt(0).toUpperCase() + proEs.slice(1), "Impuestos más altos", "Trayectos más largos", "Ningún Wi‑Fi"], proEs.charAt(0).toUpperCase() + proEs.slice(1)),
          q("¿Cuál es el balance del texto?", "What is the text’s conclusion?", [`${tEs.charAt(0).toUpperCase() + tEs.slice(1)} no es una solución milagro`, "Prohibirlo todo", "Vivir solo en línea", `Cerrar el ${place}`], `${tEs.charAt(0).toUpperCase() + tEs.slice(1)} no es una solución milagro`),
        ]);
      },
      () => {
        const baseEs = [
          `Reportaje – ${city}`,
          `La ciudad de ${city} presentó el ${day} un nuevo paquete informativo sobre ${tEs}. La alcaldesa ${name} habló de mejoras concretas en el día a día, aunque nombró preguntas abiertas sobre la financiación.`,
          `El plan prevé más asesorías en el ${place}, formularios en línea más claros y un breve balance mensual para el público. Concejales de la oposición piden cifras vinculantes en lugar de promesas generales.`,
          `La asociación «Hablar claro ${city}» aplaude la dirección, pero advierte sobre ${conEs}. Su portavoz ${name2}: «Sin evaluación a los seis meses, todo sigue siendo marketing.»`,
          `Desde la próxima semana, la ciudadanía podrá dar su opinión en línea. El ayuntamiento quiere integrar esos retornos en la segunda fase de planificación.`,
        ];
        const baseEn = [
          `News report – ${city}`,
          `On ${day} the city of ${city} presented a new information pack on ${tEn}. Mayor ${name} spoke of tangible everyday improvements while naming open funding questions.`,
          `The plan includes more advice sessions at the ${place}, clearer online forms and a short monthly public review. Opposition councilors demand binding figures rather than general promises.`,
          `The association “Speak clearly ${city}” welcomes the direction but warns about ${conEn}. Spokesperson ${name2}: “Without an evaluation after six months, everything stays marketing.”`,
          `From next week residents can give feedback online. The city wants to include these responses in the second planning phase.`,
        ];
        const { es, en } = compose(baseEs, baseEn, [...extras.es, ...more.es], [...extras.en, ...more.en], 600, 900, i + 2);
        return article("B1", `Reportaje ${n}`, "DELE B1 · Comprensión de lectura · Reportaje", es, en, [
          q("¿Qué prevé el plan?", "What does the plan include?", ["Más asesorías, formularios más claros, balance mensual", "Solo prohibiciones", "Ninguna información", "Disolver el consejo"], "Más asesorías, formularios más claros, balance mensual"),
          q("¿Qué pide la asociación?", "What does the association demand?", ["Una evaluación a los seis meses", "Un cierre inmediato", "Ninguna cifra", "Solo marketing"], "Una evaluación a los seis meses"),
        ]);
      },
      () => {
        const baseEs = [
          `Entrevista: ${name} sobre ${tEs}`,
          `Redacción: Señora ${name}, asesora desde hace años a vecinos de ${city}. ¿Qué oye con más frecuencia sobre ${tEs}?`,
          `${name}: Muchos destacan ${proEs}. Al mismo tiempo hablan de ${conEs}. Las dos cosas son reales — y deben entrar en un debate honesto.`,
          `Redacción: ¿Qué debería cambiar primero la ciudad?`,
          `${name}: Información comprensible e interlocutores localizables en el ${place}. La técnica no basta si nadie explica los formularios.`,
          `Redacción: ¿Su consejo a la ciudadanía?`,
          `${name}: Hagan preguntas, anoten plazos y compartan experiencias. Quien se informa pronto gana tiempo y serenidad. El ${day} abrimos, por cierto, una permanencia.`,
        ];
        const baseEn = [
          `Interview: ${name} on ${tEn}`,
          `Editors: Ms ${name}, you have advised residents of ${city} for years. What do you hear most often about ${tEn}?`,
          `${name}: Many praise ${proEn}. At the same time they mention ${conEn}. Both are real—and belong in an honest debate.`,
          `Editors: What should the city change first?`,
          `${name}: Clear information and reachable contacts at the ${place}. Technology is not enough if nobody explains the forms.`,
          `Editors: Your advice to citizens?`,
          `${name}: Ask questions, note deadlines and share experiences. Those informed early save time and calm. On ${day} we are opening a consultation hour, by the way.`,
        ];
        const { es, en } = compose(baseEs, baseEn, [...extras.es, ...more.es], [...extras.en, ...more.en], 600, 900, i + 3);
        return article("B1", `Entrevista ${n}`, "DELE B1 · Comprensión de lectura · Entrevista", es, en, [
          q("Según la entrevista, ¿qué no basta solo?", "According to the interview, what alone is not enough?", ["La técnica", "Los interlocutores", "La información clara", "Las permanencias"], "La técnica"),
          q("¿Cuándo abre la permanencia?", "When does the consultation open?", [`El ${day}`, "Nunca", "Solo en línea sin horario", "Dentro de diez años"], `El ${day}`),
        ]);
      },
      () => {
        const baseEs = [
          `Comentario breve: un debate más claro sobre ${tEs}`,
          `En ${city}, ${tEs} polariza. Unos ven sobre todo ${proEs}; otros insisten en ${conEs}. Ambos bandos tienen argumentos, pero el debate gana si se mantiene preciso.`,
          `Propongo tres reglas simples. Primero, citar fuentes. Después, distinguir la experiencia personal de las tendencias generales. Por último, aceptar que soluciones parciales valen más que un rechazo total.`,
          `${name2} me escribía hace poco que las decisiones se toman demasiado lejos del ${place}. Es una crítica útil: la cercanía cuenta tanto como los grandes principios.`,
          `Sin confianza, ninguna reforma se sostiene. Con método, ${tEs} puede volverse un proyecto colectivo en lugar de un campo de batalla.`,
        ];
        const baseEn = [
          `Short comment: a clearer debate on ${tEn}`,
          `In ${city}, ${tEn} polarizes. Some mainly see ${proEn}; others stress ${conEn}. Both sides have arguments, but debate gains from staying precise.`,
          `I propose three simple rules. First, cite sources. Next, distinguish personal experience from general trends. Finally, accept that partial solutions beat total refusal.`,
          `${name2} wrote to me recently that decisions are taken too far from the ${place}. That is a useful critique: proximity matters as much as big principles.`,
          `Without trust, no reform holds. With method, ${tEn} can become a collective project rather than a battlefield.`,
        ];
        const { es, en } = compose(baseEs, baseEn, [...extras.es, ...more.es], [...extras.en, ...more.en], 600, 900, i + 4);
        return article("B1", `Comentario ${n}`, "DELE B1 · Comprensión de lectura · Comentario", es, en, [
          q("¿Cuál es la primera regla propuesta?", "What is the first proposed rule?", ["Citar fuentes", "Rechazar todo debate", "Ignorar las tendencias", `Prohibir el ${place}`], "Citar fuentes"),
          q("¿Sin qué no se sostiene ninguna reforma?", "Without what does no reform hold?", ["Sin confianza", "Sin polarización", "Sin rechazo total", "Sin campo de batalla"], "Sin confianza"),
        ]);
      },
    ];
    const a = templates[i % templates.length]();
    assertRange("B1", a.title, a.passage);
    out.push(a);
  }
  return out;
}

/* ─── B2: 1000+ — newspaper, columns, social issues, popular science ─── */

function buildB2() {
  const out = [];
  const themes = [
    { es: "el turismo sostenible", en: "sustainable tourism", askEs: "certificaciones más transparentes", askEn: "more transparent certifications", riskEs: "el greenwashing", riskEn: "greenwashing" },
    { es: "la educación digital", en: "digital education", askEs: "programas de apoyo específicos", askEn: "targeted support programs", riskEs: "una brecha digital creciente", riskEn: "a growing digital divide" },
    { es: "la vegetación urbana", en: "urban greening", askEs: "planes de mantenimiento duraderos", askEn: "lasting maintenance plans", riskEs: "conflictos de uso del espacio", riskEn: "land-use conflicts" },
    { es: "el desperdicio alimentario", en: "food waste", askEs: "normas e incentivos claros", askEn: "clear rules and incentives", riskEs: "llamamientos sin efecto", riskEn: "appeals without effect" },
    { es: "la escasez de cualificaciones", en: "skills shortages", askEs: "un reconocimiento más rápido de títulos", askEn: "faster recognition of qualifications", riskEs: "retrasos burocráticos", riskEn: "bureaucratic delays" },
  ];

  for (let i = 0; i < PER_LEVEL; i++) {
    const theme = themes[i % themes.length];
    const city = pick(CITIES, i);
    const name = pick(NAMES, i + 6);
    const name2 = pick(NAMES, i + 16);
    const place = pick(PLACES, i + 2);
    const n = i + 1;
    const extras = longExtras(city, name, theme.es, theme.en, i);
    const acad = academicExtras(city, name2, theme.es, theme.en, i + 3);

    const templates = [
      () => {
        const baseEs = [
          `${theme.es.charAt(0).toUpperCase() + theme.es.slice(1)}: lo que ${city} debe decidir`,
          `En ${city}, ${theme.es} pasó de tema secundario a debate permanente. Hoteles, escuelas, empresas y asociaciones argumentan con cifras — y con relatos. Un paseo cerca del ${place} muestra cuán cerca están el ideal y lo cotidiano.`,
          `Quienes apoyan citan avances medibles. ${name}, que coordina un pequeño proyecto, habla de «años de aprendizaje» más que de soluciones acabadas.`,
          `Los escépticos advierten sobre ${theme.riskEs}. Sin control, etiquetas y eslóganes destruyen la confianza. Varios grupos en el pleno piden por tanto ${theme.askEs}.`,
          `${name2}, desde la administración, insiste: «Necesitamos balances intermedios que muestren también lo que no funciona.»`,
        ];
        const baseEn = [
          `${theme.en.charAt(0).toUpperCase() + theme.en.slice(1)}: what ${city} must decide`,
          `In ${city}, ${theme.en} moved from a side issue to a permanent debate. Hotels, schools, businesses and associations argue with figures—and with stories. A walk near the ${place} shows how close ideals and everyday life are.`,
          `Supporters cite measurable progress. ${name}, who coordinates a small project, speaks of “learning years” rather than finished solutions.`,
          `Skeptics warn about ${theme.riskEn}. Without oversight, labels and slogans destroy trust. Several groups on the council therefore demand ${theme.askEn}.`,
          `${name2}, on the administration side, insists: “We need interim reviews that also show what does not work.”`,
        ];
        const { es, en } = compose(baseEs, baseEn, [...extras.es, ...acad.es], [...extras.en, ...acad.en], 1000, 1400, i);
        return article("B2", `Artículo prensa ${n}`, "DELE B2 · Comprensión de lectura · Prensa", es, en, [
          q("¿Qué piden grupos en el pleno?", "What do council groups demand?", [theme.askEs.charAt(0).toUpperCase() + theme.askEs.slice(1), "Menos información", "La prohibición inmediata de todo proyecto", "Ningún criterio"], theme.askEs.charAt(0).toUpperCase() + theme.askEs.slice(1)),
          q("¿Sobre qué advierten los escépticos?", "What do skeptics warn about?", [theme.riskEs.charAt(0).toUpperCase() + theme.riskEs.slice(1), "Demasiados balances", "Demasiadas cifras claras", "Demasiada transparencia"], theme.riskEs.charAt(0).toUpperCase() + theme.riskEs.slice(1)),
        ]);
      },
      () => {
        const baseEs = [
          `Ciencia para todos: qué dicen de verdad los estudios sobre ${theme.es}`,
          `En la divulgación, el mensaje a veces se reduce a: «Hace falta más — y todo mejora.» La investigación sobre ${theme.es} es más sobria. Los metaanálisis muestran efectos moderados, muy dependientes del contexto.`,
          `En ${city}, el equipo de ${name} prueba desde hace dos años medidas graduales. Primeros resultados: información más incentivo funciona mejor que la información sola. Las prohibiciones sin alternativa crean rodeos.`,
          `${name2} recomienda puntos de evaluación a los seis y doce meses. Un segundo hallazgo concierne a la desigualdad: las ofertas alcanzan más a menudo a quienes tienen tiempo, formación y acceso a la red. Sin ${theme.askEs}, ${theme.riskEs} puede ampliar las brechas.`,
        ];
        const baseEn = [
          `Popular science: what studies on ${theme.en} really say`,
          `In popular writing the message sometimes shrinks to: “More of it—and everything improves.” Research on ${theme.en} is soberer. Meta-analyses show moderate effects, highly context-dependent.`,
          `In ${city}, ${name}’s team has tested staged measures for two years. Early results: information plus incentive works better than information alone. Bans without alternatives create workarounds.`,
          `${name2} recommends evaluation points at six and twelve months. A second finding concerns inequality: offers more often reach those with time, training and network access. Without ${theme.askEn}, ${theme.riskEn} risks widening gaps.`,
        ];
        const { es, en } = compose(baseEs, baseEn, [...extras.es, ...acad.es], [...extras.en, ...acad.en], 1000, 1400, i + 5);
        return article("B2", `Divulgación ${n}`, "DELE B2 · Comprensión de lectura · Divulgación", es, en, [
          q("¿Qué funciona mejor según el texto?", "What works better according to the text?", ["Información más incentivo", "Solo información", "Solo prohibiciones", "Ninguna medida"], "Información más incentivo"),
          q("¿Cuándo evaluar?", "When to evaluate?", ["A los seis y doce meses", "Solo después de tres días", "Nunca", "Solo antes del inicio"], "A los seis y doce meses"),
        ]);
      },
      () => {
        const baseEs = [
          `Columna: el largo camino detrás de la etiqueta`,
          `Cada año, los medios redescubren ${theme.es} — como si el tema datara de ayer. En ${city}, quienes practican conocen el ciclo: entusiasmo, expedientes de subvención, balances decepcionantes y luego silencio.`,
          `No defiendo el cinismo. Defiendo el oficio. Exigir ${theme.askEs} es también decir quién controla, quién paga y quién asume el fracaso.`,
          `${name} resume: «Menos historias de héroes, más martes por la mañana.» Es decir: el trabajo poco glamuroso entre reuniones, tablas y llamadas.`,
          `Si ${city} quiere evitar ${theme.riskEs}, el entusiasmo no basta. Hacen falta rutinas de verificación. Suena seco. Es la verdadera novedad.`,
        ];
        const baseEn = [
          `Column: the long road behind the label`,
          `Every year media rediscover ${theme.en}—as if the topic dated from yesterday. In ${city}, practitioners know the cycle: enthusiasm, grant files, disappointing reviews, then silence.`,
          `I am not arguing for cynicism. I am arguing for craft. Demanding ${theme.askEn} also means saying who checks, who pays and who owns failure.`,
          `${name} sums up: “Fewer hero stories, more Tuesday mornings.” Meaning: the unglamorous work between meetings, spreadsheets and calls.`,
          `If ${city} wants to avoid ${theme.riskEn}, enthusiasm is not enough. It needs routines of review. That sounds dry. It is the real novelty.`,
        ];
        const { es, en } = compose(baseEs, baseEn, [...extras.es, ...acad.es], [...extras.en, ...acad.en], 1000, 1400, i + 7);
        return article("B2", `Columna ${n}`, "DELE B2 · Comprensión de lectura · Columna", es, en, [
          q("¿Qué defiende la columna?", "What does the column argue for?", ["El oficio y la verificación", "Solo las etiquetas", "El cinismo como ideal", "El silencio sin balances"], "El oficio y la verificación"),
          q("¿Qué significa «martes por la mañana»?", "What does “Tuesday mornings” mean?", ["El trabajo poco glamuroso cotidiano", "Solo las fiestas", "El entusiasmo mediático", "Escribir hashtags"], "El trabajo poco glamuroso cotidiano"),
        ]);
      },
      () => {
        const baseEs = [
          `Dossier social: ${theme.es} y la pregunta del «para quién»`,
          `Detrás de las medias se esconden trayectorias distintas. En ${city}, las encuestas de campo cerca del ${place} muestran que ${theme.es} no llega igual a todos los grupos.`,
          `${name} documenta hogares que ganan tiempo; ${name2} encuentra personas excluidas por falta de información o de transporte. El debate público suele olvidar ese desajuste.`,
          `Sin ${theme.askEs}, el riesgo de ${theme.riskEs} no es solo técnico: es social. Una política creíble empieza por nombrar a posibles perdedores y prever compensaciones.`,
        ];
        const baseEn = [
          `Social issues feature: ${theme.en} and the “for whom” question`,
          `Behind averages hide different trajectories. In ${city}, field surveys near the ${place} show that ${theme.en} does not reach all groups equally.`,
          `${name} documents households that gain time; ${name2} meets people excluded for lack of information or transport. Public debate often forgets this gap.`,
          `Without ${theme.askEn}, the risk of ${theme.riskEn} is not only technical: it is social. Credible policy starts by naming potential losers and planning compensation.`,
        ];
        const { es, en } = compose(baseEs, baseEn, [...extras.es, ...acad.es], [...extras.en, ...acad.en], 1000, 1400, i + 9);
        return article("B2", `Dossier social ${n}`, "DELE B2 · Comprensión de lectura · Sociedad", es, en, [
          q("¿Qué muestran las encuestas de campo?", "What do field surveys show?", [`Que ${theme.es} no llega igual a todos los grupos`, "Que todo el mundo gana igual", "Que no hay ningún excluido", "Que el debate es inútil"], `Que ${theme.es} no llega igual a todos los grupos`),
          q("¿Por dónde empieza una política creíble?", "What does credible policy start with?", ["Nombrar posibles perdedores y prever compensaciones", "Ocultar las brechas", "Ignorar el transporte", "Suprimir la evaluación"], "Nombrar posibles perdedores y prever compensaciones"),
        ]);
      },
    ];
    const a = templates[i % templates.length]();
    assertRange("B2", a.title, a.passage);
    out.push(a);
  }
  return out;
}

/* ─── C1: 1800+ — in-depth, literary, popular academic, reviews ─── */

function buildC1() {
  const out = [];
  const themes = [
    ["la movilidad urbana", "urban mobility"],
    ["la comunicación científica", "science communication"],
    ["la política de vivienda", "housing policy"],
    ["el suministro energético", "energy supply"],
    ["el envejecimiento demográfico", "demographic ageing"],
  ];

  for (let i = 0; i < PER_LEVEL; i++) {
    const [topicEs, topicEn] = themes[i % themes.length];
    const city = pick(CITIES, i + 8);
    const name = pick(NAMES, i + 10);
    const name2 = pick(NAMES, i + 20);
    const place = pick(PLACES, i + 3);
    const n = i + 1;
    const extras = academicExtras(city, name, topicEs, topicEn, i);
    const more = longExtras(city, name2, topicEs, topicEn, i + 9);
    const lit = literaryExtras(name, topicEs, topicEn, i + 2);
    const more2 = longExtras(city, name, topicEs, topicEn, i + 15);

    const templates = [
      () => {
        const baseEs = [
          `Gran reportaje: ${topicEs} entre bastidores en ${city}`,
          `Siete de la mañana en el ${place}: relevo de turnos, cifras en pantallas, consignas breves. Quien solo conoce ${topicEs} por discursos dominicales encuentra aquí la materialidad de planillas y contratos de mantenimiento.`,
          `${name} coordina desde hace doce años. Describe avances sin patetismo y cuellos de botella sin dramatizar. «Necesitamos objetivos intermedios fiables», dice.`,
          `Con ${name2}, desde la sociedad civil, aparece otro tono: desconfianza ante indicadores que ocultan costes sociales. El reportaje coloca ambas perspectivas una junto a otra.`,
          `Por la noche, en una reunión pública, se muestra la fricción democrática: ¿quién paga, quién gana, quién espera? Las preguntas son antiguas; la urgencia es nueva.`,
        ];
        const baseEn = [
          `In-depth report: ${topicEn} behind the scenes in ${city}`,
          `Seven in the morning at the ${place}: shift change, numbers on screens, brief instructions. Anyone who knows ${topicEn} only from Sunday speeches meets here the materiality of schedules and maintenance contracts.`,
          `${name} has coordinated for twelve years. They describe progress without pathos and bottlenecks without dramatization. “We need reliable interim goals,” they say.`,
          `With ${name2} from civil society another tone appears: distrust of indicators that hide social costs. The report places both perspectives side by side.`,
          `In the evening at a public meeting, democratic friction shows: who pays, who gains, who waits? The questions are old; the urgency is new.`,
        ];
        const { es, en } = compose(baseEs, baseEn, [...extras.es, ...more.es, ...more2.es, ...lit.es], [...extras.en, ...more.en, ...more2.en, ...lit.en], 1800, 2400, i);
        return article("C1", `Gran reportaje ${n}`, "DELE C1 · Comprensión de lectura · Reportaje", es, en, [
          q("¿Qué necesita el equipo según la coordinación?", "According to coordination, what does the team need?", ["Objetivos intermedios fiables", "Solo discursos dominicales", "Ninguna prioridad", "Menos legibilidad"], "Objetivos intermedios fiables"),
          q("¿De qué desconfía la sociedad civil?", "What does civil society distrust?", ["Indicadores que ocultan costes sociales", "Reuniones públicas", "Objetivos intermedios", "Planillas"], "Indicadores que ocultan costes sociales"),
        ]);
      },
      () => {
        const baseEs = [
          `Ensayo de divulgación académica: gobernar ${topicEs}`,
          `El debate sobre ${topicEs} en ${city} es intenso, pero la claridad analítica no siempre acompaña el volumen mediático. Este texto ordena indicios empíricos, arreglos institucionales y conflictos normativos.`,
          `Punto de partida: las prohibiciones aisladas son menos eficaces que una política que combine incentivos e infraestructuras. ${name} lo muestra a partir de datos administrativos.`,
          `Las reformas también encuentran resistencias cuando se cuestionan privilegios. ${name2} defiende una ponderación transparente y objetivos intermedios evaluables, sin política puramente simbólica.`,
        ];
        const baseEn = [
          `Popular academic essay: governing ${topicEn}`,
          `The debate on ${topicEn} in ${city} is intense, but analytical clarity does not always match media volume. This text orders empirical cues, institutional arrangements and normative conflicts.`,
          `Starting point: isolated bans are less effective than policy combining incentives and infrastructure. ${name} shows this from administrative data.`,
          `Reforms also meet resistance when privileges are questioned. ${name2} argues for transparent weighing and evaluable interim goals, without purely symbolic politics.`,
        ];
        const { es, en } = compose(baseEs, baseEn, [...extras.es, ...more.es, ...more2.es], [...extras.en, ...more.en, ...more2.en], 1800, 2400, i + 4);
        return article("C1", `Divulgación académica ${n}`, "DELE C1 · Comprensión de lectura · Ensayo", es, en, [
          q("¿Qué es menos eficaz según el texto?", "According to the text, what is less effective?", ["Las prohibiciones aisladas", "La combinación de incentivos e infraestructuras", "La ponderación transparente", "Los objetivos evaluables"], "Las prohibiciones aisladas"),
          q(`¿Qué defiende ${name2}?`, `What does ${name2} defend?`, ["Una ponderación transparente y objetivos evaluables", "Una política puramente simbólica", "Ninguna evaluación", "Prohibiciones sin alternativa"], "Una ponderación transparente y objetivos evaluables"),
        ]);
      },
      () => {
        const baseEs = [
          `Extracto literario comentado: variaciones sobre ${topicEs}`,
          `En este pasaje, ${topicEs} no es decorado: es una tensión que organiza el relato. ${name} observa ${city} como un organismo que respira demasiado rápido.`,
          `Frases cortas, silencios, la ventana entreabierta: signos de una inquietud moderna. El comentario que sigue al extracto recuerda que la literatura puede nombrar lo que los indicadores dejan de lado.`,
          `${name2} lee este texto como contrapunto a los expedientes técnicos discutidos cerca del ${place}. Ambos se complementan: precisión administrativa y precisión sensible.`,
        ];
        const baseEn = [
          `Commented literary excerpt: variations on ${topicEn}`,
          `In this passage, ${topicEn} is not décor: it is a tension that organizes the narrative. ${name} watches ${city} like an organism breathing too fast.`,
          `Short sentences, silences, the half-open window: signs of a modern unease. The commentary after the excerpt recalls that literature can name what indicators leave aside.`,
          `${name2} reads this text as a counterpoint to technical files discussed near the ${place}. The two complement each other: administrative precision and sensitive precision.`,
        ];
        const { es, en } = compose(baseEs, baseEn, [...lit.es, ...extras.es, ...more.es, ...more2.es], [...lit.en, ...extras.en, ...more.en, ...more2.en], 1800, 2400, i + 6);
        return article("C1", `Extracto literario ${n}`, "DELE C1 · Comprensión de lectura · Literatura", es, en, [
          q("¿Qué papel juega el tema en el relato?", "What role does the theme play in the narrative?", ["Una tensión que organiza el relato", "Un simple decorado", "Un panel de control", "Una reunión técnica"], "Una tensión que organiza el relato"),
          q("¿Qué puede nombrar la literatura según el comentario?", "According to the commentary, what can literature name?", ["Lo que los indicadores dejan de lado", "Solo las cifras", "Los contratos de mantenimiento", "Los horarios de oficina"], "Lo que los indicadores dejan de lado"),
        ]);
      },
      () => {
        const baseEs = [
          `Crítica larga: un volumen colectivo sobre ${topicEs}`,
          `Bajo la dirección de ${name}, el volumen reúne sociología, economía y urbanismo. La ambición es tratar ${topicEs} como campo de investigación, no como eslogan.`,
          `Los estudios de caso sobre ${city} son sólidos: datos abiertos, incertidumbres nombradas, arbitrages políticos sin maquillaje. Más débiles son los capítulos que comparan lo internacional de forma anecdótica.`,
          `El ensayo de ${name2} sobre expertise y opinión pública es especialmente útil cerca del ${place}, donde se cruzan periodistas y decisores. En conjunto: un libro exigente que afila los criterios de juicio.`,
        ];
        const baseEn = [
          `Long review: a collective volume on ${topicEn}`,
          `Edited by ${name}, the volume brings together sociology, economics and urban studies. The ambition is to treat ${topicEn} as a research field, not a slogan.`,
          `Case studies on ${city} are solid: open data, named uncertainties, unvarnished political trade-offs. Weaker are chapters that compare internationally only anecdotally.`,
          `${name2}’s essay on expertise and public opinion is especially useful near the ${place}, where journalists and decision-makers meet. Overall: a demanding book that sharpens criteria of judgment.`,
        ];
        const { es, en } = compose(baseEs, baseEn, [...extras.es, ...more.es, ...more2.es], [...extras.en, ...more.en, ...more2.en], 1800, 2400, i + 8);
        return article("C1", `Crítica larga ${n}`, "DELE C1 · Comprensión de lectura · Crítica", es, en, [
          q("¿Dónde es especialmente sólido el volumen?", "Where is the volume especially solid?", [`En los estudios de caso sobre ${city}`, "Solo en anécdotas internacionales", "En la ausencia de datos", "En los eslóganes"], `En los estudios de caso sobre ${city}`),
          q("¿Qué hace el libro según el balance?", "What does the book do according to the verdict?", ["Afila los criterios de juicio", "Sustituye toda política local", "Rechaza la expertise", "Evita los datos"], "Afila los criterios de juicio"),
        ]);
      },
    ];
    const a = templates[i % templates.length]();
    assertRange("C1", a.title, a.passage);
    out.push(a);
  }
  return out;
}

/* ─── C2: 3000+ — literary, professional, philosophy/culture, long essays ─── */

function buildC2() {
  const out = [];
  const themes = [
    { es: "la cultura de la duda", en: "the culture of doubt", riskEs: "minar la capacidad de decidir", riskEn: "undermine the ability to decide", stanceEs: "tomar en serio la evidencia sin pretender verdades definitivas", stanceEn: "take evidence seriously without claiming final truths" },
    { es: "la automatización del trabajo intelectual", en: "automation of knowledge work", riskEs: "polarizar el mercado laboral", riskEn: "polarize the labor market", stanceEs: "adaptar con rapidez los sistemas de formación continua", stanceEn: "adapt continuing-education systems quickly" },
    { es: "la deliberación pública", en: "public deliberation", riskEs: "endurecer y empobrecer el debate", riskEn: "harden and impoverish debate", stanceEs: "asegurar institucionalmente estándares argumentativos", stanceEn: "secure argumentative standards institutionally" },
    { es: "las cadenas de suministro globales", en: "global supply chains", riskEs: "aumentar la fragilidad sistémica", riskEn: "increase systemic fragility", stanceEs: "reforzar la resiliencia mediante la diversificación", stanceEn: "strengthen resilience through diversification" },
    { es: "la memoria colectiva", en: "collective memory", riskEs: "ritualizar sin reflexión", riskEn: "ritualize without reflection", stanceEs: "preferir una apropiación crítica a la mera repetición", stanceEn: "prefer critical appropriation to mere repetition" },
  ];

  for (let i = 0; i < PER_LEVEL; i++) {
    const theme = themes[i % themes.length];
    const name = pick(NAMES, i + 12);
    const name2 = pick(NAMES, i + 22);
    const city = pick(CITIES, i + 4);
    const n = i + 1;
    const lit = literaryExtras(name, theme.es, theme.en, i);
    const acad = academicExtras(city, name2, theme.es, theme.en, i + 5);
    const more = longExtras(city, name, theme.es, theme.en, i + 11);
    const more2 = longExtras(city, name2, theme.es, theme.en, i + 17);
    const acad2 = academicExtras(city, name, theme.es, theme.en, i + 21);

    const packEs = [...lit.es, ...acad.es, ...more.es, ...more2.es, ...acad2.es];
    const packEn = [...lit.en, ...acad.en, ...more.en, ...more2.en, ...acad2.en];

    const templates = [
      () => {
        const baseEs = [
          `Obra literaria (extracto): notas para una ${theme.es}`,
          `El narrador atraviesa ${city} y recoge frases que otros tiran. ${theme.es.charAt(0).toUpperCase() + theme.es.slice(1)} aparece allí como un clima: a veces claro, a veces pesado, siempre sensible.`,
          `${name} —así la figura solo existe en los márgenes— ve fisurarse las certezas sin que todo se vuelva indiferente. Esa tensión sostiene el texto.`,
          `Entre estación y río, la duda se vuelve productiva: las preguntas abren caminos. Pero un relativismo excesivo puede ${theme.riskEs}. De ahí la máxima: ${theme.stanceEs}.`,
        ];
        const baseEn = [
          `Literary work (excerpt): notes for a ${theme.en}`,
          `The narrator crosses ${city} collecting sentences others discard. ${theme.en.charAt(0).toUpperCase() + theme.en.slice(1)} appears there as a climate: sometimes clear, sometimes heavy, always felt.`,
          `${name}—the figure exists only in the margins—sees certainties crack without everything becoming indifferent. This tension holds the text.`,
          `Between station and river, doubt becomes productive: questions open paths. But excessive relativism can ${theme.riskEn}. Hence the maxim: ${theme.stanceEn}.`,
        ];
        const { es, en } = compose(baseEs, baseEn, packEs, packEn, 3000, 4000, i);
        return article("C2", `Literatura ${theme.es} ${n}`, "DELE C2 · Comprensión de lectura · Literatura", es, en, [
          q("¿Qué puede hacer un relativismo excesivo?", "What can excessive relativism do?", [theme.riskEs.charAt(0).toUpperCase() + theme.riskEs.slice(1), "Forzar más dogmatismo", "Resolver todos los conflictos", "Suprimir la complejidad"], theme.riskEs.charAt(0).toUpperCase() + theme.riskEs.slice(1)),
          q("¿Qué máxima permanece?", "Which maxim remains?", [theme.stanceEs.charAt(0).toUpperCase() + theme.stanceEs.slice(1), "La incapacidad de actuar como ideal", "El dogmatismo como solución", "Negar la complejidad"], theme.stanceEs.charAt(0).toUpperCase() + theme.stanceEs.slice(1)),
        ]);
      },
      () => {
        const baseEs = [
          `Ensayo filosófico y cultural: ${theme.es}`,
          `¿Qué significa para una cultura cultivar la duda sin disolverse en ella? El ensayo toma ${theme.es} como motivo y prueba el punto en que el escepticismo productivo vuelca hacia la parálisis.`,
          `En ${city} se cruzan una noche de teatro, un seminario y una manifestación —tres espacios públicos con reglas distintas. ${name} los lee como terrenos de entrenamiento del juicio.`,
          `El peligro está nombrado: un relativismo excesivo puede ${theme.riskEs}. El contramovimiento no debe recaer en el dogma. De ahí la exigencia de ${theme.stanceEs}.`,
          `${name2} recuerda que las formas culturales —rito, crítica, ironía— son históricas. Citarlas sin apropiárselas produce una repetición vacía.`,
        ];
        const baseEn = [
          `Philosophical and cultural essay: ${theme.en}`,
          `What does it mean for a culture to cultivate doubt without dissolving into it? The essay takes ${theme.en} as motif and tests where productive skepticism tips into paralysis.`,
          `In ${city}, a theater evening, a seminar and a demonstration meet—three publics with different rules. ${name} reads them as training grounds for judgment.`,
          `The danger is named: excessive relativism can ${theme.riskEn}. The counter-move must not fall back into dogma. Hence the demand to ${theme.stanceEn}.`,
          `${name2} recalls that cultural forms—ritual, critique, irony—are historical. Quoting them without appropriating them produces empty repetition.`,
        ];
        const { es, en } = compose(baseEs, baseEn, packEs, packEn, 3000, 4000, i + 3);
        return article("C2", `Ensayo filo-cultural ${n}`, "DELE C2 · Comprensión de lectura · Ensayo", es, en, [
          q("¿Hacia dónde puede volcar el escepticismo productivo?", "Into what can productive skepticism tip?", ["La parálisis", "El triunfo", "Solo el rito", "La repetición vacía como ideal"], "La parálisis"),
          q("¿Qué hay que preferir según el texto?", "What should one prefer according to the text?", [theme.stanceEs.charAt(0).toUpperCase() + theme.stanceEs.slice(1), "El dogma inmediato", "La parálisis", "La repetición vacía"], theme.stanceEs.charAt(0).toUpperCase() + theme.stanceEs.slice(1)),
        ]);
      },
      () => {
        const baseEs = [
          `Artículo profesional: ${theme.es} como problema de investigación aplicada`,
          `En un working paper de ${city}, ${name} estudia ${theme.es} con métodos mixtos. Tesis de partida: las sociedades modernas necesitan diferenciación sin perder capacidad de decisión.`,
          `Empíricamente aparece un doble hallazgo: el escepticismo protege del dogmatismo; un relativismo excesivo puede ${theme.riskEs}. El autor defiende que hay que ${theme.stanceEs}.`,
          `${name2}, en relectura, nota que el texto hace comunicable la incertidumbre. El pilotaje sigue siendo posible — y justificable.`,
        ];
        const baseEn = [
          `Professional article: ${theme.en} as an applied research problem`,
          `In a working paper from ${city}, ${name} studies ${theme.en} with mixed methods. Starting thesis: modern societies need differentiation without losing decision capacity.`,
          `Empirically a double finding appears: skepticism protects against dogmatism; excessive relativism can ${theme.riskEn}. The author argues that we should ${theme.stanceEn}.`,
          `${name2}, in peer review, notes that the text makes uncertainty communicable. Steering remains possible—and accountable.`,
        ];
        const { es, en } = compose(baseEs, baseEn, packEs, packEn, 3000, 4000, i + 5);
        return article("C2", `Artículo profesional ${n}`, "DELE C2 · Comprensión de lectura · Artículo profesional", es, en, [
          q("¿De qué protege el escepticismo?", "What does skepticism protect against?", ["El dogmatismo", "Todos los datos", "La relectura", "Solo la capacidad de actuar"], "El dogmatismo"),
          q("¿Qué defiende el autor?", "What does the author argue for?", [theme.stanceEs.charAt(0).toUpperCase() + theme.stanceEs.slice(1), "La complejidad como excusa", "Abandonar la decisión", "Ocultar la incertidumbre"], theme.stanceEs.charAt(0).toUpperCase() + theme.stanceEs.slice(1)),
        ]);
      },
      () => {
        const baseEs = [
          `Larga argumentación: por una ética de la atención ante ${theme.es}`,
          `Este texto rechaza el triunfo como conclusión. Propone la atención como práctica: mirar de cerca, juzgar despacio, actuar con razones.`,
          `En ${city}, ${theme.es} atraviesa instituciones y conversaciones privadas. ${name} ve un terreno de prueba para la democracia cotidiana; ${name2} ve el riesgo de ${theme.riskEs} si la conversación se vacía de estándares.`,
          `La propuesta central permanece: ${theme.stanceEs}. Sin eso, la complejidad se vuelve coartada y la acción puramente reactiva.`,
        ];
        const baseEn = [
          `Long argument: for an ethics of attention facing ${theme.en}`,
          `This text refuses triumph as a conclusion. It proposes attention as practice: look closely, judge slowly, act with reasons.`,
          `In ${city}, ${theme.en} crosses institutions and private conversations. ${name} sees a proving ground for everyday democracy; ${name2} sees the risk of ${theme.riskEn} if talk empties of standards.`,
          `The central proposal remains: ${theme.stanceEn}. Without that, complexity becomes an alibi, and action purely reactive.`,
        ];
        const { es, en } = compose(baseEs, baseEn, packEs, packEn, 3000, 4000, i + 7);
        return article("C2", `Larga argumentación ${n}`, "DELE C2 · Comprensión de lectura · Argumentación", es, en, [
          q("¿Qué práctica ética se propone?", "What ethical practice is proposed?", ["La atención", "El juicio precipitado", "El dogma", "La ignorancia"], "La atención"),
          q("¿En qué se convierte la complejidad sin la propuesta central?", "What does complexity become without the central proposal?", ["Una coartada", "Una solución final", "Un triunfo", "Una prueba única"], "Una coartada"),
        ]);
      },
    ];
    const a = templates[i % templates.length]();
    assertRange("C2", a.title, a.passage);
    out.push(a);
  }
  return out;
}

function expand(passages) {
  const items = [];
  let n = 0;
  for (const passage of passages) {
    if (!passage.passageEnglish) {
      throw new Error(`Missing passageEnglish: ${passage.title}`);
    }
    assertRange(passage.level, passage.title, passage.passage);
    passage.questions.forEach((question, qi) => {
      n += 1;
      if (!question.options.includes(question.answer) || question.options.length !== 4) {
        throw new Error(`Bad options: ${passage.title}`);
      }
      items.push({
        id: `es-article-${passage.level.toLowerCase()}-${String(n).padStart(4, "0")}-q${qi + 1}`,
        level: passage.level,
        title: passage.title,
        source: passage.source,
        passage: passage.passage,
        passageEnglish: passage.passageEnglish,
        question: question.question,
        english: question.english,
        options: question.options,
        answers: [question.answer],
      });
    });
  }
  return items;
}

const passages = [
  ...buildA1(),
  ...buildA2(),
  ...buildB1(),
  ...buildB2(),
  ...buildC1(),
  ...buildC2(),
];

for (const level of ["A1", "A2", "B1", "B2", "C1", "C2"]) {
  const count = passages.filter((p) => p.level === level).length;
  if (count < PER_LEVEL) {
    throw new Error(`${level} has only ${count} articles`);
  }
}

const items = expand(passages);
mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, `${JSON.stringify(items, null, 2)}\n`, "utf8");

const byLevel = {};
const passageCount = {};
const wordStats = {};
for (const item of items) {
  byLevel[item.level] = (byLevel[item.level] ?? 0) + 1;
}
for (const p of passages) {
  passageCount[p.level] = (passageCount[p.level] ?? 0) + 1;
  const w = wordCount(p.passage);
  if (!wordStats[p.level]) wordStats[p.level] = { min: w, max: w, sum: 0, n: 0 };
  const s = wordStats[p.level];
  s.min = Math.min(s.min, w);
  s.max = Math.max(s.max, w);
  s.sum += w;
  s.n += 1;
}

console.log("Spanish articles written:", OUT);
console.log("Passages per level:", passageCount);
console.log("Question items per level:", byLevel);
console.log("Word counts (min/avg/max):");
for (const level of ["A1", "A2", "B1", "B2", "C1", "C2"]) {
  const s = wordStats[level];
  const avg = Math.round(s.sum / s.n);
  const [min, max] = RANGES[level];
  console.log(`  ${level} (${min}–${max}): ${s.min} / ${avg} / ${s.max}`);
}
console.log("Total passages:", passages.length, "items:", items.length);
