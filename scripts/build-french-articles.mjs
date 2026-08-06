#!/usr/bin/env node
/**
 * Generates DELF/DALF-style French reading articles: ≥50 passages per CEFR level A1–C2.
 *
 * Length & genre targets:
 *   A1  100+ words       notices, menus, posters, SMS, tables, short ads
 *   A2  250+ words       emails, notices, travel info, short news, simple stories
 *   B1  600+ words       news reports, blogs, interviews, opinion pieces
 *   B2  1,000+ words     press reviews, popular science, columns, social issues
 *   C1  1,000–1,800      in-depth reports, popular academic, literary excerpts, reviews
 *   C2  1,500–3,000+     literary works, philosophy/social commentary, professional essays
 */
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "src/data/fr/articles.json");
const PER_LEVEL = 50;

/** Soft upper bounds keep the bank usable; all floors match the brief. */
const RANGES = {
  A1: [100, 180],
  A2: [250, 400],
  B1: [600, 900],
  B2: [1000, 1400],
  C1: [1000, 1800],
  C2: [1500, 3000],
};

const NAMES = [
  "Léa", "Hugo", "Chloé", "Louis", "Inès", "Nathan", "Manon", "Théo", "Jade", "Lucas",
  "Camille", "Noah", "Lina", "Gabriel", "Nina", "Adam", "Clara", "Jules", "Louise", "Maxime",
  "Sophie", "Enzo", "Julie", "David", "Nora", "Finn", "Hannah", "Éric", "Léna", "Omar",
  "Agathe", "Thibault", "Amélie", "Samir", "Ida", "Karim", "Pauline", "Rami", "Elena", "Boris",
  "Hélène", "Marc", "Inès", "Yara", "Stéphane", "Diane", "Vincent", "Tara", "Olivier", "Selim",
];

const CITIES = [
  "Paris", "Lyon", "Marseille", "Toulouse", "Bordeaux", "Nantes", "Lille", "Strasbourg",
  "Nice", "Rennes", "Montpellier", "Grenoble", "Rouen", "Dijon", "Angers", "Tours",
  "Reims", "Le Havre", "Clermont-Ferrand", "Limoges", "Amiens", "Brest", "Perpignan",
  "Orléans", "Mulhouse", "Caen", "Nancy", "Avignon", "Poitiers", "La Rochelle",
];

const DAYS = [
  "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche",
];
const FOODS = [
  "pain", "fromage", "pommes", "lait", "tomates", "riz", "pâtes", "yaourt", "œufs",
  "beurre", "salade", "soupe", "poisson", "poulet", "pommes de terre", "café", "thé", "jus",
];
const PLACES = [
  "bibliothèque", "musée", "parc", "café", "cinéma", "piscine", "marché", "gare",
  "hôpital", "école", "université", "bureau", "restaurant", "théâtre",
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

function compose(baseFr, baseEn, extrasFr, extrasEn, min, max, seed) {
  const frParts = [...baseFr];
  const enParts = [...baseEn];
  const target = Math.min(max, Math.round(min + (max - min) * 0.45));
  let i = 0;
  while (wordCount(frParts.join("\n\n")) < target && i < extrasFr.length * 8) {
    frParts.push(extrasFr[(seed + i) % extrasFr.length]);
    enParts.push(extrasEn[(seed + i) % extrasEn.length]);
    i += 1;
  }
  while (wordCount(frParts.join("\n\n")) < min && i < extrasFr.length * 12) {
    frParts.push(extrasFr[(seed + i) % extrasFr.length]);
    enParts.push(extrasEn[(seed + i) % extrasEn.length]);
    i += 1;
  }
  let fr = frParts.join("\n\n");
  let en = enParts.join("\n\n");
  while (wordCount(fr) > max && frParts.length > baseFr.length) {
    frParts.pop();
    enParts.pop();
    fr = frParts.join("\n\n");
    en = enParts.join("\n\n");
  }
  return { fr, en };
}

function padToMin(fr, en, min, max, seed) {
  const addFr = [
    "Merci de conserver cette information.",
    "Pour toute question, adressez-vous à l'accueil.",
    "Les horaires peuvent être modifiés sans préavis.",
    "Veuillez arriver quelques minutes en avance.",
    "Cette information est également affichée au tableau.",
    "Nous vous remercions de votre compréhension.",
    "Un plan du bâtiment est disponible à l'entrée.",
    "En cas d'urgence, composez le numéro indiqué.",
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
  let f = fr;
  let e = en;
  let i = 0;
  while (wordCount(f) < min && i < 40) {
    f = `${f}\n${addFr[(seed + i) % addFr.length]}`;
    e = `${e}\n${addEn[(seed + i) % addEn.length]}`;
    i += 1;
  }
  while (wordCount(f) > max && i > 0) {
    const fl = f.split("\n");
    const el = e.split("\n");
    fl.pop();
    el.pop();
    f = fl.join("\n");
    e = el.join("\n");
    i -= 1;
  }
  return { fr: f, en: e };
}

function longExtras(city, name, themeFr, themeEn, seed) {
  const fr = [
    `À ${city}, les spécialistes observent depuis des années des évolutions semblables. De nombreux foyers disent que le quotidien et l'organisation se rapprochent dès que les services publics sont mieux connectés. En même temps, le besoin de responsabilités claires grandit.`,
    `${name} souligne dans un entretien que les bonnes solutions naissent rarement d'une seule mesure. Il faut de la patience, des données et la volonté d'évaluer honnêtement les étapes intermédiaires. Les annonces symboliques créent rarement la confiance.`,
    `Un autre aspect concerne le financement. Les communes doivent fixer des priorités et expliquer pourquoi certains projets passent en premier. Des budgets transparents facilitent le débat public et réduisent les rumeurs.`,
    `Les critiques portent souvent sur le manque de participation. Informer tôt et prendre les retours au sérieux peut apaiser les conflits. Décider derrière des portes closes risque protestations et retards.`,
    `Des villes comparables montrent qu'une mise en œuvre progressive est réaliste. Les projets pilotes offrent une courbe d'apprentissage avant des investissements lourds. L'échec fait partie de l'évaluation et ne doit pas être tabou.`,
    `Les reportages sur ${themeFr} oscillent entre optimisme et alarmisme. Une lecture sobre distingue les titres du moment des tendances de long terme. Beaucoup d'experts réclament précisément cette distinction.`,
    `Pour les habitants, ce qui compte surtout, c'est l'effet concret au quotidien : trajets plus courts, règles compréhensibles et horaires fiables. Les indicateurs abstraits convainquent rarement seuls.`,
    `Les exemples internationaux sont souvent cités, mais ne se copient pas tels quels. Le droit, la culture et les budgets diffèrent. On peut pourtant reprendre des principes comme l'évaluation et la participation.`,
    `Dans l'espace politique, l'urgence et le soin s'opposent. Les cycles électoraux favorisent les promesses rapides, alors que les systèmes complexes demandent de plus longs horizons. La tension reste structurelle.`,
    `Au fond, la qualité de la mise en œuvre décide. De bons concepts échouent par mauvaise coordination ; des idées moyennes peuvent devenir efficaces avec un suivi constant. ${name} appelle cela le « test du quotidien » de la politique.`,
    `Les données ne règlent pas les conflits à elles seules, mais elles rendent les intérêts visibles. Des tableaux de bord ouverts et des indicateurs traçables aident à vérifier les affirmations. Sans base factuelle commune, le débat reste bruyant et peu productif.`,
    `L'éducation et le conseil jouent un rôle sous-estimé. Comprendre les liens permet des décisions plus informées et aide à reconnaître les promesses marketing. D'où la demande d'explications publiques, pas seulement d'interdictions.`,
    `Le marché du travail est aussi lié à ${themeFr}. La formation, les horaires et la conciliation influencent l'usage réel des nouveaux dispositifs. Politique sociale et infrastructure s'entrecroisent ici.`,
    `Historiquement, les réformes sont rarement linéaires. Des phases d'accélération alternent avec des pauses et des corrections. Regarder seulement le mois en cours sous-estime ce rythme.`,
    `Enfin demeure la question de la légitimité. Les décisions doivent paraître non seulement efficaces, mais aussi justifiées. Une participation sans vrai pouvoir d'influence crée de la frustration plutôt que de la confiance.`,
  ];
  const en = [
    `In ${city}, specialists have observed similar developments for years. Many households say everyday life and planning grow closer once public services are better connected. At the same time, the need for clear responsibilities is growing.`,
    `${name} stresses in an interview that good solutions rarely come from a single measure. Patience, data and a willingness to evaluate interim steps honestly are needed. Symbolic announcements rarely create trust.`,
    `Another aspect concerns funding. Municipalities must set priorities and explain why certain projects come first. Transparent budgets ease public debate and reduce rumors.`,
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
  const rot = seed % fr.length;
  return {
    fr: [...fr.slice(rot), ...fr.slice(0, rot)],
    en: [...en.slice(rot), ...en.slice(0, rot)],
  };
}

function academicExtras(city, name, topicFr, topicEn, seed) {
  const fr = [
    `La présente réflexion sur ${topicFr} s'appuie sur des rapports municipaux de ${city} et sur des études comparatives de la dernière décennie. Sur le plan méthodologique, indicateurs quantitatifs et entretiens qualitatifs sont combinés pour tester les hypothèses d'impact.`,
    `Un résultat central est que les interventions isolées produisent rarement des effets durables. Seule l'articulation entre infrastructure, incitations et communication modifie les routines de façon significative.`,
    `La validité externe reste toutefois limitée. Les études de cas à ${city} ne se transfèrent pas sans précaution à des régions démographiquement différentes. Les auteurs appellent donc à la prudence dans les généralisations.`,
    `${name} soutient que les protocoles d'évaluation doivent être fixés tôt. Des mesures rétrospectives créent souvent des causalités trompeuses et affaiblissent l'apprentissage politique.`,
    `Des tensions normatives apparaissent dès que les objectifs d'efficacité heurtent les exigences de justice. Les questions de répartition ne se résolvent pas de façon purement technocratique ; elles demandent une justification publique.`,
    `Les revues de littérature montrent des résultats contradictoires sur le rôle du numérique. Certaines études voient baisser les coûts de transaction ; d'autres soulignent les risques d'exclusion et de nouvelles dépendances aux plateformes.`,
    `La dépendance au sentier institutionnel explique les blocages : compétences existantes, conventions collectives et règles de financement créent de l'inertie. Le changement sans ajustement juridique reste cosmétique.`,
    `Les formats participatifs peuvent renforcer la légitimité si les canaux d'influence sont clairs. Une fausse concertation sans pouvoir de décision mine la confiance plus durablement qu'un manque d'information.`,
    `Dans une perspective centrée sur les acteurs, associations, administrations et société civile jouent des rôles inégaux. Les asymétries de pouvoir façonnent l'agenda et le choix des objectifs mesurables.`,
    `Les recommandations visent une mise en œuvre par étapes, des bilans intermédiaires obligatoires et une évaluation indépendante. Les mesures symboliques sans moyens sont jugées avec scepticisme.`,
    `Sur le plan théorique, l'analyse se rattache aux approches de gouvernance qui voient le pilotage comme un processus multi-niveaux. Expérimentations locales et cadre national sont mutuellement dépendants.`,
    `Les critiques reprochent aux systèmes d'indicateurs de raccourcir des comportements complexes. Pourtant, la transparence sans métriques est difficile ; la solution passe par des mesures plurielles, discutées publiquement.`,
    `Les comparaisons historiques montrent que les crises ouvrent des fenêtres de réforme, mais favorisent aussi les erreurs précipitées. Une préparation soigneuse en période calme reste essentielle.`,
    `Enfin, ${name} plaide pour une culture de la révision : la politique doit pouvoir corriger des erreurs sans que la sauvegarde de la face soit le principal obstacle. La capacité d'apprendre devient alors une ressource démocratique.`,
    `Le débat sur ${topicFr} illustre comment expertise, intérêts et opinion publique interagissent. L'incertitude scientifique n'absout pas de la responsabilité ; elle exige une communication honnête de cette incertitude.`,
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
  const rot = seed % fr.length;
  return {
    fr: [...fr.slice(rot), ...fr.slice(0, rot)],
    en: [...en.slice(rot), ...en.slice(0, rot)],
  };
}

function literaryExtras(name, motifFr, motifEn, seed) {
  const fr = [
    `Dans le récit, ${motifFr} n'apparaît pas comme un motif décoratif, mais comme un principe structurel. Les phrases se brisent lorsque les certitudes se brisent ; les répétitions créent un rythme d'hésitation.`,
    `${name} laisse parler des personnages qui suggèrent plus qu'ils n'expliquent. Entre les dialogues naissent des blancs où les lecteurs déposent leurs propres souvenirs.`,
    `Le paysage reste froid et précisément décrit : trottoirs mouillés, lumière précoce, odeur de métal après la pluie. Le pathos est évité ; la précision prend sa place.`,
    `Le temps avance de façon inégale. Certaines heures s'étirent tandis que des années disparaissent dans une subordonnée. Cette économie du temps est un programme, non un hasard.`,
    `L'ironie n'est pas ici une prise de distance, mais une protection. Qui rit tient bon ; qui se plaint risque d'être avalé par sa propre plainte.`,
    `La mémoire est présentée comme un travail : trier, écarter, recomposer. La vérité apparaît moins comme une possession que comme un arrangement provisoire.`,
    `Une image récurrente est la fenêtre entrouverte. Elle promet l'air et le danger à la fois, et marque le seuil entre monde intérieur et bruit public.`,
    `Le langage lui-même tombe sous le soupçon. Les mots qui promettent la sécurité se révèlent fragiles. C'est pourquoi le texte insiste sur un choix prudent des termes.`,
    `Les conflits sociaux entrent de façon indirecte : par les prix, les horaires, les files d'attente. Le politique se montre dans le petit, sans manifeste.`,
    `À la fin, aucune catharsis n'attend. Seulement un bref geste d'attention — assez pour continuer, insuffisant pour réconcilier.`,
    `Des commentateurs lisent ${motifFr} comme un commentaire du présent. Le texte lui-même reste rétif et refuse les leçons trop nettes.`,
    `Sur le plan stylistique, une prose concise se mêle à des inserts essayistiques. Les frontières de genre sont volontairement floues pour que forme et thème se reflètent.`,
    `Le silence prend du poids. Ce qui reste non dit structure la scène plus fortement que bien des jugements formulés.`,
    `${name} fait confiance à l'intelligence du public et évite les conclusions didactiques. La question éthique reste ouverte et, de ce fait, efficace.`,
    `Lire devient ainsi un exercice de tolérance à l'incertitude : non comme une faiblesse, mais comme une attitude face à un monde qui ne s'explique pas entièrement.`,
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
  const rot = seed % fr.length;
  return {
    fr: [...fr.slice(rot), ...fr.slice(0, rot)],
    en: [...en.slice(rot), ...en.slice(0, rot)],
  };
}

/* ─── A1: 100+ — notices, menus, posters, SMS, tables, short ads ─── */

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
        let fr = `Avis – ${place} de ${city}\n\nLe ${day}, le bâtiment reste fermé pour nettoyage et petits travaux de sécurité. La réouverture a lieu le lendemain à partir de ${hour} h. Merci de ne pas laisser de vélos dans l'entrée et de respecter les consignes affichées près de l'ascenseur.\n\nPour toute question, passez à l'accueil, bureau ${room}, ou appelez le standard. Un plan simple indique les sorties de secours. Les usagers du ${place} trouveront aussi un résumé sur le site de la ville.\n\nMerci de votre compréhension. La direction du ${place}.`;
        let en = `Notice – ${place} of ${city}\n\nOn ${day}, the building stays closed for cleaning and minor safety work. It reopens the next day from ${hour}:00. Please do not leave bikes in the entrance and follow the instructions posted near the lift.\n\nFor questions, go to reception, office ${room}, or call the switchboard. A simple map shows emergency exits. Users of the ${place} will also find a summary on the city website.\n\nThank you for your understanding. Management of the ${place}.`;
        ({ fr, en } = padToMin(fr, en, 100, 180, i));
        return article("A1", `Avis ${place} ${n}`, "DELF A1 · Compréhension écrite · Avis", fr, en, [
          q("Pourquoi le bâtiment est-il fermé ?", "Why is the building closed?", ["Pour nettoyage et travaux", "Pour une fête", "Pour toujours", "Sans raison"], "Pour nettoyage et travaux"),
          q("Où poser une question ?", "Where to ask a question?", [`À l'accueil, bureau ${room}`, "Seulement à l'étranger", "À la police uniquement", "Nulle part"], `À l'accueil, bureau ${room}`),
        ]);
      },
      () => {
        let fr = `SMS de ${name} :\nBonjour ! Je suis en retard d'environ ${hour} minutes à cause du métro. Le rendez-vous reste au ${place} à ${city}. Peux-tu apporter du ${food1} et une bouteille d'eau ? Nous avons besoin aussi d'un stylo pour remplir le formulaire.\n\nSi tu arrives avant moi, attends près de l'entrée principale. Je t'envoie un message dès que je suis descendu(e). À tout de suite et merci !`;
        let en = `SMS from ${name}:\nHi! I am about ${hour} minutes late because of the metro. The meeting is still at the ${place} in ${city}. Can you bring some ${food1} and a bottle of water? We also need a pen to fill in the form.\n\nIf you arrive before me, wait near the main entrance. I will message you as soon as I get off. See you soon and thanks!`;
        ({ fr, en } = padToMin(fr, en, 100, 180, i + 1));
        return article("A1", `SMS de ${name} ${n}`, "DELF A1 · Compréhension écrite · SMS", fr, en, [
          q(`${name} est en retard à cause de quoi ?`, `Why is ${name} late?`, ["À cause du métro", "À cause d'un avion", "Sans raison", "À cause d'un concert"], "À cause du métro"),
          q("Que faut-il apporter ?", "What should one bring?", [`Du ${food1} et de l'eau`, "Uniquement une voiture", "Rien du tout", "Un billet d'avion"], `Du ${food1} et de l'eau`),
        ]);
      },
      () => {
        const p2 = (Number(price.replace(",", ".")) + 2).toFixed(2).replace(".", ",");
        const p3 = (Number(price.replace(",", ".")) + 4).toFixed(2).replace(".", ",");
        let fr = `Carte du jour – Café ${name}, ${city}\n\nEntrées : soupe du jour ${price} € · salade mixte ${p2} €\nPlats : ${food1} avec ${food2} ${p3} € · ${food3} grillé(e) ${(Number(price.replace(",", ".")) + 5).toFixed(2).replace(".", ",")} €\nBoissons : café 2,50 € · thé 2,20 € · jus 3,00 €\n\nFormule déjeuner le ${day} jusqu'à 14 h : plat + boisson. Service continu le week-end. Allergies : demandez la liste au comptoir. Paiement carte ou espèces.`;
        let en = `Menu of the day – Café ${name}, ${city}\n\nStarters: soup of the day €${price.replace(",", ".")} · mixed salad €${p2.replace(",", ".")}\nMains: ${food1} with ${food2} €${p3.replace(",", ".")} · grilled ${food3} €${(Number(price.replace(",", ".")) + 5).toFixed(2)}\nDrinks: coffee €2.50 · tea €2.20 · juice €3.00\n\nLunch deal on ${day} until 14:00: main + drink. Continuous service on weekends. Allergies: ask for the list at the counter. Card or cash.`;
        ({ fr, en } = padToMin(fr, en, 100, 180, i + 2));
        return article("A1", `Carte du jour ${n}`, "DELF A1 · Compréhension écrite · Menu", fr, en, [
          q("Combien coûte le café ?", "How much is coffee?", ["2,50 €", "20 €", "Gratuit", "100 €"], "2,50 €"),
          q("Jusqu'à quelle heure vaut la formule ?", "Until when is the lunch deal valid?", ["Jusqu'à 14 h", "Seulement la nuit", "Jamais", "Uniquement à minuit"], "Jusqu'à 14 h"),
        ]);
      },
      () => {
        let fr = `Affiche – Fête du quartier ${city}\n\nSamedi prochain, de ${hour} h à ${hour + 6} h, au ${place}.\nAu programme : musique, stands de ${food1} et ${food2}, atelier pour enfants, et informations sur les associations locales.\nEntrée libre. Apportez une chaise pliante si possible. En cas de pluie, l'événement a lieu dans la salle voisine.\n\nOrganisation : mairie de ${city} et bénévoles. Infos : affiche aussi en mairie et sur le site.`;
        let en = `Poster – Neighborhood festival ${city}\n\nNext Saturday, from ${hour}:00 to ${hour + 6}:00, at the ${place}.\nProgram: music, stalls with ${food1} and ${food2}, children’s workshop, and information on local associations.\nFree entry. Bring a folding chair if possible. If it rains, the event moves to the nearby hall.\n\nOrganized by ${city} town hall and volunteers. Info: also posted at the town hall and online.`;
        ({ fr, en } = padToMin(fr, en, 100, 180, i + 3));
        return article("A1", `Affiche fête ${n}`, "DELF A1 · Compréhension écrite · Affiche", fr, en, [
          q("L'entrée est-elle payante ?", "Is entry paid?", ["Non, entrée libre", "Oui, 50 €", "Seulement pour les enfants", "Uniquement avec passeport"], "Non, entrée libre"),
          q("Que faire s'il pleut ?", "What if it rains?", ["Aller dans la salle voisine", "Annuler sans info", "Rester dehors sans choix", "Reporter à l'année suivante sans avis"], "Aller dans la salle voisine"),
        ]);
      },
      () => {
        let fr = `Horaires bus ligne ${20 + (i % 9)} – ${city}\n\nArrêt Marché → Gare\nDéparts en semaine : ${hour}:00 · ${hour}:20 · ${hour}:40\nSamedi : un bus toutes les 30 minutes de 8 h à 20 h\nDimanche : pas de service\nTicket : ${price} € (carte ou espèces chez le chauffeur)\n\nCorrespondance possible à la gare vers le tram. En cas de grève, consultez l'application ou l'affiche en gare. Animaux dans un sac uniquement.`;
        let en = `Bus timetable line ${20 + (i % 9)} – ${city}\n\nStop Market → Station\nWeekday departures: ${hour}:00 · ${hour}:20 · ${hour}:40\nSaturday: a bus every 30 minutes from 8:00 to 20:00\nSunday: no service\nTicket: €${price.replace(",", ".")} (card or cash with the driver)\n\nConnection possible at the station to the tram. In case of a strike, check the app or the station poster. Pets in a bag only.`;
        ({ fr, en } = padToMin(fr, en, 100, 180, i + 4));
        return article("A1", `Horaires bus ${n}`, "DELF A1 · Compréhension écrite · Tableau", fr, en, [
          q("Y a-t-il des bus le dimanche ?", "Are there buses on Sunday?", ["Non, pas de service", "Oui, chaque minute", "Seulement à minuit", "Non-stop"], "Non, pas de service"),
          q("Combien coûte un ticket ?", "How much is a ticket?", [`${price} €`, "0 €", "50 €", "Seulement avec carte or"], `${price} €`),
        ]);
      },
      () => {
        let fr = `Petite annonce – Appartement à ${city}\n\nÀ louer près du ${place} : 2 pièces, cuisine équipée, salle de bain, balcon. Loyer ${rent} € + charges. Libre à partir du ${day}. Visites le week-end sur rendez-vous.\n\nIdéal pour étudiant(e) ou jeune actif. Pas d'animaux. Non-fumeur apprécié. Contact : 06 ${String(10 + (i % 80)).padStart(2, "0")} ${String(20 + i).padStart(2, "0")} ${String(30 + (i % 50)).padStart(2, "0")} ${String(40 + (i % 40)).padStart(2, "0")}. Merci d'envoyer un message avec vos disponibilités.`;
        let en = `Short ad – Apartment in ${city}\n\nFor rent near the ${place}: 2 rooms, fitted kitchen, bathroom, balcony. Rent €${rent} + charges. Available from ${day}. Weekend viewings by appointment.\n\nIdeal for a student or young professional. No pets. Non-smoker preferred. Contact: 06 ${String(10 + (i % 80)).padStart(2, "0")} ${String(20 + i).padStart(2, "0")} ${String(30 + (i % 50)).padStart(2, "0")} ${String(40 + (i % 40)).padStart(2, "0")}. Please send a message with your availability.`;
        ({ fr, en } = padToMin(fr, en, 100, 180, i + 5));
        return article("A1", `Annonce logement ${n}`, "DELF A1 · Compréhension écrite · Annonce", fr, en, [
          q("Qu'est-ce qui n'est pas autorisé ?", "What is not allowed?", ["Les animaux", "La cuisine", "Le balcon", "Payer le loyer"], "Les animaux"),
          q("Où se trouve l'appartement ?", "Where is the apartment?", [`Près du ${place} à ${city}`, "Seulement à l'étranger", "Sans adresse", "Dans un bus"], `Près du ${place} à ${city}`),
        ]);
      },
    ];
    const a = templates[i % templates.length]();
    assertRange("A1", a.title, a.passage);
    out.push(a);
  }
  return out;
}

/* ─── A2: 250+ — email, notices, travel, short news, simple stories ─── */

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
    const extras = longExtras(city, name, "la vie quotidienne", "everyday life", i);

    const templates = [
      () => {
        const baseFr = [
          `Objet : report de rendez-vous`,
          `Bonjour ${name2},\n\nje dois malheureusement déplacer notre rendez-vous du ${day}. J'ai un rendez-vous médical important le matin. Pouvons-nous nous voir le ${pick(DAYS, i + 3)} suivant à ${hour} h 30 au ${place} de ${city} ? J'apporterai les documents et j'expliquerai tout sur place.`,
          `Si le nouvel horaire ne vous convient pas, proposez-moi deux autres créneaux. Je répondrai encore aujourd'hui. Merci d'avance pour votre compréhension.\n\nCordialement,\n${name}`,
        ];
        const baseEn = [
          `Subject: Rescheduling`,
          `Hello ${name2},\n\nI unfortunately have to move our appointment on ${day}. I have an important medical appointment in the morning. Can we meet the following ${pick(DAYS, i + 3)} at ${hour}:30 at the ${place} in ${city}? I will bring the documents and explain everything on site.`,
          `If the new time does not work, please suggest two other slots. I will reply today. Thank you in advance for your understanding.\n\nKind regards,\n${name}`,
        ];
        const { fr, en } = compose(baseFr, baseEn, extras.fr.slice(0, 6), extras.en.slice(0, 6), 250, 400, i);
        return article("A2", `E-mail rendez-vous ${n}`, "DELF A2 · Compréhension écrite · E-mail", fr, en, [
          q("Que souhaite la personne qui écrit ?", "What does the writer want?", ["Déplacer le rendez-vous", "Ne plus jamais écrire", "Partir en vacances seulement", "Cacher le lieu"], "Déplacer le rendez-vous"),
          q("Qu'apportera-t-elle ?", "What will she bring?", ["Les documents", "Rien", "Seulement du café", "Une voiture"], "Les documents"),
        ]);
      },
      () => {
        const baseFr = [
          `Information de la régie – ${city}`,
          `Chères locataires, chers locataires,\n\nle ${10 + (i % 17)} du mois prochain, des techniciens vérifieront le chauffage dans tous les logements entre 9 h et 12 h. Merci d'être présents ou de déposer la clé au bureau du rez-de-chaussée. L'intervention dure environ 20 minutes par appartement et est gratuite.`,
          `Veuillez dégager les radiateurs et garder les animaux dans une autre pièce pendant le contrôle. Pour toute question, contactez-nous par téléphone ou par e-mail.\n\nCordialement,\nLa régie de ${city}`,
        ];
        const baseEn = [
          `Notice from building management – ${city}`,
          `Dear tenants,\n\non the ${10 + (i % 17)}th of next month, technicians will check the heating in all apartments between 9:00 and 12:00. Please be present or leave the key at the ground-floor office. The visit lasts about 20 minutes per apartment and is free.`,
          `Please clear the radiators and keep pets in another room during the check. For questions, contact us by phone or email.\n\nKind regards,\nBuilding management of ${city}`,
        ];
        const { fr, en } = compose(baseFr, baseEn, extras.fr.slice(0, 6), extras.en.slice(0, 6), 250, 400, i + 1);
        return article("A2", `Avis chauffage ${n}`, "DELF A2 · Compréhension écrite · Avis", fr, en, [
          q("Que va-t-on vérifier ?", "What will be checked?", ["Le chauffage", "Internet", "Les vélos", "Rien"], "Le chauffage"),
          q("Combien de temps dure l'intervention ?", "How long does the visit take?", ["Environ 20 minutes", "Deux jours", "Une seconde", "Un an"], "Environ 20 minutes"),
        ]);
      },
      () => {
        const baseFr = [
          `Infos voyage – week-end à ${city}`,
          `Vous partez à ${city} ? Voici l'essentiel. La gare centrale est reliée au centre par le tram toutes les dix minutes. Un billet journée coûte moins cher que deux tickets simples si vous faites plusieurs trajets.`,
          `Le ${place} ouvre de 10 h à 18 h. Emportez une bouteille d'eau et consultez la météo : le vent peut être fort près du fleuve. Des consignes à bagages se trouvent près de la sortie nord.`,
          `Pour dormir, réservez tôt le week-end. Les restaurants autour du marché proposent des menus à midi. Si vous continuez vers ${city2}, comptez environ deux heures de train selon les horaires.`,
        ];
        const baseEn = [
          `Travel info – weekend in ${city}`,
          `Going to ${city}? Here are the essentials. The central station links to the center by tram every ten minutes. A day pass costs less than two single tickets if you make several trips.`,
          `The ${place} is open from 10:00 to 18:00. Bring a water bottle and check the weather: wind can be strong near the river. Left-luggage lockers are near the north exit.`,
          `For lodging, book early on weekends. Restaurants around the market offer lunch menus. If you continue to ${city2}, allow about two hours by train depending on the timetable.`,
        ];
        const { fr, en } = compose(baseFr, baseEn, extras.fr.slice(0, 5), extras.en.slice(0, 5), 250, 400, i + 2);
        return article("A2", `Infos voyage ${n}`, "DELF A2 · Compréhension écrite · Voyage", fr, en, [
          q("Comment rejoindre le centre depuis la gare ?", "How to reach the center from the station?", ["En tram toutes les dix minutes", "Seulement à pied en une journée", "Uniquement en avion", "Impossible"], "En tram toutes les dix minutes"),
          q("Quand le lieu culturel est-il ouvert ?", "When is the cultural place open?", ["De 10 h à 18 h", "Seulement la nuit", "Jamais", "Uniquement à Noël"], "De 10 h à 18 h"),
        ]);
      },
      () => {
        const baseFr = [
          `Brève – ${city}`,
          `Ce week-end, un nouveau centre de quartier ouvre à ${city} près du ${place}. On y trouve une salle de lecture, une salle de cours et un petit café. L'entrée est libre. Le jour de l'ouverture, de 10 h à 16 h, des bénévoles proposent de courtes visites.`,
          `La ville souhaite renforcer les lieux de rencontre et offrir des cours de langue ainsi que des permanences d'aide. Des projets semblables existent déjà à ${city2}. Les intéressés peuvent s'inscrire en ligne.`,
        ];
        const baseEn = [
          `Short news – ${city}`,
          `This weekend a new neighborhood center opens in ${city} near the ${place}. There is a reading room, a course room and a small café. Entry is free. On opening day from 10:00 to 16:00 volunteers offer short tours.`,
          `The city wants to strengthen meeting places and offer language courses as well as advice sessions. Similar projects already exist in ${city2}. Interested people can register online.`,
        ];
        const { fr, en } = compose(baseFr, baseEn, extras.fr.slice(0, 6), extras.en.slice(0, 6), 250, 400, i + 3);
        return article("A2", `Brève centre ${n}`, "DELF A2 · Compréhension écrite · Brève", fr, en, [
          q("L'entrée est-elle payante ?", "Is entry paid?", ["Non, elle est libre", "Oui, 50 euros", "Seulement avec un billet d'avion", "Inconnue et chère"], "Non, elle est libre"),
          q("Quand y a-t-il des visites ?", "When are there tours?", ["Le jour de l'ouverture, 10 h–16 h", "Jamais", "Seulement à minuit", "Seulement en ligne"], "Le jour de l'ouverture, 10 h–16 h"),
        ]);
      },
      () => {
        const baseFr = [
          `Petite histoire : la journée de ${name}`,
          `${name} habite à ${city}. Hier, ${name} a décidé de changer un peu sa routine. Le matin, après un café, ${name} est allé(e) au ${place} pour rendre un livre et en emprunter deux autres. Sur le chemin, ${name} a rencontré ${name2}, un(e) ami(e) d'enfance.`,
          `Ils ont parlé longtemps sur un banc. ${name2} part bientôt à ${city2} pour un stage. ${name} était un peu triste, mais content(e) pour son ami(e). L'après-midi, ${name} a préparé une simple recette et a écrit une carte postale.`,
          `Le soir, ${name} a regardé un film en français avec les sous-titres pour s'entraîner. Avant de dormir, ${name} a noté trois mots nouveaux dans un cahier. « Demain, je recommence », a murmuré ${name}.`,
        ];
        const baseEn = [
          `Simple story: ${name}’s day`,
          `${name} lives in ${city}. Yesterday ${name} decided to change the routine a little. In the morning, after coffee, ${name} went to the ${place} to return a book and borrow two others. On the way, ${name} met ${name2}, a childhood friend.`,
          `They talked for a long time on a bench. ${name2} is soon leaving for ${city2} for an internship. ${name} was a little sad, but happy for the friend. In the afternoon, ${name} cooked a simple recipe and wrote a postcard.`,
          `In the evening, ${name} watched a French film with subtitles to practice. Before sleep, ${name} wrote three new words in a notebook. “Tomorrow I start again,” ${name} whispered.`,
        ];
        const { fr, en } = compose(baseFr, baseEn, extras.fr.slice(0, 5), extras.en.slice(0, 5), 250, 400, i + 4);
        return article("A2", `Histoire ${name} ${n}`, "DELF A2 · Compréhension écrite · Histoire", fr, en, [
          q(`Pourquoi ${name2} part-il/elle ?`, `Why is ${name2} leaving?`, ["Pour un stage", "Pour toujours sans raison", "Pour fermer la bibliothèque", "Pour interdire les films"], "Pour un stage"),
          q("Que fait ${name} avant de dormir ?", "What does ${name} do before sleep?", ["Note trois mots nouveaux", "Détruit le cahier", "Part à ${city2} immédiatement", "Rien du tout"], "Note trois mots nouveaux"),
        ]);
      },
    ];
    const a = templates[i % templates.length]();
    assertRange("A2", a.title, a.passage);
    out.push(a);
  }
  return out;
}

/* ─── B1: 600+ — news, blogs, interviews, opinion ─── */

function buildB1() {
  const out = [];
  const topics = [
    ["le télétravail", "remote work", "moins de trajets", "fewer commutes", "moins de rencontres spontanées", "fewer spontaneous meetings"],
    ["les transports en commun", "public transport", "des tickets plus abordables", "more affordable tickets", "des retards occasionnels", "occasional delays"],
    ["les bibliothèques de quartier", "neighborhood libraries", "des ateliers gratuits", "free workshops", "parfois peu de places", "sometimes few seats"],
    ["les jardins partagés", "community gardens", "des légumes plus frais", "fresher vegetables", "des listes d'attente", "waiting lists"],
    ["la formation continue", "continuing training", "de nouvelles chances professionnelles", "new career chances", "des cours du soir après le travail", "evening classes after work"],
  ];

  for (let i = 0; i < PER_LEVEL; i++) {
    const [tFr, tEn, proFr, proEn, conFr, conEn] = topics[i % topics.length];
    const name = pick(NAMES, i + 4);
    const name2 = pick(NAMES, i + 14);
    const city = pick(CITIES, i + 2);
    const place = pick(PLACES, i + 4);
    const day = pick(DAYS, i);
    const n = i + 1;
    const extras = longExtras(city, name, tFr, tEn, i);
    const more = longExtras(city, name2, tFr, tEn, i + 7);

    const templates = [
      () => {
        const baseFr = [
          `Blog : pourquoi ${tFr} passionne ${city}`,
          `Depuis des mois, les lecteurs commentent mes notes sur ${tFr}. Beaucoup saluent ${proFr} ; d'autres s'irritent de ${conFr}. La semaine dernière, j'ai recueilli dix témoignages autour du ${place}.`,
          `${name} travaille trois jours à domicile et deux jours au bureau. « Je gagne du temps et je me concentre mieux », dit-elle. En même temps, la pause-café manque. Ce mélange de gain et de perte revient sans cesse.`,
          `La ville examine si des lieux publics — bibliothèques, cafés, tables de travail — peuvent mieux servir le travail hybride. Le succès dépend du Wi-Fi, des horaires et de règles claires.`,
          `Mon bilan : ${tFr.charAt(0).toUpperCase() + tFr.slice(1)} n'est pas une solution miracle. Qui peut travailler avec souplesse doit gérer avantages et inconvénients — et voir le ${place} comme un complément, non comme un remplacement total.`,
        ];
        const baseEn = [
          `Blog: why ${tEn} fascinates ${city}`,
          `For months readers have commented on my notes about ${tEn}. Many praise ${proEn}; others are annoyed by ${conEn}. Last week I collected ten testimonies around the ${place}.`,
          `${name} works three days from home and two in the office. “I save time and focus better,” she says. At the same time the coffee break is missing. This mix of gain and loss keeps returning.`,
          `The city is checking whether public places—libraries, cafés, work tables—can better serve hybrid work. Success depends on Wi‑Fi, hours and clear rules.`,
          `My takeaway: ${tEn.charAt(0).toUpperCase() + tEn.slice(1)} is no miracle cure. Those who can work flexibly should manage pros and cons—and see the ${place} as a complement, not a total replacement.`,
        ];
        const { fr, en } = compose(baseFr, baseEn, [...extras.fr, ...more.fr], [...extras.en, ...more.en], 600, 900, i);
        return article("B1", `Blog ${tFr} ${n}`, "DELF B1 · Compréhension écrite · Blog", fr, en, [
          q("Que saluent beaucoup de lecteurs ?", "What do many readers praise?", [proFr.charAt(0).toUpperCase() + proFr.slice(1), "Des impôts plus élevés", "Des trajets plus longs", "Aucun Wi-Fi"], proFr.charAt(0).toUpperCase() + proFr.slice(1)),
          q("Quel est le bilan du billet ?", "What is the post’s conclusion?", [`${tFr.charAt(0).toUpperCase() + tFr.slice(1)} n'est pas une solution miracle`, "Tout interdire", "Vivre seulement en ligne", `Fermer le ${place}`], `${tFr.charAt(0).toUpperCase() + tFr.slice(1)} n'est pas une solution miracle`),
        ]);
      },
      () => {
        const baseFr = [
          `Reportage – ${city}`,
          `La ville de ${city} a présenté le ${day} un nouveau dossier d'information sur ${tFr}. La maire ${name} a parlé d'améliorations concrètes au quotidien, tout en nommant des questions ouvertes sur le financement.`,
          `Le plan prévoit plus de permanences au ${place}, des formulaires en ligne plus clairs et un court bilan mensuel pour le public. Des élus de l'opposition réclament des chiffres engageants plutôt que des promesses générales.`,
          `L'association « Parler clair ${city} » salue la direction prise, mais met en garde contre ${conFr}. Son porte-parole ${name2} : « Sans évaluation après six mois, tout reste du marketing. »`,
          `Dès la semaine prochaine, les habitants pourront donner leur avis en ligne. La ville veut intégrer ces retours dans la deuxième phase de planification.`,
        ];
        const baseEn = [
          `News report – ${city}`,
          `On ${day} the city of ${city} presented a new information pack on ${tEn}. Mayor ${name} spoke of tangible everyday improvements while naming open funding questions.`,
          `The plan includes more advice sessions at the ${place}, clearer online forms and a short monthly public review. Opposition councilors demand binding figures rather than general promises.`,
          `The association “Speak clearly ${city}” welcomes the direction but warns about ${conEn}. Spokesperson ${name2}: “Without an evaluation after six months, everything stays marketing.”`,
          `From next week residents can give feedback online. The city wants to include these responses in the second planning phase.`,
        ];
        const { fr, en } = compose(baseFr, baseEn, [...extras.fr, ...more.fr], [...extras.en, ...more.en], 600, 900, i + 2);
        return article("B1", `Reportage ${n}`, "DELF B1 · Compréhension écrite · Reportage", fr, en, [
          q("Que prévoit le plan ?", "What does the plan include?", ["Plus de permanences, formulaires plus clairs, bilan mensuel", "Seulement des interdictions", "Aucune information", "Dissoudre le conseil"], "Plus de permanences, formulaires plus clairs, bilan mensuel"),
          q("Que demande l'association ?", "What does the association demand?", ["Une évaluation après six mois", "Une fermeture immédiate", "Aucun chiffre", "Seulement du marketing"], "Une évaluation après six mois"),
        ]);
      },
      () => {
        const baseFr = [
          `Interview : ${name} à propos de ${tFr}`,
          `Rédaction : Madame ${name}, vous conseillez depuis des années des habitants de ${city}. Que entendez-vous le plus souvent au sujet de ${tFr} ?`,
          `${name} : Beaucoup saluent ${proFr}. En même temps, ils parlent de ${conFr}. Les deux sont réels — et doivent entrer dans un débat honnête.`,
          `Rédaction : Que devrait changer la ville en premier ?`,
          `${name} : Des informations compréhensibles et des interlocuteurs joignables au ${place}. La technique ne suffit pas si personne n'explique les formulaires.`,
          `Rédaction : Votre conseil aux citoyens ?`,
          `${name} : Posez des questions, notez les délais et partagez vos expériences. Qui est informé tôt gagne du temps et de la sérénité. Le ${day}, nous ouvrons d'ailleurs une permanence.`,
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
        const { fr, en } = compose(baseFr, baseEn, [...extras.fr, ...more.fr], [...extras.en, ...more.en], 600, 900, i + 3);
        return article("B1", `Interview ${n}`, "DELF B1 · Compréhension écrite · Interview", fr, en, [
          q("Selon l'interview, qu'est-ce qui ne suffit pas seul ?", "According to the interview, what alone is not enough?", ["La technique", "Les interlocuteurs", "Les informations claires", "Les permanences"], "La technique"),
          q("Quand ouvre la permanence ?", "When does the consultation open?", [`Le ${day}`, "Jamais", "Seulement en ligne sans horaire", "Dans dix ans"], `Le ${day}`),
        ]);
      },
      () => {
        const baseFr = [
          `Tribune : pour un débat plus clair sur ${tFr}`,
          `À ${city}, ${tFr} polarise. Certains y voient surtout ${proFr} ; d'autres insistent sur ${conFr}. Les deux camps ont des arguments, mais le débat gagne à rester précis.`,
          `Je propose trois règles simples. D'abord, citer des sources. Ensuite, distinguer le vécu personnel des tendances générales. Enfin, accepter que des solutions partielles valent mieux qu'un refus total.`,
          `${name2} m'écrivait récemment que les décisions se prennent trop loin du ${place}. C'est une critique utile : la proximité compte autant que les grands principes.`,
          `Sans confiance, aucune réforme ne tient. Avec de la méthode, ${tFr} peut devenir un chantier collectif plutôt qu'un champ de bataille.`,
        ];
        const baseEn = [
          `Opinion: for a clearer debate on ${tEn}`,
          `In ${city}, ${tEn} polarizes. Some mainly see ${proEn}; others stress ${conEn}. Both sides have arguments, but debate gains from staying precise.`,
          `I propose three simple rules. First, cite sources. Next, distinguish personal experience from general trends. Finally, accept that partial solutions beat total refusal.`,
          `${name2} wrote to me recently that decisions are taken too far from the ${place}. That is a useful critique: proximity matters as much as big principles.`,
          `Without trust, no reform holds. With method, ${tEn} can become a collective project rather than a battlefield.`,
        ];
        const { fr, en } = compose(baseFr, baseEn, [...extras.fr, ...more.fr], [...extras.en, ...more.en], 600, 900, i + 4);
        return article("B1", `Tribune ${n}`, "DELF B1 · Compréhension écrite · Opinion", fr, en, [
          q("Quelle est la première règle proposée ?", "What is the first proposed rule?", ["Citer des sources", "Refuser tout débat", "Ignorer les tendances", "Interdire le ${place}"], "Citer des sources"),
          q("Sans quoi aucune réforme ne tient ?", "Without what does no reform hold?", ["Sans confiance", "Sans polarisation", "Sans refus total", "Sans champ de bataille"], "Sans confiance"),
        ]);
      },
    ];
    const a = templates[i % templates.length]();
    assertRange("B1", a.title, a.passage);
    out.push(a);
  }
  return out;
}

/* ─── B2: 1000+ — press reviews, popular science, columns, social issues ─── */

function buildB2() {
  const out = [];
  const themes = [
    { fr: "le tourisme durable", en: "sustainable tourism", askFr: "des certifications plus transparentes", askEn: "more transparent certifications", riskFr: "le greenwashing", riskEn: "greenwashing" },
    { fr: "l'éducation numérique", en: "digital education", askFr: "des programmes de soutien ciblés", askEn: "targeted support programs", riskFr: "une fracture numérique croissante", riskEn: "a growing digital divide" },
    { fr: "la végétalisation urbaine", en: "urban greening", askFr: "des plans d'entretien durables", askEn: "lasting maintenance plans", riskFr: "des conflits d'usage de l'espace", riskEn: "land-use conflicts" },
    { fr: "le gaspillage alimentaire", en: "food waste", askFr: "des règles et des incitations claires", askEn: "clear rules and incentives", riskFr: "des appels sans effet", riskEn: "appeals without effect" },
    { fr: "la pénurie de compétences", en: "skills shortages", askFr: "une reconnaissance plus rapide des diplômes", askEn: "faster recognition of qualifications", riskFr: "des retards bureaucratiques", riskEn: "bureaucratic delays" },
  ];

  for (let i = 0; i < PER_LEVEL; i++) {
    const theme = themes[i % themes.length];
    const city = pick(CITIES, i);
    const name = pick(NAMES, i + 6);
    const name2 = pick(NAMES, i + 16);
    const place = pick(PLACES, i + 2);
    const n = i + 1;
    const extras = longExtras(city, name, theme.fr, theme.en, i);
    const acad = academicExtras(city, name2, theme.fr, theme.en, i + 3);

    const templates = [
      () => {
        const baseFr = [
          `${theme.fr.charAt(0).toUpperCase() + theme.fr.slice(1)} : ce que ${city} doit trancher`,
          `À ${city}, ${theme.fr} est passé du sujet secondaire au débat permanent. Hôtels, écoles, entreprises et associations argumentent avec des chiffres — et avec des récits. Une promenade près du ${place} montre à quel point l'idéal et le quotidien se touchent.`,
          `Les partisans citent des progrès mesurables. ${name}, qui coordonne un petit projet, parle d'« années d'apprentissage » plutôt que de solutions finies.`,
          `Les sceptiques mettent en garde contre ${theme.riskFr}. Sans contrôle, labels et slogans détruisent la confiance. Plusieurs groupes au conseil demandent donc ${theme.askFr}.`,
          `${name2}, côté administration, insiste : « Il nous faut des bilans intermédiaires qui montrent aussi ce qui ne marche pas. »`,
        ];
        const baseEn = [
          `${theme.en.charAt(0).toUpperCase() + theme.en.slice(1)}: what ${city} must decide`,
          `In ${city}, ${theme.en} moved from a side issue to a permanent debate. Hotels, schools, businesses and associations argue with figures—and with stories. A walk near the ${place} shows how close ideals and everyday life are.`,
          `Supporters cite measurable progress. ${name}, who coordinates a small project, speaks of “learning years” rather than finished solutions.`,
          `Skeptics warn about ${theme.riskEn}. Without oversight, labels and slogans destroy trust. Several groups on the council therefore demand ${theme.askEn}.`,
          `${name2}, on the administration side, insists: “We need interim reviews that also show what does not work.”`,
        ];
        const { fr, en } = compose(baseFr, baseEn, [...extras.fr, ...acad.fr], [...extras.en, ...acad.en], 1000, 1400, i);
        return article("B2", `Article presse ${n}`, "DALF B2 · Compréhension écrite · Presse", fr, en, [
          q("Que demandent des groupes au conseil ?", "What do council groups demand?", [theme.askFr.charAt(0).toUpperCase() + theme.askFr.slice(1), "Moins d'information", "L'interdiction immédiate de tout projet", "Aucun critère"], theme.askFr.charAt(0).toUpperCase() + theme.askFr.slice(1)),
          q("Contre quoi mettent en garde les sceptiques ?", "What do skeptics warn about?", [theme.riskFr.charAt(0).toUpperCase() + theme.riskFr.slice(1), "Trop de bilans", "Trop de chiffres clairs", "Trop de transparence"], theme.riskFr.charAt(0).toUpperCase() + theme.riskFr.slice(1)),
        ]);
      },
      () => {
        const baseFr = [
          `Sciences pour tous : ce que disent vraiment les études sur ${theme.fr}`,
          `Dans la vulgarisation, le message se réduit parfois à : « Il en faut plus — et tout s'améliore. » La recherche sur ${theme.fr} est plus sobre. Les méta-analyses montrent des effets modérés, très dépendants du contexte.`,
          `À ${city}, l'équipe de ${name} teste depuis deux ans des mesures progressives. Premiers résultats : information plus incitation fonctionne mieux que l'information seule. Les interdictions sans alternative créent des contournements.`,
          `${name2} recommande des points d'évaluation à six et douze mois. Un second constat concerne l'inégalité : les offres atteignent plus souvent ceux qui ont du temps, de la formation et un accès au réseau. Sans ${theme.askFr}, ${theme.riskFr} risque d'élargir les écarts.`,
        ];
        const baseEn = [
          `Popular science: what studies on ${theme.en} really say`,
          `In popular writing the message sometimes shrinks to: “More of it—and everything improves.” Research on ${theme.en} is soberer. Meta-analyses show moderate effects, highly context-dependent.`,
          `In ${city}, ${name}’s team has tested staged measures for two years. Early results: information plus incentive works better than information alone. Bans without alternatives create workarounds.`,
          `${name2} recommends evaluation points at six and twelve months. A second finding concerns inequality: offers more often reach those with time, training and network access. Without ${theme.askEn}, ${theme.riskEn} risks widening gaps.`,
        ];
        const { fr, en } = compose(baseFr, baseEn, [...extras.fr, ...acad.fr], [...extras.en, ...acad.en], 1000, 1400, i + 5);
        return article("B2", `Vulgarisation ${n}`, "DALF B2 · Compréhension écrite · Vulgarisation", fr, en, [
          q("Qu'est-ce qui fonctionne mieux selon le texte ?", "What works better according to the text?", ["Information plus incitation", "Information seule", "Interdictions seules", "Aucune mesure"], "Information plus incitation"),
          q("Quand évaluer ?", "When to evaluate?", ["À six et douze mois", "Seulement après trois jours", "Jamais", "Uniquement avant le début"], "À six et douze mois"),
        ]);
      },
      () => {
        const baseFr = [
          `Chronique : le long chemin derrière le mot-clé`,
          `Chaque année, les médias redécouvrent ${theme.fr} — comme si le sujet datait d'hier. À ${city}, les praticiens connaissent le cycle : enthousiasme, dossiers de subvention, bilans décevants, puis silence.`,
          `Je ne plaide pas pour le cynisme. Je plaide pour le métier. Exiger ${theme.askFr}, c'est aussi dire qui contrôle, qui paie et qui assume l'échec.`,
          `${name} résume : « Moins d'histoires de héros, plus de mardis matin. » Autrement dit : le travail peu glamour entre réunions, tableaux et appels.`,
          `Si ${city} veut éviter ${theme.riskFr}, l'enthousiasme ne suffit pas. Il faut des routines de vérification. Cela paraît sec. C'est la vraie nouveauté.`,
        ];
        const baseEn = [
          `Column: the long road behind the buzzword`,
          `Every year media rediscover ${theme.en}—as if the topic dated from yesterday. In ${city}, practitioners know the cycle: enthusiasm, grant files, disappointing reviews, then silence.`,
          `I am not arguing for cynicism. I am arguing for craft. Demanding ${theme.askEn} also means saying who checks, who pays and who owns failure.`,
          `${name} sums up: “Fewer hero stories, more Tuesday mornings.” Meaning: the unglamorous work between meetings, spreadsheets and calls.`,
          `If ${city} wants to avoid ${theme.riskEn}, enthusiasm is not enough. It needs routines of review. That sounds dry. It is the real novelty.`,
        ];
        const { fr, en } = compose(baseFr, baseEn, [...extras.fr, ...acad.fr], [...extras.en, ...acad.en], 1000, 1400, i + 7);
        return article("B2", `Chronique ${n}`, "DALF B2 · Compréhension écrite · Chronique", fr, en, [
          q("Pour quoi plaide la chronique ?", "What does the column argue for?", ["Le métier et la vérification", "Seulement les mots-clés", "Le cynisme comme idéal", "Le silence sans bilans"], "Le métier et la vérification"),
          q("Que signifie « mardis matin » ?", "What does “Tuesday mornings” mean?", ["Le travail peu glamour du quotidien", "Seulement les fêtes", "L'enthousiasme médiatique", "Écrire des hashtags"], "Le travail peu glamour du quotidien"),
        ]);
      },
      () => {
        const baseFr = [
          `Dossier société : ${theme.fr} et la question du « pour qui »`,
          `Derrière les moyennes se cachent des trajectoires différentes. À ${city}, les enquêtes de terrain près du ${place} montrent que ${theme.fr} n'atteint pas tous les groupes de la même façon.`,
          `${name} documente des ménages qui gagnent du temps ; ${name2} rencontre des personnes exclues faute d'information ou de transport. Le débat public oublie souvent ce décalage.`,
          `Sans ${theme.askFr}, le risque de ${theme.riskFr} n'est pas seulement technique : il est social. Une politique crédible commence par nommer les perdants potentiels et prévoir des compensations.`,
        ];
        const baseEn = [
          `Social issues feature: ${theme.en} and the “for whom” question`,
          `Behind averages hide different trajectories. In ${city}, field surveys near the ${place} show that ${theme.en} does not reach all groups equally.`,
          `${name} documents households that gain time; ${name2} meets people excluded for lack of information or transport. Public debate often forgets this gap.`,
          `Without ${theme.askEn}, the risk of ${theme.riskEn} is not only technical: it is social. Credible policy starts by naming potential losers and planning compensation.`,
        ];
        const { fr, en } = compose(baseFr, baseEn, [...extras.fr, ...acad.fr], [...extras.en, ...acad.en], 1000, 1400, i + 9);
        return article("B2", `Dossier société ${n}`, "DALF B2 · Compréhension écrite · Société", fr, en, [
          q("Que montrent les enquêtes de terrain ?", "What do field surveys show?", [`Que ${theme.fr} n'atteint pas tous les groupes également`, "Que tout le monde gagne pareil", "Qu'il n'y a aucun exclu", "Que le débat est inutile"], `Que ${theme.fr} n'atteint pas tous les groupes également`),
          q("Par quoi commence une politique crédible ?", "What does credible policy start with?", ["Nommer les perdants potentiels et prévoir des compensations", "Cacher les écarts", "Ignorer le transport", "Supprimer l'évaluation"], "Nommer les perdants potentiels et prévoir des compensations"),
        ]);
      },
    ];
    const a = templates[i % templates.length]();
    assertRange("B2", a.title, a.passage);
    out.push(a);
  }
  return out;
}

/* ─── C1: 1000–1800 — in-depth, popular academic, literary, reviews ─── */

function buildC1() {
  const out = [];
  const themes = [
    ["la mobilité urbaine", "urban mobility"],
    ["la communication scientifique", "science communication"],
    ["la politique du logement", "housing policy"],
    ["l'approvisionnement énergétique", "energy supply"],
    ["le vieillissement démographique", "demographic ageing"],
  ];

  for (let i = 0; i < PER_LEVEL; i++) {
    const [topicFr, topicEn] = themes[i % themes.length];
    const city = pick(CITIES, i + 8);
    const name = pick(NAMES, i + 10);
    const name2 = pick(NAMES, i + 20);
    const place = pick(PLACES, i + 3);
    const n = i + 1;
    const extras = academicExtras(city, name, topicFr, topicEn, i);
    const more = longExtras(city, name2, topicFr, topicEn, i + 9);
    const lit = literaryExtras(name, topicFr, topicEn, i + 2);

    const templates = [
      () => {
        const baseFr = [
          `Grand reportage : ${topicFr} en coulisses à ${city}`,
          `Sept heures du matin au ${place} : relève d'équipes, chiffres sur les écrans, consignes brèves. Qui ne connaît ${topicFr} que par les discours du dimanche rencontre ici la matérialité des plannings et des contrats de maintenance.`,
          `${name} coordonne depuis douze ans. Elle décrit les progrès sans pathos et les goulets sans dramatisation. « Il nous faut des objectifs intermédiaires fiables », dit-elle.`,
          `Avec ${name2}, côté société civile, un autre ton apparaît : méfiance envers des indicateurs qui occultent les coûts sociaux. Le reportage place les deux perspectives côte à côte.`,
          `Le soir, en réunion publique, la friction démocratique se montre : qui paie, qui gagne, qui attend ? Les questions sont anciennes ; l'urgence est nouvelle.`,
        ];
        const baseEn = [
          `In-depth report: ${topicEn} behind the scenes in ${city}`,
          `Seven in the morning at the ${place}: shift change, numbers on screens, brief instructions. Anyone who knows ${topicEn} only from Sunday speeches meets here the materiality of schedules and maintenance contracts.`,
          `${name} has coordinated for twelve years. She describes progress without pathos and bottlenecks without dramatization. “We need reliable interim goals,” she says.`,
          `With ${name2} from civil society another tone appears: distrust of indicators that hide social costs. The report places both perspectives side by side.`,
          `In the evening at a public meeting, democratic friction shows: who pays, who gains, who waits? The questions are old; the urgency is new.`,
        ];
        const { fr, en } = compose(baseFr, baseEn, [...extras.fr, ...more.fr], [...extras.en, ...more.en], 1000, 1800, i);
        return article("C1", `Grand reportage ${n}`, "DALF C1 · Compréhension écrite · Reportage", fr, en, [
          q("De quoi l'équipe a-t-elle besoin selon la coordination ?", "According to coordination, what does the team need?", ["Des objectifs intermédiaires fiables", "Seulement des discours du dimanche", "Aucune priorité", "Moins de lisibilité"], "Des objectifs intermédiaires fiables"),
          q("De quoi se méfie la société civile ?", "What does civil society distrust?", ["Des indicateurs qui occultent les coûts sociaux", "Des réunions publiques", "Des objectifs intermédiaires", "Des plannings"], "Des indicateurs qui occultent les coûts sociaux"),
        ]);
      },
      () => {
        const baseFr = [
          `Essai de vulgarisation savante : gouverner ${topicFr}`,
          `Le débat sur ${topicFr} à ${city} est intense, mais la clarté analytique ne suit pas toujours le volume médiatique. Ce texte ordonne indices empiriques, arrangements institutionnels et conflits normatifs.`,
          `Point de départ : les interdictions isolées sont moins efficaces qu'une politique combinant incitations et infrastructures. ${name} le montre à partir de données administratives.`,
          `Les réformes rencontrent aussi des résistances dès que des privilèges sont remis en cause. ${name2} plaide pour une pondération transparente et des objectifs intermédiaires évaluables, sans politique purement symbolique.`,
        ];
        const baseEn = [
          `Popular academic essay: governing ${topicEn}`,
          `The debate on ${topicEn} in ${city} is intense, but analytical clarity does not always match media volume. This text orders empirical cues, institutional arrangements and normative conflicts.`,
          `Starting point: isolated bans are less effective than policy combining incentives and infrastructure. ${name} shows this from administrative data.`,
          `Reforms also meet resistance when privileges are questioned. ${name2} argues for transparent weighing and evaluable interim goals, without purely symbolic politics.`,
        ];
        const { fr, en } = compose(baseFr, baseEn, [...extras.fr, ...more.fr], [...extras.en, ...more.en], 1000, 1800, i + 4);
        return article("C1", `Vulgarisation savante ${n}`, "DALF C1 · Compréhension écrite · Essai", fr, en, [
          q("Qu'est-ce qui est moins efficace selon le texte ?", "According to the text, what is less effective?", ["Les interdictions isolées", "La combinaison d'incitations et d'infrastructures", "La pondération transparente", "Les objectifs évaluables"], "Les interdictions isolées"),
          q("Que défend ${name2} ?", `What does ${name2} defend?`, ["Une pondération transparente et des objectifs évaluables", "Une politique purement symbolique", "Aucune évaluation", "Des interdictions sans alternative"], "Une pondération transparente et des objectifs évaluables"),
        ]);
      },
      () => {
        const baseFr = [
          `Extrait littéraire commenté : variations sur ${topicFr}`,
          `Dans ce passage, ${topicFr} n'est pas un décor : c'est une tension qui organise le récit. ${name} observe ${city} comme un organisme qui respire trop vite.`,
          `Les phrases courtes, les silences, la fenêtre entrouverte : autant de signes d'une inquiétude moderne. Le commentaire qui suit l'extrait rappelle que la littérature peut nommer ce que les indicateurs laissent de côté.`,
          `${name2} lit ce texte comme un contrepoint aux dossiers techniques discutés près du ${place}. L'un et l'autre se complètent : précision administrative et précision sensible.`,
        ];
        const baseEn = [
          `Commented literary excerpt: variations on ${topicEn}`,
          `In this passage, ${topicEn} is not décor: it is a tension that organizes the narrative. ${name} watches ${city} like an organism breathing too fast.`,
          `Short sentences, silences, the half-open window: signs of a modern unease. The commentary after the excerpt recalls that literature can name what indicators leave aside.`,
          `${name2} reads this text as a counterpoint to technical files discussed near the ${place}. The two complement each other: administrative precision and sensitive precision.`,
        ];
        const { fr, en } = compose(baseFr, baseEn, [...lit.fr, ...extras.fr, ...more.fr], [...lit.en, ...extras.en, ...more.en], 1000, 1800, i + 6);
        return article("C1", `Extrait littéraire ${n}`, "DALF C1 · Compréhension écrite · Littérature", fr, en, [
          q("Quel rôle joue le thème dans le récit ?", "What role does the theme play in the narrative?", ["Une tension qui organise le récit", "Un simple décor", "Un tableau de bord", "Une réunion technique"], "Une tension qui organise le récit"),
          q("Que peut nommer la littérature selon le commentaire ?", "According to the commentary, what can literature name?", ["Ce que les indicateurs laissent de côté", "Seulement les chiffres", "Les contrats de maintenance", "Les horaires de bureau"], "Ce que les indicateurs laissent de côté"),
        ]);
      },
      () => {
        const baseFr = [
          `Critique longue : un ouvrage collectif sur ${topicFr}`,
          `Sous la direction de ${name}, le volume réunit sociologie, économie et urbanisme. L'ambition est de traiter ${topicFr} comme un champ de recherche, non comme un slogan.`,
          `Les études de cas sur ${city} sont solides : données ouvertes, incertitudes nommées, arbitrages politiques non maquillés. Plus faibles sont les chapitres qui comparent l'international de façon anecdotique.`,
          `L'essai de ${name2} sur l'expertise et l'opinion publique est particulièrement utile près du ${place}, où se croisent journalistes et décideurs. Au total : un livre exigeant qui aiguise les critères de jugement.`,
        ];
        const baseEn = [
          `Long review: a collective volume on ${topicEn}`,
          `Edited by ${name}, the volume brings together sociology, economics and urban studies. The ambition is to treat ${topicEn} as a research field, not a slogan.`,
          `Case studies on ${city} are solid: open data, named uncertainties, unvarnished political trade-offs. Weaker are chapters that compare internationally only anecdotally.`,
          `${name2}’s essay on expertise and public opinion is especially useful near the ${place}, where journalists and decision-makers meet. Overall: a demanding book that sharpens criteria of judgment.`,
        ];
        const { fr, en } = compose(baseFr, baseEn, [...extras.fr, ...more.fr], [...extras.en, ...more.en], 1000, 1800, i + 8);
        return article("C1", `Critique longue ${n}`, "DALF C1 · Compréhension écrite · Critique", fr, en, [
          q("Où le volume est-il particulièrement solide ?", "Where is the volume especially solid?", [`Dans les études de cas sur ${city}`, "Dans les anecdotes internationales seulement", "Dans l'absence de données", "Dans les slogans"], `Dans les études de cas sur ${city}`),
          q("Que fait le livre selon le bilan ?", "What does the book do according to the verdict?", ["Il aiguise les critères de jugement", "Il remplace toute politique locale", "Il refuse l'expertise", "Il évite les données"], "Il aiguise les critères de jugement"),
        ]);
      },
    ];
    const a = templates[i % templates.length]();
    assertRange("C1", a.title, a.passage);
    out.push(a);
  }
  return out;
}

/* ─── C2: 1500–3000 — literary, philosophy/social, professional, long essays ─── */

function buildC2() {
  const out = [];
  const themes = [
    { fr: "la culture du doute", en: "the culture of doubt", riskFr: "miner la capacité de décider", riskEn: "undermine the ability to decide", stanceFr: "prendre l'évidence au sérieux sans prétendre à des vérités définitives", stanceEn: "take evidence seriously without claiming final truths" },
    { fr: "l'automatisation du travail intellectuel", en: "automation of knowledge work", riskFr: "polariser le marché du travail", riskEn: "polarize the labor market", stanceFr: "adapter rapidement les systèmes de formation continue", stanceEn: "adapt continuing-education systems quickly" },
    { fr: "la délibération publique", en: "public deliberation", riskFr: "durcir et appauvrir le débat", riskEn: "harden and impoverish debate", stanceFr: "sécuriser institutionnellement des standards argumentatifs", stanceEn: "secure argumentative standards institutionally" },
    { fr: "les chaînes d'approvisionnement mondiales", en: "global supply chains", riskFr: "accroître la fragilité systémique", riskEn: "increase systemic fragility", stanceFr: "renforcer la résilience par la diversification", stanceEn: "strengthen resilience through diversification" },
    { fr: "la mémoire collective", en: "collective memory", riskFr: "ritualiser sans réflexion", riskEn: "ritualize without reflection", stanceFr: "préférer une appropriation critique à la simple répétition", stanceEn: "prefer critical appropriation to mere repetition" },
  ];

  for (let i = 0; i < PER_LEVEL; i++) {
    const theme = themes[i % themes.length];
    const name = pick(NAMES, i + 12);
    const name2 = pick(NAMES, i + 22);
    const city = pick(CITIES, i + 4);
    const n = i + 1;
    const lit = literaryExtras(name, theme.fr, theme.en, i);
    const acad = academicExtras(city, name2, theme.fr, theme.en, i + 5);
    const more = longExtras(city, name, theme.fr, theme.en, i + 11);

    const templates = [
      () => {
        const baseFr = [
          `Œuvre littéraire (extrait) : notes pour une ${theme.fr}`,
          `Le narrateur traverse ${city} et ramasse des phrases que d'autres jettent. ${theme.fr.charAt(0).toUpperCase() + theme.fr.slice(1)} y apparaît comme un climat : tantôt clair, tantôt lourd, toujours sensible.`,
          `${name} — ainsi la figure n'existe que dans les marges — voit les certitudes se fissurer sans que tout devient indifférent. Cette tension tient le texte.`,
          `Entre gare et fleuve, le doute devient productif : les questions ouvrent des chemins. Mais un relativisme excessif peut ${theme.riskFr}. D'où la maxime : ${theme.stanceFr}.`,
        ];
        const baseEn = [
          `Literary work (excerpt): notes for a ${theme.en}`,
          `The narrator crosses ${city} collecting sentences others discard. ${theme.en.charAt(0).toUpperCase() + theme.en.slice(1)} appears there as a climate: sometimes clear, sometimes heavy, always felt.`,
          `${name}—the figure exists only in the margins—sees certainties crack without everything becoming indifferent. This tension holds the text.`,
          `Between station and river, doubt becomes productive: questions open paths. But excessive relativism can ${theme.riskEn}. Hence the maxim: ${theme.stanceEn}.`,
        ];
        const { fr, en } = compose(baseFr, baseEn, [...lit.fr, ...acad.fr, ...more.fr], [...lit.en, ...acad.en, ...more.en], 1500, 3000, i);
        return article("C2", `Littérature ${theme.fr} ${n}`, "DALF C2 · Compréhension écrite · Littérature", fr, en, [
          q("Que peut faire un relativisme excessif ?", "What can excessive relativism do?", [theme.riskFr.charAt(0).toUpperCase() + theme.riskFr.slice(1), "Forcer plus de dogmatisme", "Résoudre tous les conflits", "Supprimer la complexité"], theme.riskFr.charAt(0).toUpperCase() + theme.riskFr.slice(1)),
          q("Quelle maxime demeure ?", "Which maxim remains?", [theme.stanceFr.charAt(0).toUpperCase() + theme.stanceFr.slice(1), "L'incapacité d'agir comme idéal", "Le dogmatisme comme solution", "Nier la complexité"], theme.stanceFr.charAt(0).toUpperCase() + theme.stanceFr.slice(1)),
        ]);
      },
      () => {
        const baseFr = [
          `Essai philosophique et social : ${theme.fr}`,
          `Que signifie pour une culture cultiver le doute sans s'y dissoudre ? L'essai prend ${theme.fr} comme motif et teste le point où la sceptique productive bascule en paralysie.`,
          `À ${city} se croisent soirée de théâtre, séminaire et manifestation — trois espaces publics aux règles distinctes. ${name} les lit comme des terrains d'entraînement du jugement.`,
          `Le danger est nommé : un relativisme excessif peut ${theme.riskFr}. La contre-mouvement ne doit pas retomber dans le dogme. D'où l'exigence de ${theme.stanceFr}.`,
          `${name2} rappelle que les formes culturelles — rituel, critique, ironie — sont historiques. Les citer sans se les approprier produit une répétition vide.`,
        ];
        const baseEn = [
          `Philosophical and social essay: ${theme.en}`,
          `What does it mean for a culture to cultivate doubt without dissolving into it? The essay takes ${theme.en} as motif and tests where productive skepticism tips into paralysis.`,
          `In ${city}, a theater evening, a seminar and a demonstration meet—three publics with different rules. ${name} reads them as training grounds for judgment.`,
          `The danger is named: excessive relativism can ${theme.riskEn}. The counter-move must not fall back into dogma. Hence the demand to ${theme.stanceEn}.`,
          `${name2} recalls that cultural forms—ritual, critique, irony—are historical. Quoting them without appropriating them produces empty repetition.`,
        ];
        const { fr, en } = compose(baseFr, baseEn, [...lit.fr, ...more.fr, ...acad.fr], [...lit.en, ...more.en, ...acad.en], 1500, 3000, i + 3);
        return article("C2", `Essai philo-social ${n}`, "DALF C2 · Compréhension écrite · Essai", fr, en, [
          q("Où peut basculer le scepticisme productif ?", "Into what can productive skepticism tip?", ["La paralysie", "Le triomphe", "Le seul rituel", "La répétition vide comme idéal"], "La paralysie"),
          q("Que faut-il préférer selon le texte ?", "What should one prefer according to the text?", [theme.stanceFr.charAt(0).toUpperCase() + theme.stanceFr.slice(1), "Le dogme immédiat", "La paralysie", "La répétition vide"], theme.stanceFr.charAt(0).toUpperCase() + theme.stanceFr.slice(1)),
        ]);
      },
      () => {
        const baseFr = [
          `Article professionnel : ${theme.fr} comme problème de recherche appliquée`,
          `Dans un working paper issu de ${city}, ${name} étudie ${theme.fr} avec des méthodes mixtes. La thèse de départ : les sociétés modernes ont besoin de différenciation sans perdre leur capacité de décision.`,
          `Empiriquement, un double constat apparaît : le scepticisme protège du dogmatisme ; un relativisme excessif peut ${theme.riskFr}. L'auteur défend qu'il faut ${theme.stanceFr}.`,
          `${name2}, en relecture, note que le texte rend l'incertitude communicable. Le pilotage reste possible — et justiciable.`,
        ];
        const baseEn = [
          `Professional article: ${theme.en} as an applied research problem`,
          `In a working paper from ${city}, ${name} studies ${theme.en} with mixed methods. Starting thesis: modern societies need differentiation without losing decision capacity.`,
          `Empirically a double finding appears: skepticism protects against dogmatism; excessive relativism can ${theme.riskEn}. The author argues that we should ${theme.stanceEn}.`,
          `${name2}, in peer review, notes that the text makes uncertainty communicable. Steering remains possible—and accountable.`,
        ];
        const { fr, en } = compose(baseFr, baseEn, [...acad.fr, ...more.fr, ...lit.fr], [...acad.en, ...more.en, ...lit.en], 1500, 3000, i + 5);
        return article("C2", `Article professionnel ${n}`, "DALF C2 · Compréhension écrite · Article professionnel", fr, en, [
          q("Contre quoi le scepticisme protège-t-il ?", "What does skepticism protect against?", ["Le dogmatisme", "Toutes les données", "La relecture", "La seule capacité d'agir"], "Le dogmatisme"),
          q("Que défend l'auteur ?", "What does the author argue for?", [theme.stanceFr.charAt(0).toUpperCase() + theme.stanceFr.slice(1), "La complexité comme excuse", "Abandonner la décision", "Cacher l'incertitude"], theme.stanceFr.charAt(0).toUpperCase() + theme.stanceFr.slice(1)),
        ]);
      },
      () => {
        const baseFr = [
          `Longue argumentation : pour une éthique de l'attention face à ${theme.fr}`,
          `Ce texte refuse le triomphe comme conclusion. Il propose l'attention comme pratique : regarder de près, juger lentement, agir avec des raisons.`,
          `À ${city}, ${theme.fr} traverse institutions et conversations privées. ${name} y voit un terrain d'épreuve pour la démocratie du quotidien ; ${name2} y voit le risque de ${theme.riskFr} si la conversation se vide de standards.`,
          `La proposition centrale reste : ${theme.stanceFr}. Sans cela, la complexité devient alibi, et l'action purement réactive.`,
        ];
        const baseEn = [
          `Long argument: for an ethics of attention facing ${theme.en}`,
          `This text refuses triumph as a conclusion. It proposes attention as practice: look closely, judge slowly, act with reasons.`,
          `In ${city}, ${theme.en} crosses institutions and private conversations. ${name} sees a proving ground for everyday democracy; ${name2} sees the risk of ${theme.riskEn} if talk empties of standards.`,
          `The central proposal remains: ${theme.stanceEn}. Without that, complexity becomes an alibi, and action purely reactive.`,
        ];
        const { fr, en } = compose(baseFr, baseEn, [...more.fr, ...lit.fr, ...acad.fr], [...more.en, ...lit.en, ...acad.en], 1500, 3000, i + 7);
        return article("C2", `Longue argumentation ${n}`, "DALF C2 · Compréhension écrite · Argumentation", fr, en, [
          q("Quelle pratique éthique est proposée ?", "What ethical practice is proposed?", ["L'attention", "Le jugement précipité", "Le dogme", "L'ignorance"], "L'attention"),
          q("Que devient la complexité sans la proposition centrale ?", "What does complexity become without the central proposal?", ["Un alibi", "Une solution finale", "Un triomphe", "Une preuve unique"], "Un alibi"),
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
        id: `fr-article-${passage.level.toLowerCase()}-${String(n).padStart(4, "0")}-q${qi + 1}`,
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

console.log("French articles written:", OUT);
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
