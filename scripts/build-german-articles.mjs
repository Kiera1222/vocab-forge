#!/usr/bin/env node
/**
 * Generates Goethe-style German reading articles: ≥50 passages per CEFR level A1–C2.
 *
 * Length & genre targets:
 *   A1  20–80 words     notices, SMS, menus, tables, short ads
 *   A2  50–150 words    emails, notices, ads, short news
 *   B1  150–400 words   blogs, letters, news, interviews
 *   B2  400–800 words   newspaper articles, reviews, columns, popular science
 *   C1  800–1,200 words academic pieces, long reviews, in-depth reports
 *   C2  1,200–2,000+    literary excerpts, paper excerpts, philosophy/culture essays
 */
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "src/data/de/articles.json");
const PER_LEVEL = 50;

const RANGES = {
  A1: [20, 80],
  A2: [50, 150],
  B1: [150, 400],
  B2: [400, 800],
  C1: [800, 1200],
  C2: [1200, 2000],
};

const NAMES = [
  "Anna", "Tom", "Lisa", "Paul", "Maria", "Jan", "Sara", "Leon", "Mia", "Ben",
  "Emma", "Noah", "Lina", "Felix", "Nina", "Tim", "Clara", "Jonas", "Laura", "Max",
  "Sophie", "Luis", "Julia", "David", "Nora", "Finn", "Hannah", "Erik", "Lea", "Omar",
  "Greta", "Theo", "Amelie", "Samir", "Ida", "Kai", "Pia", "Rami", "Elena", "Boris",
  "Helena", "Mark", "Ines", "Yara", "Stefan", "Diana", "Vincent", "Tara", "Oliver", "Selin",
];

const CITIES = [
  "Berlin", "Hamburg", "München", "Köln", "Frankfurt", "Stuttgart", "Düsseldorf",
  "Leipzig", "Dresden", "Hannover", "Nürnberg", "Bremen", "Essen", "Bonn", "Freiburg",
  "Heidelberg", "Aachen", "Mainz", "Kiel", "Rostock", "Ulm", "Regensburg", "Würzburg",
  "Potsdam", "Erfurt", "Augsburg", "Mannheim", "Karlsruhe", "Lübeck", "Konstanz",
];

const DAYS = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"];
const FOODS = [
  "Brot", "Käse", "Äpfel", "Milch", "Tomaten", "Reis", "Nudeln", "Joghurt", "Eier",
  "Butter", "Salat", "Suppe", "Fisch", "Hühnchen", "Kartoffeln", "Kaffee", "Tee", "Saft",
];
const PLACES = [
  "Bibliothek", "Museum", "Park", "Café", "Kino", "Schwimmbad", "Markt", "Bahnhof",
  "Krankenhaus", "Schule", "Universität", "Büro", "Restaurant", "Theater",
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

/** Join paragraphs; pad with extras until at least `min` German words. */
function compose(baseDe, baseEn, extrasDe, extrasEn, min, max, seed) {
  const deParts = [...baseDe];
  const enParts = [...baseEn];
  // Aim near the middle of the allowed range for more realistic reading length.
  const target = Math.min(max, Math.round(min + (max - min) * 0.45));
  let i = 0;
  while (wordCount(deParts.join("\n\n")) < target && i < extrasDe.length * 6) {
    deParts.push(extrasDe[(seed + i) % extrasDe.length]);
    enParts.push(extrasEn[(seed + i) % extrasEn.length]);
    i += 1;
  }
  // Ensure at least min even if extras are short.
  while (wordCount(deParts.join("\n\n")) < min && i < extrasDe.length * 8) {
    deParts.push(extrasDe[(seed + i) % extrasDe.length]);
    enParts.push(extrasEn[(seed + i) % extrasEn.length]);
    i += 1;
  }
  let de = deParts.join("\n\n");
  let en = enParts.join("\n\n");
  while (wordCount(de) > max && deParts.length > baseDe.length) {
    deParts.pop();
    enParts.pop();
    de = deParts.join("\n\n");
    en = enParts.join("\n\n");
  }
  return { de, en };
}

/** Pad a short bilingual text into [min, max] with small closing lines. */
function padShort(de, en, min, max, seed) {
  const addDe = [
    "Bitte bewahren Sie diese Information auf.",
    "Vielen Dank für Ihre Aufmerksamkeit.",
    "Bei Fragen helfen wir gerne weiter.",
    "Aktuelle Hinweise finden Sie auch am schwarzen Brett.",
    "Bitte kommen Sie pünktlich.",
    "Änderungen sind möglich.",
  ];
  const addEn = [
    "Please keep this information.",
    "Thank you for your attention.",
    "If you have questions, we are happy to help.",
    "Current notices are also on the bulletin board.",
    "Please arrive on time.",
    "Changes are possible.",
  ];
  let d = de;
  let e = en;
  let i = 0;
  while (wordCount(d) < min && i < 20) {
    d = `${d}\n${addDe[(seed + i) % addDe.length]}`;
    e = `${e}\n${addEn[(seed + i) % addEn.length]}`;
    i += 1;
  }
  if (wordCount(d) > max) {
    // Prefer staying under max by not over-padding; truncate added lines.
    while (wordCount(d) > max && i > 0) {
      const lines = d.split("\n");
      const enLines = e.split("\n");
      lines.pop();
      enLines.pop();
      d = lines.join("\n");
      e = enLines.join("\n");
      i -= 1;
    }
  }
  return { de: d, en: e };
}

/* ─── reusable long-form paragraph banks ─── */

function longExtras(city, name, themeDe, themeEn, seed) {
  const de = [
    `In ${city} beobachten Expertinnen und Experten seit Jahren ähnliche Entwicklungen. Viele Haushalte berichten, dass Alltag und Planung enger zusammenrücken, sobald öffentliche Angebote besser vernetzt sind. Gleichzeitig wächst der Wunsch nach klaren Zuständigkeiten.`,
    `${name} betont im Gespräch, dass gute Lösungen selten aus einzelnen Maßnahmen entstehen. Vielmehr brauche es Geduld, Daten und die Bereitschaft, Zwischenstände ehrlich zu bewerten. Symbolische Ankündigungen allein schafften selten Vertrauen.`,
    `Ein weiterer Aspekt betrifft die Finanzierung. Kommunen müssen Prioritäten setzen und erklären, warum bestimmte Projekte zuerst kommen. Transparente Haushalte erleichtern die öffentliche Debatte und reduzieren Gerüchte.`,
    `Kritik richtet sich oft gegen fehlende Beteiligung. Wer früh informiert und Feedback ernst nimmt, kann Konflikte abmildern. Wer Entscheidungen hinter verschlossenen Türen trifft, riskiert Protest und Verzögerungen.`,
    `Vergleichbare Städte zeigen, dass schrittweise Umsetzungen realistisch sind. Pilotprojekte liefern Lernkurven, bevor teure Großinvestitionen beschlossen werden. Scheitern gehört dabei zur Auswertung und sollte nicht tabuisiert werden.`,
    `Medienberichte über ${themeDe} schwanken zwischen Optimismus und Alarmismus. Eine nüchterne Lesart unterscheidet zwischen kurzfristigen Schlagzeilen und langfristigen Trends. Genau diese Unterscheidung fordern viele Fachleute.`,
    `Für Bürgerinnen und Bürger zählt vor allem die spürbare Wirkung im Alltag: kürzere Wege, verständliche Regeln und verlässliche Öffnungszeiten. Abstrakte Kennzahlen allein überzeugen selten.`,
    `Internationale Beispiele werden häufig zitiert, lassen sich aber nicht eins zu eins übertragen. Recht, Kultur und Haushaltslage unterscheiden sich. Dennoch können Prinzipien wie Evaluation und Beteiligung übernommen werden.`,
    `Im politischen Raum konkurrieren Zeitdruck und Sorgfalt. Wahlzyklen begünstigen schnelle Versprechen, während komplexe Systeme längere Horizonte brauchen. Die Spannung bleibt strukturell.`,
    `Am Ende entscheidet die Qualität der Umsetzung. Gute Konzepte scheitern an schlechter Koordination; mittelmäßige Ideen können mit konsequenter Pflege erstaunlich wirksam werden. ${name} nennt das den „Alltagstest“ der Politik.`,
    `Daten allein lösen keine Konflikte, aber sie machen Interessen sichtbar. Offene Dashboards und nachvollziehbare Indikatoren helfen, Behauptungen zu prüfen. Ohne gemeinsame Faktenbasis bleibt die Debatte laut und unproduktiv.`,
    `Bildung und Beratung spielen eine unterschätzte Rolle. Wer Zusammenhänge versteht, trifft eher informierte Entscheidungen und erkennt Marketingversprechen. Deshalb fordern Initiativen mehr öffentliche Erklärung statt nur Verbote.`,
    `Auch der Arbeitsmarkt hängt mit ${themeDe} zusammen. Qualifizierung, Schichtmodelle und Vereinbarkeit beeinflussen, ob neue Angebote überhaupt genutzt werden können. Sozialpolitik und Infrastruktur greifen hier ineinander.`,
    `Historisch betrachtet sind Reformen selten linear. Phasen der Beschleunigung wechseln mit Pausen und Korrekturen. Wer nur den aktuellen Monat betrachtet, unterschätzt diesen Rhythmus.`,
    `Schließlich bleibt die Frage der Legitimität. Entscheidungen müssen nicht nur effizient, sondern auch gerechtfertigt wirken. Partizipation ohne echte Einflussmöglichkeit erzeugt Frustration statt Vertrauen.`,
  ];
  const en = [
    `In ${city}, experts have observed similar developments for years. Many households report that everyday life and planning grow closer once public services are better connected. At the same time, the desire for clear responsibilities is growing.`,
    `${name} stresses in conversation that good solutions rarely come from single measures. Instead, patience, data and a willingness to evaluate interim results honestly are needed. Symbolic announcements alone rarely create trust.`,
    `Another aspect concerns funding. Municipalities must set priorities and explain why certain projects come first. Transparent budgets ease public debate and reduce rumors.`,
    `Criticism often targets a lack of participation. Those who inform early and take feedback seriously can soften conflicts. Those who decide behind closed doors risk protest and delays.`,
    `Comparable cities show that gradual implementation is realistic. Pilot projects provide learning curves before expensive major investments are decided. Failure belongs in the evaluation and should not be taboo.`,
    `Media coverage of ${themeEn} swings between optimism and alarmism. A sober reading distinguishes short-term headlines from long-term trends. Many experts demand exactly this distinction.`,
    `For citizens, what mainly counts is tangible everyday impact: shorter routes, understandable rules and reliable opening hours. Abstract metrics alone rarely convince.`,
    `International examples are often cited but cannot be copied one-to-one. Law, culture and budgets differ. Still, principles such as evaluation and participation can be adopted.`,
    `In the political sphere, time pressure and care compete. Election cycles favor quick promises, while complex systems need longer horizons. The tension remains structural.`,
    `In the end, implementation quality decides. Good concepts fail through poor coordination; mediocre ideas can become surprisingly effective with consistent care. ${name} calls this politics’ “everyday test.”`,
    `Data alone do not resolve conflicts, but they make interests visible. Open dashboards and traceable indicators help check claims. Without a shared factual basis, debate stays loud and unproductive.`,
    `Education and counseling play an underestimated role. Those who understand connections make more informed decisions and recognize marketing promises. That is why initiatives demand more public explanation, not only bans.`,
    `The labor market is also linked to ${themeEn}. Training, shift models and work–life balance affect whether new offers can even be used. Social policy and infrastructure intersect here.`,
    `Historically, reforms are rarely linear. Phases of acceleration alternate with pauses and corrections. Anyone looking only at the current month underestimates this rhythm.`,
    `Finally, the question of legitimacy remains. Decisions must not only be efficient but also feel justified. Participation without real influence creates frustration rather than trust.`,
  ];
  // Rotate starting point by seed for variety
  const rot = seed % de.length;
  return {
    de: [...de.slice(rot), ...de.slice(0, rot)],
    en: [...en.slice(rot), ...en.slice(0, rot)],
  };
}

function academicExtras(city, name, topicDe, topicEn, seed) {
  const de = [
    `Die vorliegende Betrachtung zu ${topicDe} stützt sich auf kommunale Berichte aus ${city} sowie auf vergleichende Studien der letzten Dekade. Methodisch werden quantitative Indikatoren mit qualitativen Interviews kombiniert, um Wirkungsannahmen zu prüfen.`,
    `Ein zentrales Ergebnis lautet, dass isolierte Interventionen selten nachhaltige Effekte erzeugen. Erst die Kopplung von Infrastruktur, Anreizen und Kommunikation verändert Routinen in nennenswertem Umfang.`,
    `Gleichwohl bleibt die externe Validität begrenzt. Fallstudien aus ${city} lassen sich nicht ungeprüft auf Regionen mit anderer Bevölkerungsstruktur übertragen. Die Autorinnen und Autoren mahnen daher zur Vorsicht bei Generalisierungen.`,
    `${name} argumentiert, dass Evaluationsdesigns früh festgelegt werden müssen. Retroaktive Messungen erzeugen oft Scheinkausalitäten und erschweren die politische Lernfähigkeit.`,
    `Normative Spannungen treten zutage, sobald Effizienzziele mit Gerechtigkeitsansprüchen kollidieren. Verteilungsfragen lassen sich nicht allein technokratisch lösen; sie verlangen öffentliche Begründung.`,
    `Literaturüberblicke zeigen widersprüchliche Befunde zur Rolle von Digitalisierung. Während einige Arbeiten Transaktionskosten senken sehen, betonen andere Ausschlussrisiken und neue Abhängigkeiten von Plattformen.`,
    `Institutionelle Pfadabhängigkeit erklärt, warum Reformen stocken: bestehende Zuständigkeiten, Tarifverträge und Förderrichtlinien erzeugen Trägheit. Change Management ohne Rechtsanpassungen bleibt kosmetisch.`,
    `Partizipative Formate können Legitimität erhöhen, sofern Einflusskanäle klar definiert sind. Scheinbeteiligung ohne Entscheidungsmacht untergräbt Vertrauen nachhaltiger als mangelnde Information.`,
    `Aus akteurszentrierter Perspektive spielen Verbände, Verwaltungen und Zivilgesellschaft ungleiche Rollen. Machtasymmetrien beeinflussen Agenda-Setting und die Auswahl messbarer Ziele.`,
    `Empfehlungen zielen auf gestaffelte Umsetzung, verpflichtende Zwischenberichte und unabhängige Evaluation. Symbolische Sofortmaßnahmen ohne Ressourcenbindung werden skeptisch bewertet.`,
    `Theoretisch knüpft die Analyse an Governance-Ansätze an, die Steuerung als Mehrebenenprozess verstehen. Lokale Experimente und nationale Rahmensetzung stehen in wechselseitiger Abhängigkeit.`,
    `Kritiker monieren, dass Kennzahlensysteme komplexes Verhalten verkürzen. Dennoch bleibt Transparenz ohne Indikatoren schwer herstellbar; die Lösung liegt in pluralen, öffentlich diskutierten Metriken.`,
    `Historische Vergleiche verdeutlichen, dass Krisen Fenster für Reformen öffnen, aber auch Fehlentscheidungen unter Zeitdruck begünstigen. Sorgfältige Vorbereitung in ruhigen Phasen bleibt essenziell.`,
    `Abschließend plädiert ${name} für eine Kultur der Revision: Politik soll Irrtümer korrigieren können, ohne Gesichtsverlust zum Haupthindernis zu machen. Lernfähigkeit wird so zur demokratischen Ressource.`,
    `Die Debatte um ${topicDe} illustriert beispielhaft, wie Expertise, Interesse und Öffentlichkeit interagieren. Wissenschaftliche Unsicherheit entbindet nicht von Verantwortung, sondern verlangt ehrliche Kommunikation derselben.`,
  ];
  const en = [
    `This discussion of ${topicEn} draws on municipal reports from ${city} and comparative studies of the past decade. Methodologically, quantitative indicators are combined with qualitative interviews to test assumptions about impact.`,
    `A central finding is that isolated interventions rarely produce lasting effects. Only coupling infrastructure, incentives and communication changes routines to a meaningful degree.`,
    `External validity nevertheless remains limited. Case studies from ${city} cannot be transferred unchecked to regions with different demographics. The authors therefore urge caution with generalizations.`,
    `${name} argues that evaluation designs must be set early. Retroactive measurement often creates spurious causality and weakens political learning.`,
    `Normative tensions appear when efficiency goals collide with claims of justice. Distribution questions cannot be solved technocratically alone; they require public justification.`,
    `Literature reviews show conflicting findings on digitalization’s role. While some studies see lower transaction costs, others stress exclusion risks and new platform dependencies.`,
    `Institutional path dependence explains why reforms stall: existing responsibilities, collective agreements and funding rules create inertia. Change management without legal adjustments stays cosmetic.`,
    `Participatory formats can raise legitimacy if influence channels are clearly defined. Fake participation without decision power undermines trust more lastingly than missing information.`,
    `From an actor-centered view, associations, administrations and civil society play unequal roles. Power asymmetries shape agenda-setting and the choice of measurable goals.`,
    `Recommendations aim at staged implementation, mandatory interim reports and independent evaluation. Symbolic quick measures without resource commitment are viewed skeptically.`,
    `Theoretically, the analysis connects to governance approaches that see steering as a multi-level process. Local experiments and national framing are mutually dependent.`,
    `Critics complain that indicator systems shorten complex behavior. Still, transparency without metrics is hard to achieve; the solution lies in plural, publicly debated measures.`,
    `Historical comparisons show that crises open windows for reform but also favor rushed mistakes. Careful preparation in calm periods remains essential.`,
    `Finally, ${name} argues for a culture of revision: politics should be able to correct errors without face-saving becoming the main obstacle. Learning capacity thus becomes a democratic resource.`,
    `The debate on ${topicEn} exemplifies how expertise, interest and the public interact. Scientific uncertainty does not remove responsibility; it demands honest communication of that uncertainty.`,
  ];
  const rot = seed % de.length;
  return {
    de: [...de.slice(rot), ...de.slice(0, rot)],
    en: [...en.slice(rot), ...en.slice(0, rot)],
  };
}

function literaryExtras(name, motifDe, motifEn, seed) {
  const de = [
    `In der Erzählung erscheint ${motifDe} nicht als dekoratives Motiv, sondern als strukturelles Prinzip. Sätze brechen, wenn Gewissheiten brechen; Wiederholungen erzeugen einen Rhythmus des Zögerns.`,
    `${name} lässt Figuren sprechen, die mehr andeuten als erklären. Zwischen den Dialogen entstehen Leerstellen, in denen Leserinnen und Leser eigene Erinnerungen eintragen.`,
    `Die Landschaft bleibt kühl und genau beschrieben: nasse Gehwege, frühes Licht, der Geruch von Metall nach Regen. Pathos wird vermieden; Präzision tritt an seine Stelle.`,
    `Zeit verläuft ungleichmäßig. Manche Stunden dehnen sich, während Jahre in einem Nebensatz verschwinden. Diese Ökonomie der Zeit ist Programm, nicht Zufall.`,
    `Ironie wirkt hier nicht als Distanznahme, sondern als Schutz. Wer lacht, hält Stand; wer klagt, riskiert, von der eigenen Klage verschluckt zu werden.`,
    `Erinnerung wird als Arbeit dargestellt: Sortieren, Verwerfen, erneut Zusammensetzen. Wahrheit erscheint weniger als Besitz denn als vorläufige Anordnung.`,
    `Ein wiederkehrendes Bild ist das halb geöffnete Fenster. Es verspricht Luft und Gefahr zugleich und markiert die Schwelle zwischen Innenwelt und öffentlichem Lärm.`,
    `Sprache selbst gerät unter Verdacht. Begriffe, die Sicherheit versprechen, erweisen sich als brüchig. Gerade deshalb beharrt der Text auf behutsamer Wortwahl.`,
    `Gesellschaftliche Konflikte dringen indirekt ein: über Preise, Fahrpläne, Warteschlangen. Das Politische zeigt sich im Kleinen, ohne Manifest.`,
    `Am Ende steht keine Katharsis bereit. Stattdessen eine knappe Geste der Aufmerksamkeit – ausreichend, um weiterzugehen, unzureichend, um zu versöhnen.`,
    `Kommentatoren lesen ${motifDe} als Kommentar zur Gegenwart. Der Text selbst bleibt widerspenstig und verweigert eindeutige Nutzanwendungen.`,
    `Stilistisch mischt sich knappe Prosa mit essayistischen Einschüben. Die Gattungsgrenzen werden bewusst unscharf gehalten, damit Form und Thema einander spiegeln.`,
    `Schweigen erhält Gewicht. Was ungesagt bleibt, strukturiert die Szene stärker als manches ausformulierte Urteil.`,
    `${name} vertraut auf die Intelligenz des Publikums und vermeidet didaktische Schlüsse. Die ethische Frage bleibt offen und dadurch wirksam.`,
    `So wird Lesen zur Übung in Unsicherheitstoleranz: nicht als Schwäche, sondern als Haltung gegenüber einer Welt, die sich nicht restlos erklären lässt.`,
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
    `In the end no catharsis waits. Instead a brief gesture of attention—enough to go on, insufficient to reconcile.`,
    `Commentators read ${motifEn} as a comment on the present. The text itself stays stubborn and refuses clear takeaways.`,
    `Stylistically, spare prose mixes with essayistic inserts. Genre borders are kept deliberately blurred so form and theme mirror each other.`,
    `Silence gains weight. What remains unsaid structures the scene more than many fully stated judgments.`,
    `${name} trusts the audience’s intelligence and avoids didactic conclusions. The ethical question stays open and thus effective.`,
    `Reading thus becomes practice in tolerating uncertainty: not as weakness, but as a stance toward a world that cannot be fully explained.`,
  ];
  const rot = seed % de.length;
  return {
    de: [...de.slice(rot), ...de.slice(0, rot)],
    en: [...en.slice(rot), ...en.slice(0, rot)],
  };
}

/* ─── A1: 20–80 words — notices, SMS, menus, tables, short ads ─── */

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

    const templates = [
      () => {
        // notice / Aushang
        let de = `Aushang – ${place} ${city}\n\nAm ${day} bleibt das Gebäude wegen Reinigung geschlossen.\nÖffnung wieder am nächsten Tag ab ${hour} Uhr.\nBitte Fahrräder nicht im Eingang abstellen.\nFragen: Empfang, Zimmer ${room}.`;
        let en = `Notice – ${place} ${city}\n\nOn ${day} the building is closed for cleaning.\nIt opens again the next day from ${hour}:00.\nPlease do not leave bikes in the entrance.\nQuestions: reception, room ${room}.`;
        ({ de, en } = padShort(de, en, 20, 80, i));
        return article("A1", `Aushang ${place} ${n}`, "Goethe A1 · Lesen · Aushang", de, en, [
          q("Warum ist geschlossen?", "Why is it closed?", ["Wegen Reinigung", "Wegen Party", "Wegen Urlaub für immer", "Ohne Grund"], "Wegen Reinigung"),
          q("Wohin mit Fragen?", "Where to ask questions?", [`Empfang, Zimmer ${room}`, "Nur online", "Zur Polizei", "Nirgends"], `Empfang, Zimmer ${room}`),
        ]);
      },
      () => {
        // SMS / short message
        let de = `SMS von ${name}:\nHallo! Ich bin ${hour} Minuten spät. Treffpunkt bleibt der ${place} in ${city}. Bring bitte ${food1} mit. Bis gleich!`;
        let en = `SMS from ${name}:\nHi! I am ${hour} minutes late. Meeting point is still the ${place} in ${city}. Please bring ${food1}. See you soon!`;
        ({ de, en } = padShort(de, en, 20, 80, i + 1));
        return article("A1", `SMS von ${name} ${n}`, "Goethe A1 · Lesen · SMS", de, en, [
          q(`Was schreibt ${name}?`, `What does ${name} write?`, [`Ich bin ${hour} Minuten spät`, "Ich komme nie", "Treffpunkt ist Paris", "Bring kein Essen"], `Ich bin ${hour} Minuten spät`),
          q("Was soll man mitbringen?", "What should one bring?", [food1, food2, "Nichts", "Ein Auto"], food1),
        ]);
      },
      () => {
        // menu
        let de = `Speisekarte – Café ${name}, ${city}\n\nSuppe ${price} €\n${food1} mit Salat ${(Number(price.replace(",", ".")) + 2).toFixed(2).replace(".", ",")} €\n${food2}-Teller ${(Number(price.replace(",", ".")) + 4).toFixed(2).replace(".", ",")} €\nKaffee 2,50 € · Tee 2,20 €\nMittagskarte ${day} bis 14 Uhr.`;
        let en = `Menu – Café ${name}, ${city}\n\nSoup €${price.replace(",", ".")}\n${food1} with salad €${(Number(price.replace(",", ".")) + 2).toFixed(2)}\n${food2} plate €${(Number(price.replace(",", ".")) + 4).toFixed(2)}\nCoffee €2.50 · Tea €2.20\nLunch menu ${day} until 14:00.`;
        ({ de, en } = padShort(de, en, 20, 80, i + 2));
        return article("A1", `Speisekarte ${n}`, "Goethe A1 · Lesen · Speisekarte", de, en, [
          q("Was kostet Kaffee?", "What does coffee cost?", ["2,50 €", "20 €", "Gratis", "100 €"], "2,50 €"),
          q("Bis wann gilt die Mittagskarte?", "Until when is the lunch menu valid?", ["Bis 14 Uhr", "Nur nachts", "Nie", "Nur sonntags um 3 Uhr"], "Bis 14 Uhr"),
        ]);
      },
      () => {
        // table / timetable
        let de = `Fahrplan Bus Linie ${20 + (i % 9)} – ${city}\n\nHaltestelle Markt → Bahnhof\n${hour}:00 · ${hour}:20 · ${hour}:40\nSamstag alle 30 Minuten\nSonntag: kein Betrieb\nTicket: ${price} €`;
        let en = `Timetable bus line ${20 + (i % 9)} – ${city}\n\nStop Market → Station\n${hour}:00 · ${hour}:20 · ${hour}:40\nSaturday every 30 minutes\nSunday: no service\nTicket: €${price.replace(",", ".")}`;
        ({ de, en } = padShort(de, en, 20, 80, i + 3));
        return article("A1", `Fahrplan Bus ${n}`, "Goethe A1 · Lesen · Tabelle", de, en, [
          q("Wann fährt der Bus sonntags?", "When does the bus run on Sundays?", ["Kein Betrieb", "Jede Minute", "Nur um Mitternacht", "Nonstop"], "Kein Betrieb"),
          q("Was kostet ein Ticket?", "What does a ticket cost?", [`${price} €`, "0 €", "50 €", "Nur mit Goldkarte"], `${price} €`),
        ]);
      },
      () => {
        // short ad
        let de = `Anzeige\nWohnung in ${city}, nah am ${place}.\n2 Zimmer, Küche, Bad. Miete ${450 + (i % 8) * 50} € + Nebenkosten.\nFrei ab ${day}. Tel. 0151-${1000000 + i * 17}.\nKeine Haustiere.`;
        let en = `Ad\nApartment in ${city}, near the ${place}.\n2 rooms, kitchen, bath. Rent €${450 + (i % 8) * 50} + utilities.\nAvailable from ${day}. Tel. 0151-${1000000 + i * 17}.\nNo pets.`;
        ({ de, en } = padShort(de, en, 20, 80, i + 4));
        return article("A1", `Wohnungsanzeige ${n}`, "Goethe A1 · Lesen · Anzeige", de, en, [
          q("Was ist nicht erlaubt?", "What is not allowed?", ["Haustiere", "Küche", "Bad", "Miete zahlen"], "Haustiere"),
          q("Wo liegt die Wohnung?", "Where is the apartment?", [`In ${city}, nah am ${place}`, "Nur im Ausland", "Ohne Adresse", "Im Bus"], `In ${city}, nah am ${place}`),
        ]);
      },
    ];
    const a = templates[i % templates.length]();
    assertRange("A1", a.title, a.passage);
    out.push(a);
  }
  return out;
}

/* ─── A2: 50–150 — email, notices, ads, short news ─── */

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

    const templates = [
      () => {
        let de = `Betreff: Terminverschiebung\n\nLiebe ${name2},\n\nich muss unseren Termin am ${day} leider verschieben, weil ich einen wichtigen Arzttermin habe. Können wir uns stattdessen am nächsten ${pick(DAYS, i + 3)} um ${hour}:30 Uhr im ${place} in ${city} treffen? Ich bringe die Unterlagen mit und erkläre alles vor Ort.\n\nWenn der neue Termin nicht passt, schlag bitte zwei andere Zeiten vor. Ich antworte noch heute.\n\nBitte gib mir kurz Bescheid.\nViele Grüße\n${name}`;
        let en = `Subject: Rescheduling\n\nDear ${name2},\n\nI unfortunately have to move our appointment on ${day} because I have an important doctor’s appointment. Can we meet instead next ${pick(DAYS, i + 3)} at ${hour}:30 at the ${place} in ${city}? I will bring the documents and explain everything on site.\n\nIf the new time does not work, please suggest two other times. I will reply today.\n\nPlease let me know briefly.\nBest regards\n${name}`;
        ({ de, en } = padShort(de, en, 50, 150, i));
        return article("A2", `E-Mail Termin ${n}`, "Goethe A2 · Lesen · E-Mail", de, en, [
          q("Was möchte die schreibende Person?", "What does the writer want?", ["Den Termin verschieben", "Nie wieder schreiben", "Nur Urlaub machen", "Den Ort geheim halten"], "Den Termin verschieben"),
          q("Was wird mitgebracht?", "What will be brought?", ["Die Unterlagen", "Nichts", "Nur Kaffee", "Ein Auto"], "Die Unterlagen"),
        ]);
      },
      () => {
        let de = `Mitteilung der Hausverwaltung ${city}\n\nLiebe Mieterinnen und Mieter,\n\nam ${10 + (i % 17)}. nächsten Monats prüfen Techniker zwischen 9 und 12 Uhr die Heizung in allen Wohnungen. Bitte seien Sie zu Hause oder hinterlegen Sie den Schlüssel im Büro im Erdgeschoss. Die Arbeiten dauern etwa 20 Minuten pro Wohnung und sind kostenlos.\n\nBitte räumen Sie Heizkörper frei und halten Sie Haustiere während der Prüfung in einem anderen Raum. Bei Fragen erreichen Sie uns telefonisch oder per E-Mail.\n\nMit freundlichen Grüßen\nHausverwaltung ${city}`;
        let en = `Notice from building management ${city}\n\nDear tenants,\n\non the ${10 + (i % 17)}th of next month technicians will check the heating in all apartments between 9 and 12. Please be at home or leave the key at the ground-floor office. The work takes about 20 minutes per apartment and is free of charge.\n\nPlease keep radiators clear and keep pets in another room during the check. For questions, reach us by phone or email.\n\nKind regards\nBuilding management ${city}`;
        ({ de, en } = padShort(de, en, 50, 150, i + 1));
        return article("A2", `Mitteilung Heizung ${n}`, "Goethe A2 · Lesen · Mitteilung", de, en, [
          q("Was wird geprüft?", "What will be checked?", ["Die Heizung", "Das Internet", "Die Fahrräder", "Nichts"], "Die Heizung"),
          q("Wie lange dauern die Arbeiten pro Wohnung?", "How long does the work take per apartment?", ["Etwa 20 Minuten", "Zwei Tage", "Eine Sekunde", "Ein Jahr"], "Etwa 20 Minuten"),
        ]);
      },
      () => {
        let de = `Stellenanzeige – Café am ${place}, ${city}\n\nWir suchen ab sofort eine Servicekraft (m/w/d) für 15–20 Stunden pro Woche. Voraussetzungen: freundlicher Umgang mit Gästen, gute Deutschkenntnisse und Zeit am Wochenende. Erfahrung in der Gastronomie ist hilfreich, aber nicht nötig.\n\nZu den Aufgaben gehören Bestellungen aufnehmen, Tische abräumen und die Kasse bedienen. Bewerbung mit kurzem Lebenslauf an jobs@cafe-${city.toLowerCase()}.de. Probezeit: zwei Wochen. Bezahlung nach Tarif.`;
        let en = `Job ad – Café at the ${place}, ${city}\n\nWe are looking immediately for service staff (m/f/d) for 15–20 hours per week. Requirements: friendly manner with guests, good German and weekend availability. Hospitality experience helps but is not required.\n\nTasks include taking orders, clearing tables and working the till. Apply with a short CV to jobs@cafe-${city.toLowerCase()}.de. Trial period: two weeks. Pay according to the collective agreement.`;
        ({ de, en } = padShort(de, en, 50, 150, i + 2));
        return article("A2", `Stellenanzeige Café ${n}`, "Goethe A2 · Lesen · Anzeige", de, en, [
          q("Wie viele Stunden pro Woche?", "How many hours per week?", ["15–20", "60", "1", "Nur nachts ohne Ende"], "15–20"),
          q("Ist Erfahrung nötig?", "Is experience required?", ["Hilfreich, aber nicht nötig", "Absolut Pflicht ohne Ausnahme", "Verboten", "Nur mit Flugschein"], "Hilfreich, aber nicht nötig"),
        ]);
      },
      () => {
        let de = `Kurzmeldung – ${city}\n\nAm Wochenende öffnet in ${city} ein neues Stadtteilzentrum am ${place}. Es gibt einen Leseraum, einen Kursraum und ein kleines Café. Der Eintritt ist frei. Am Eröffnungstag von 10 bis 16 Uhr führen Freiwillige kurze Rundgänge und erklären das Programm für Familien.\n\nDie Stadt will damit Treffpunkte im Viertel stärken und Sprachkurse sowie Beratung anbieten. Ähnliche Projekte gibt es bereits in ${city2}. Interessierte können sich online anmelden.`;
        let en = `Short news – ${city}\n\nThis weekend a new neighborhood center opens in ${city} at the ${place}. There is a reading room, a course room and a small café. Entry is free. On opening day from 10 to 16 volunteers offer short tours and explain the family program.\n\nThe city wants to strengthen meeting places in the district and offer language courses and advice. Similar projects already exist in ${city2}. Interested people can register online.`;
        ({ de, en } = padShort(de, en, 50, 150, i + 3));
        return article("A2", `Kurzmeldung Zentrum ${n}`, "Goethe A2 · Lesen · Kurzmeldung", de, en, [
          q("Was kostet der Eintritt?", "What does entry cost?", ["Frei", "50 Euro", "Nur mit Ticket aus dem Ausland", "Unbekannt und teuer"], "Frei"),
          q("Wann gibt es Rundgänge?", "When are there tours?", ["Am Eröffnungstag, 10–16 Uhr", "Nie", "Nur um Mitternacht", "Nur online"], "Am Eröffnungstag, 10–16 Uhr"),
        ]);
      },
    ];
    const a = templates[i % templates.length]();
    assertRange("A2", a.title, a.passage);
    out.push(a);
  }
  return out;
}

/* ─── B1: 150–400 — blog, letters, news, interviews ─── */

function buildB1() {
  const out = [];
  const topics = [
    ["Homeoffice", "working from home", "weniger Pendeln", "less commuting", "weniger spontane Gespräche", "fewer spontaneous conversations"],
    ["Nahverkehr", "local transport", "günstigere Tickets", "cheaper tickets", "gelegentliche Verspätungen", "occasional delays"],
    ["Stadtbibliotheken", "city libraries", "kostenlose Kurse", "free courses", "manchmal wenig Platz", "sometimes little space"],
    ["Nachbarschaftsgärten", "community gardens", "frischeres Gemüse", "fresher vegetables", "Wartelisten", "waiting lists"],
    ["Weiterbildung", "further training", "neue Jobchancen", "new job chances", "Abendkurse neben der Arbeit", "evening courses alongside work"],
  ];

  for (let i = 0; i < PER_LEVEL; i++) {
    const [tDe, tEn, proDe, proEn, conDe, conEn] = topics[i % topics.length];
    const name = pick(NAMES, i + 4);
    const name2 = pick(NAMES, i + 14);
    const city = pick(CITIES, i + 2);
    const place = pick(PLACES, i + 4);
    const day = pick(DAYS, i);
    const n = i + 1;
    const extras = longExtras(city, name, tDe, tEn, i);
    // Use fewer extras for B1 — target ~200–320 words

    const templates = [
      () => {
        const baseDe = [
          `Blog: Warum ${tDe} in ${city} so oft diskutiert wird`,
          `Seit Monaten schreiben Leserinnen und Leser unter meinen Beiträgen über ${tDe}. Viele loben ${proDe}, andere ärgern sich über ${conDe}. Ich habe in der letzten Woche zehn Stimmen aus dem Viertel um den ${place} gesammelt.`,
          `${name} arbeitet drei Tage von zu Hause und zwei Tage im Büro. „Ich spare Zeit und bin konzentrierter“, sagt sie. Gleichzeitig fehle der kurze Plausch an der Kaffeemaschine. Genau diese Mischung aus Vorteil und Verlust höre ich immer wieder.`,
          `Die Stadt prüft gerade, ob öffentliche Orte – Bibliotheken, Cafés, Lerntische – besser für hybride Arbeit genutzt werden können. Ob das gelingt, hängt von WLAN, Öffnungszeiten und klaren Regeln ab.`,
          `Mein Fazit: ${tDe} ist kein Allheilmittel. Wer flexibel arbeiten kann, sollte Vor- und Nachteile bewusst steuern – und Orte wie den ${place} als Ergänzung sehen, nicht als Ersatz für alles.`,
        ];
        const baseEn = [
          `Blog: Why ${tEn} is so often discussed in ${city}`,
          `For months readers have been writing under my posts about ${tEn}. Many praise ${proEn}, others are annoyed by ${conEn}. Last week I collected ten voices from the neighborhood around the ${place}.`,
          `${name} works three days from home and two in the office. “I save time and focus better,” she says. At the same time the short chat at the coffee machine is missing. I keep hearing exactly this mix of gain and loss.`,
          `The city is currently checking whether public places—libraries, cafés, study desks—can be used better for hybrid work. Success depends on Wi‑Fi, opening hours and clear rules.`,
          `My conclusion: ${tEn} is no cure-all. Those who can work flexibly should manage pros and cons consciously—and see places like the ${place} as a complement, not a replacement for everything.`,
        ];
        const { de, en } = compose(baseDe, baseEn, extras.de.slice(0, 4), extras.en.slice(0, 4), 150, 400, i);
        return article("B1", `Blog ${tDe} ${n}`, "Goethe B1 · Lesen · Blog", de, en, [
          q("Was loben viele?", "What do many praise?", [proDe.charAt(0).toUpperCase() + proDe.slice(1), "Höhere Steuern", "Längere Wege", "Kein WLAN"], proDe.charAt(0).toUpperCase() + proDe.slice(1)),
          q("Was ist das Fazit?", "What is the conclusion?", [`${tDe} ist kein Allheilmittel`, "Alles verbieten", "Nur online leben", "Den ${place} schließen"], `${tDe} ist kein Allheilmittel`),
        ]);
      },
      () => {
        const baseDe = [
          `Brief an die Redaktion`,
          `Sehr geehrte Damen und Herren,\n\nich wohne seit fünf Jahren in ${city} und nutze regelmäßig den ${place}. In letzter Zeit habe ich den Eindruck, dass Informationen zu ${tDe} zu spät oder nur online ankommen. Nicht alle Nachbarinnen und Nachbarn lesen täglich Nachrichtenportale.`,
          `Konkret wünsche ich mir Aushänge in Hausfluren und kurze Hinweise in der Stadtteilzeitung. Außerdem sollte es eine Telefonhotline für ältere Menschen geben, die Formulare nicht digital ausfüllen können.`,
          `${name2} aus meinem Haus hat mir berichtet, dass sie wegen unklarer Termine zweimal umsonst gewartet hat. Solche Erlebnisse senken das Vertrauen in öffentliche Angebote.`,
          `Bitte prüfen Sie, wie Kommunikation einfacher und barriereärmer werden kann. Für Rückfragen stehe ich gerne zur Verfügung.\n\nMit freundlichen Grüßen\n${name}`,
        ];
        const baseEn = [
          `Letter to the editor`,
          `Dear Sir or Madam,\n\nI have lived in ${city} for five years and regularly use the ${place}. Lately I feel that information about ${tEn} arrives too late or only online. Not all neighbors read news sites daily.`,
          `Specifically I would like notices in stairwells and short notes in the district paper. There should also be a phone hotline for older people who cannot fill in forms digitally.`,
          `${name2} from my building told me she waited twice for nothing because of unclear appointments. Such experiences lower trust in public services.`,
          `Please check how communication can become simpler and more accessible. I am happy to answer follow-up questions.\n\nKind regards\n${name}`,
        ];
        const { de, en } = compose(baseDe, baseEn, extras.de.slice(0, 3), extras.en.slice(0, 3), 150, 400, i + 1);
        return article("B1", `Leserbrief ${n}`, "Goethe B1 · Lesen · Brief", de, en, [
          q("Was wünscht sich die schreibende Person?", "What does the writer want?", ["Aushänge und eine Telefonhotline", "Nur noch Apps", "Keine Information", "Den ${place} schließen"], "Aushänge und eine Telefonhotline"),
          q(`Was passierte ${name2}?`, `What happened to ${name2}?`, ["Zweimal umsonst gewartet", "Einen Preis gewonnen", "Umgezogen nach Paris", "Nichts Besonderes"], "Zweimal umsonst gewartet"),
        ]);
      },
      () => {
        const baseDe = [
          `Nachrichtenbericht – ${city}`,
          `Die Stadt ${city} hat am ${day} ein neues Informationspaket zu ${tDe} vorgestellt. Oberbürgermeisterin ${name} sprach von spürbaren Verbesserungen im Alltag, nannte aber auch offene Fragen zur Finanzierung.`,
          `Geplant sind mehr Beratungstermine im ${place}, klarere Online-Formulare und ein monatlicher Kurzbericht für die Öffentlichkeit. Kritikerinnen und Kritiker aus dem Stadtrat fordern verbindliche Zahlen statt allgemeiner Versprechen.`,
          `Bürgerinitiative „Klartext ${city}“ begrüßt die Richtung, warnt jedoch vor ${conDe}. Sprecher ${name2}: „Ohne Auswertung nach sechs Monaten bleibt alles Marketing.“`,
          `Ab nächster Woche können Einwohnerinnen und Einwohner online Feedback geben. Die Stadt will die Rückmeldungen in die zweite Planungsrunde einbeziehen.`,
        ];
        const baseEn = [
          `News report – ${city}`,
          `On ${day} the city of ${city} presented a new information package on ${tEn}. Mayor ${name} spoke of tangible everyday improvements but also named open questions about funding.`,
          `Plans include more advice appointments at the ${place}, clearer online forms and a monthly short report for the public. Critics on the city council demand binding figures instead of general promises.`,
          `Citizens’ initiative “Klartext ${city}” welcomes the direction but warns about ${conEn}. Spokesperson ${name2}: “Without an evaluation after six months, everything stays marketing.”`,
          `From next week residents can give feedback online. The city wants to include the responses in the second planning round.`,
        ];
        const { de, en } = compose(baseDe, baseEn, extras.de.slice(0, 4), extras.en.slice(0, 4), 150, 400, i + 2);
        return article("B1", `Nachrichten ${tDe} ${n}`, "Goethe B1 · Lesen · Nachricht", de, en, [
          q("Was ist geplant?", "What is planned?", ["Mehr Beratung, klarere Formulare, monatlicher Bericht", "Nur Verbote", "Keine Information", "Den Rat auflösen"], "Mehr Beratung, klarere Formulare, monatlicher Bericht"),
          q("Was fordert die Bürgerinitiative?", "What does the citizens’ initiative demand?", ["Auswertung nach sechs Monaten", "Sofortige Schließung", "Keine Zahlen", "Nur Marketing"], "Auswertung nach sechs Monaten"),
        ]);
      },
      () => {
        const baseDe = [
          `Interview: ${name} über ${tDe}`,
          `Redaktion: Frau ${name}, Sie beraten seit Jahren Menschen in ${city}. Was hören Sie am häufigsten zu ${tDe}?`,
          `${name}: Viele loben ${proDe}. Gleichzeitig berichten sie von ${conDe}. Beides ist real – und gehört in jede ehrliche Debatte.`,
          `Redaktion: Was sollte die Stadt zuerst ändern?`,
          `${name}: Verständliche Informationen und erreichbare Ansprechpersonen im ${place}. Technik allein reicht nicht, wenn niemand erklärt, wie Formulare funktionieren.`,
          `Redaktion: Und Ihr Rat an Bürgerinnen und Bürger?`,
          `${name}: Fragen stellen, Fristen notieren und Erfahrungen teilen. Wer früh Bescheid weiß, spart Zeit und Nerven. Am ${day} starten wir übrigens eine offene Sprechstunde.`,
        ];
        const baseEn = [
          `Interview: ${name} on ${tEn}`,
          `Editors: Ms ${name}, you have advised people in ${city} for years. What do you hear most often about ${tEn}?`,
          `${name}: Many praise ${proEn}. At the same time they report ${conEn}. Both are real—and belong in any honest debate.`,
          `Editors: What should the city change first?`,
          `${name}: Clear information and reachable contacts at the ${place}. Technology alone is not enough if nobody explains how forms work.`,
          `Editors: And your advice to citizens?`,
          `${name}: Ask questions, note deadlines and share experiences. Those who know early save time and nerves. On ${day} we are starting an open consultation hour, by the way.`,
        ];
        const { de, en } = compose(baseDe, baseEn, extras.de.slice(0, 3), extras.en.slice(0, 3), 150, 400, i + 3);
        return article("B1", `Interview ${n}`, "Goethe B1 · Lesen · Interview", de, en, [
          q("Was reicht laut Interview nicht allein?", "According to the interview, what alone is not enough?", ["Technik", "Ansprechpersonen", "Verständliche Informationen", "Sprechstunden"], "Technik"),
          q("Wann startet die Sprechstunde?", "When does the consultation hour start?", [`Am ${day}`, "Nie", "Nur online ohne Termin", "In zehn Jahren"], `Am ${day}`),
        ]);
      },
    ];
    const a = templates[i % templates.length]();
    assertRange("B1", a.title, a.passage);
    out.push(a);
  }
  return out;
}

/* ─── B2: 400–800 — newspaper, reviews, columns, popular science ─── */

function buildB2() {
  const out = [];
  const themes = [
    { de: "nachhaltiger Tourismus", en: "sustainable tourism", askDe: "transparentere Zertifizierungen", askEn: "more transparent certifications", riskDe: "Greenwashing", riskEn: "greenwashing" },
    { de: "digitale Bildung", en: "digital education", askDe: "gezielte Förderprogramme", askEn: "targeted support programs", riskDe: "eine wachsende digitale Kluft", riskEn: "a growing digital divide" },
    { de: "Stadtgrün", en: "urban greenery", askDe: "langfristige Pflegepläne", askEn: "long-term maintenance plans", riskDe: "Flächenkonflikte", riskEn: "land-use conflicts" },
    { de: "Lebensmittelverschwendung", en: "food waste", askDe: "klare Regeln und Anreize", askEn: "clear rules and incentives", riskDe: "reine Appelle ohne Wirkung", riskEn: "appeals alone without effect" },
    { de: "Fachkräftemangel", en: "skills shortages", askDe: "schnellere Anerkennung von Abschlüssen", askEn: "faster recognition of qualifications", riskDe: "bürokratische Verzögerungen", riskEn: "bureaucratic delays" },
  ];

  for (let i = 0; i < PER_LEVEL; i++) {
    const theme = themes[i % themes.length];
    const city = pick(CITIES, i);
    const name = pick(NAMES, i + 6);
    const name2 = pick(NAMES, i + 16);
    const place = pick(PLACES, i + 2);
    const n = i + 1;
    const extras = longExtras(city, name, theme.de, theme.en, i);

    const templates = [
      () => {
        const baseDe = [
          `${theme.de.charAt(0).toUpperCase() + theme.de.slice(1)}: Was ${city} jetzt entscheiden muss`,
          `In ${city} ist ${theme.de} vom Randthema zum Dauerbrenner geworden. Hotels, Schulen, Betriebe und Initiativen argumentieren mit Zahlen – und mit Geschichten. Eine Tour durch den ${place}-Kiez zeigt, wie nah Ideal und Alltag beieinanderliegen.`,
          `Befürworterinnen und Befürworter verweisen auf messbare Fortschritte: weniger Leerstand an manchen Tagen, mehr Nachfrage nach lokalen Angeboten, steigendes Interesse an Weiterbildung. ${name}, die ein kleines Projekt koordiniert, spricht von „Lernjahren“ statt von fertigen Lösungen.`,
          `Skeptiker warnen vor ${theme.riskDe}. Labels und Schlagworte könnten Vertrauen zerstören, wenn Kontrolle fehlt. Im Stadtrat fordern mehrere Fraktionen deshalb ${theme.askDe}. Ohne nachvollziehbare Kriterien bleibe Politik anfällig für Marketing.`,
          `Vergleichsstädte experimentieren mit Pilotzonen und öffentlichen Dashboards. ${name2} aus der Verwaltung sagt: „Wir brauchen Zwischenbilanzen, die auch unangenehme Ergebnisse zeigen.“ Genau das fehle oft, weil Scheitern als Gesichtsverlust gelte.`,
          `Für Leserinnen und Leser heißt das: Fortschritt erkennen, ohne Naivität. ${theme.de.charAt(0).toUpperCase() + theme.de.slice(1)} wird in ${city} nicht an einem einzigen Beschluss scheitern oder gelingen – sondern an der Qualität der nächsten fünf Jahre Umsetzung.`,
        ];
        const baseEn = [
          `${theme.en.charAt(0).toUpperCase() + theme.en.slice(1)}: What ${city} must decide now`,
          `In ${city}, ${theme.en} has moved from a side issue to a constant topic. Hotels, schools, businesses and initiatives argue with figures—and with stories. A walk through the ${place} neighborhood shows how close ideals and everyday life are.`,
          `Supporters point to measurable progress: less vacancy on some days, more demand for local offers, rising interest in training. ${name}, who coordinates a small project, speaks of “learning years” rather than finished solutions.`,
          `Skeptics warn about ${theme.riskEn}. Labels and slogans can destroy trust when oversight is missing. Several factions on the city council therefore demand ${theme.askEn}. Without traceable criteria, politics stays vulnerable to marketing.`,
          `Peer cities experiment with pilot zones and public dashboards. ${name2} from the administration says: “We need interim reviews that also show uncomfortable results.” That is often missing because failure is treated as loss of face.`,
          `For readers that means: recognize progress without naivety. ${theme.en.charAt(0).toUpperCase() + theme.en.slice(1)} in ${city} will not succeed or fail on a single decision—but on the quality of the next five years of implementation.`,
        ];
        const { de, en } = compose(baseDe, baseEn, extras.de, extras.en, 400, 800, i);
        return article("B2", `Zeitungsartikel ${theme.de} ${n}`, "Goethe B2 · Lesen · Zeitungsartikel", de, en, [
          q("Was fordern Fraktionen im Stadtrat?", "What do council factions demand?", [theme.askDe.charAt(0).toUpperCase() + theme.askDe.slice(1), "Weniger Information", "Sofortiges Verbot aller Projekte", "Keine Kriterien"], theme.askDe.charAt(0).toUpperCase() + theme.askDe.slice(1)),
          q("Wovor warnen Skeptiker?", "What do skeptics warn about?", [theme.riskDe.charAt(0).toUpperCase() + theme.riskDe.slice(1), "Zu viele Zwischenbilanzen", "Zu klare Zahlen", "Zu viel Transparenz"], theme.riskDe.charAt(0).toUpperCase() + theme.riskDe.slice(1)),
        ]);
      },
      () => {
        const baseDe = [
          `Rezension: „Alltag und Anspruch“ – eine Ausstellung in ${city}`,
          `Die Ausstellung im ${place} versammelt Fotos, kurze Texte und Alltagsobjekte rund um ${theme.de}. Kuratorin ${name} will keine Heldengeschichte erzählen, sondern Widersprüche sichtbar machen: Enthusiasmus neben Erschöpfung, Ideale neben Kompromissen.`,
          `Besonders überzeugend sind die Stationen, an denen Besuchende eigene Notizen hinterlassen dürfen. Daraus entsteht ein zweiter, lebendiger Kommentar zur Schau. Weniger gelungen wirkt die Tonspur im letzten Raum – zu laut, zu belehrend.`,
          `Inhaltlich bleibt die These klar: Ohne ${theme.askDe} droht ${theme.riskDe}. Die Ausstellung übersetzt diese eher technische Forderung in greifbare Szenen aus Schulen, Betrieben und Nachbarschaften.`,
          `${name2} schreibt im Begleitheft, Fortschritt brauche „öffentliche Geduld“. Die Schau selbst praktiziert das, indem sie offene Fragen stehen lässt statt sie zuzudecken.`,
          `Fazit: sehenswert für alle, die ${theme.de} nicht nur als Schlagwort kennen. Bis Ende des Monats, Eintritt frei an jedem ersten Dienstag.`,
        ];
        const baseEn = [
          `Review: “Everyday life and aspiration” – an exhibition in ${city}`,
          `The exhibition at the ${place} gathers photos, short texts and everyday objects around ${theme.en}. Curator ${name} does not want a hero story but to make contradictions visible: enthusiasm beside exhaustion, ideals beside compromises.`,
          `Especially convincing are stations where visitors may leave their own notes. A second, living commentary on the show emerges. Less successful is the audio track in the last room—too loud, too didactic.`,
          `Substantively the thesis stays clear: without ${theme.askEn}, ${theme.riskEn} looms. The exhibition translates this rather technical demand into tangible scenes from schools, workplaces and neighborhoods.`,
          `${name2} writes in the booklet that progress needs “public patience.” The show itself practices that by leaving open questions instead of covering them up.`,
          `Verdict: worth seeing for anyone who knows ${theme.en} as more than a buzzword. Until the end of the month; free entry every first Tuesday.`,
        ];
        const { de, en } = compose(baseDe, baseEn, extras.de, extras.en, 400, 800, i + 3);
        return article("B2", `Rezension Ausstellung ${n}`, "Goethe B2 · Lesen · Rezension", de, en, [
          q("Was wirkt weniger gelungen?", "What seems less successful?", ["Die Tonspur im letzten Raum", "Die Notizstationen", "Das Begleitheft", "Der freie Eintritt"], "Die Tonspur im letzten Raum"),
          q("Was droht ohne die geforderte Maßnahme?", "What looms without the demanded measure?", [theme.riskDe.charAt(0).toUpperCase() + theme.riskDe.slice(1), "Sofortiger Erfolg", "Zu viel Geduld", "Keine Ausstellung"], theme.riskDe.charAt(0).toUpperCase() + theme.riskDe.slice(1)),
        ]);
      },
      () => {
        const baseDe = [
          `Kolumne: Der lange Weg hinter dem Hashtag`,
          `Jedes Jahr entdecken Medien ${theme.de} neu – als wäre das Thema gestern erfunden worden. In ${city} kennen Praktikerinnen und Praktiker den Zyklus: Aufregung, Förderanträge, ernüchternde Zwischenberichte, dann Stille.`,
          `Ich plädiere nicht für Zynismus. Ich plädiere für Handwerk. Wer ${theme.askDe} fordert, muss auch erklären, wer kontrolliert, wer zahlt und wer bei Misserfolg die Verantwortung trägt.`,
          `${name} aus einer Nachbarschaftsinitiative sagte mir: „Wir brauchen weniger Heldengeschichten und mehr Dienstagvormittag.“ Gemeint ist die unglamouröse Arbeit zwischen Sitzungen, Tabellen und Telefonaten.`,
          `Genau dort entscheidet sich, ob aus Absicht Struktur wird. Und genau dort entsteht oder zerbricht Vertrauen – schneller als jeder Hashtag es reparieren kann.`,
          `Wenn ${city} ${theme.riskDe} vermeiden will, reicht Begeisterung nicht. Es braucht Routinen der Überprüfung. Das klingt trocken. Es ist die eigentliche Sensation.`,
        ];
        const baseEn = [
          `Column: The long road behind the hashtag`,
          `Every year media rediscover ${theme.en}—as if the topic were invented yesterday. In ${city}, practitioners know the cycle: excitement, grant applications, sobering interim reports, then silence.`,
          `I am not arguing for cynicism. I am arguing for craft. Those who demand ${theme.askEn} must also explain who checks, who pays and who owns failure.`,
          `${name} from a neighborhood initiative told me: “We need fewer hero stories and more Tuesday mornings.” She means the unglamorous work between meetings, spreadsheets and phone calls.`,
          `That is exactly where intention becomes structure—or does not. And that is where trust is built or broken faster than any hashtag can repair.`,
          `If ${city} wants to avoid ${theme.riskEn}, enthusiasm is not enough. It needs routines of review. That sounds dry. It is the real sensation.`,
        ];
        const { de, en } = compose(baseDe, baseEn, extras.de, extras.en, 400, 800, i + 5);
        return article("B2", `Kolumne ${n}`, "Goethe B2 · Lesen · Kolumne", de, en, [
          q("Wofür plädiert die Kolumne?", "What does the column argue for?", ["Handwerk und Überprüfung", "Nur Hashtags", "Zynismus als Ideal", "Stille ohne Berichte"], "Handwerk und Überprüfung"),
          q("Was meint „Dienstagvormittag“?", "What does “Tuesday morning” mean?", ["Unglamouröse Alltagsarbeit", "Nur Feiern", "Medienaufregung", "Hashtags schreiben"], "Unglamouröse Alltagsarbeit"),
        ]);
      },
      () => {
        const baseDe = [
          `Wissen kompakt: Was Studien zu ${theme.de} wirklich sagen`,
          `Populärwissenschaftlich verkürzt lautet die Botschaft oft: „Mehr davon – und alles wird besser.“ Die Forschungslage zu ${theme.de} ist nüchterner. Metaanalysen zeigen moderate Effekte, stark abhängig von Kontext und Umsetzung.`,
          `In ${city} testet ein Team um ${name} seit zwei Jahren gestaffelte Maßnahmen. Erste Ergebnisse deuten darauf hin, dass Information plus Anreiz wirksamer ist als Information allein. Reine Verbote ohne Alternative erzeugen Ausweichverhalten.`,
          `Methodisch warnen die Autorinnen vor kurzen Beobachtungsfenstern. Viele Projekte messen Erfolg nach drei Monaten – zu früh für Routinenwechsel. ${name2} empfiehlt deshalb feste Evaluationspunkte nach sechs und zwölf Monaten.`,
          `Ein zweiter Befund betrifft Ungleichheit: Angebote erreichen häufiger Menschen mit Zeit, Bildung und Netzzugang. Ohne ${theme.askDe} droht ${theme.riskDe} die sozialen Unterschiede zu vergrößern.`,
          `Fazit für Laien: Skepsis ist kein Nein zu Fortschritt, sondern ein Ja zu besserem Design. Wer Zahlen liest, sollte immer fragen: Für wen gilt das Ergebnis – und unter welchen Bedingungen?`,
        ];
        const baseEn = [
          `Knowledge compact: What studies on ${theme.en} really say`,
          `In popular science the message is often shortened to: “More of it—and everything improves.” The research on ${theme.en} is soberer. Meta-analyses show moderate effects, strongly dependent on context and implementation.`,
          `In ${city} a team around ${name} has tested staged measures for two years. Early results suggest information plus incentive works better than information alone. Bans without alternatives create avoidance behavior.`,
          `Methodologically the authors warn against short observation windows. Many projects measure success after three months—too early for routine change. ${name2} therefore recommends fixed evaluation points after six and twelve months.`,
          `A second finding concerns inequality: offers more often reach people with time, education and network access. Without ${theme.askEn}, ${theme.riskEn} risks widening social differences.`,
          `Takeaway for non-experts: skepticism is not a no to progress but a yes to better design. When reading figures, always ask: for whom does the result hold—and under what conditions?`,
        ];
        const { de, en } = compose(baseDe, baseEn, extras.de, extras.en, 400, 800, i + 7);
        return article("B2", `Popularwissenschaft ${n}`, "Goethe B2 · Lesen · Populärwissenschaft", de, en, [
          q("Was ist wirksamer laut Text?", "What is more effective according to the text?", ["Information plus Anreiz", "Nur Information", "Nur Verbote", "Keine Messung"], "Information plus Anreiz"),
          q("Wann soll evaluiert werden?", "When should evaluation happen?", ["Nach sechs und zwölf Monaten", "Nur nach drei Tagen", "Nie", "Nur vor dem Start"], "Nach sechs und zwölf Monaten"),
        ]);
      },
    ];
    const a = templates[i % templates.length]();
    assertRange("B2", a.title, a.passage);
    out.push(a);
  }
  return out;
}

/* ─── C1: 800–1,200 — academic, long reviews, in-depth reports ─── */

function buildC1() {
  const out = [];
  const themes = [
    ["urbane Mobilität", "urban mobility"],
    ["Wissenschaftskommunikation", "science communication"],
    ["Wohnraumpolitik", "housing policy"],
    ["Energieversorgung", "energy supply"],
    ["demografischer Wandel", "demographic change"],
  ];

  for (let i = 0; i < PER_LEVEL; i++) {
    const [topicDe, topicEn] = themes[i % themes.length];
    const city = pick(CITIES, i + 8);
    const name = pick(NAMES, i + 10);
    const name2 = pick(NAMES, i + 20);
    const place = pick(PLACES, i + 3);
    const n = i + 1;
    const extras = academicExtras(city, name, topicDe, topicEn, i);
    const more = longExtras(city, name2, topicDe, topicEn, i + 9);

    const templates = [
      () => {
        const baseDe = [
          `Forschungsskizze: Governance und ${topicDe} in ${city}`,
          `Die Debatte um ${topicDe} wird in ${city} mit bemerkenswerter Intensität geführt, doch die analytische Klarheit hält mit der öffentlichen Lautstärke nicht Schritt. Der vorliegende Text ordnet empirische Hinweise, institutionelle Arrangements und normative Konflikte.`,
          `Ausgangspunkt ist die Beobachtung, dass isolierte Verbote weniger wirksam sind als kombinierte Anreiz- und Infrastrukturpolitik. ${name} zeigt anhand von Verwaltungsdaten, dass Compliance steigt, wenn Alternativen real existieren und Kommunikation früh einsetzt.`,
          `Gleichzeitig stoßen Reformen auf Widerstand, sobald Privilegien infrage gestellt werden. Das ist kein Randphänomen, sondern ein zentraler Mechanismus: Verteilungskonflikte erscheinen oft als Technikdebatten.`,
          `Im Feldbericht aus dem Umfeld des ${place} wird deutlich, wie eng Alltagserfahrung und Akzeptanz verknüpft sind. Wer längere Wege oder höhere Kosten trägt, verlangt nachvollziehbare Ausgleichsregeln.`,
          `${name2} plädiert für transparente Abwägung und evaluierbare Zwischenziele, ohne den Anspruch auf schnelle Symbolpolitik zu bedienen. Genau diese Haltung kennzeichnet wissenschaftlich informierte Steuerung.`,
        ];
        const baseEn = [
          `Research sketch: Governance and ${topicEn} in ${city}`,
          `The debate on ${topicEn} is conducted with remarkable intensity in ${city}, yet analytical clarity does not keep pace with public volume. This text situates empirical cues, institutional arrangements and normative conflicts.`,
          `The starting point is the observation that isolated bans are less effective than combined incentive and infrastructure policy. Using administrative data, ${name} shows that compliance rises when alternatives really exist and communication starts early.`,
          `At the same time, reforms meet resistance as soon as privileges are questioned. That is not a side issue but a central mechanism: distribution conflicts often appear as technical debates.`,
          `A field note from around the ${place} makes clear how tightly everyday experience and acceptance are linked. Those who bear longer routes or higher costs demand traceable compensatory rules.`,
          `${name2} argues for transparent weighing of options and evaluable interim goals, without catering to quick symbolic politics. Exactly this stance marks scientifically informed steering.`,
        ];
        const { de, en } = compose(
          baseDe,
          baseEn,
          [...extras.de, ...more.de],
          [...extras.en, ...more.en],
          800,
          1200,
          i
        );
        return article("C1", `Akademisch ${topicDe} ${n}`, "Goethe C1 · Lesen · Akademischer Text", de, en, [
          q("Was ist laut Text weniger wirksam?", "According to the text, what is less effective?", ["Isolierte Verbote", "Kombinierte Anreiz- und Infrastrukturpolitik", "Transparente Abwägung", "Evaluierbare Zwischenziele"], "Isolierte Verbote"),
          q("Wofür plädiert die Stimme im Text?", "What does the voice in the text advocate?", ["Transparente Abwägung und evaluierbare Zwischenziele", "Nur Symbolpolitik", "Keine Evaluation", "Sofortige Verbote ohne Alternative"], "Transparente Abwägung und evaluierbare Zwischenziele"),
        ]);
      },
      () => {
        const baseDe = [
          `Lange Rezension: Ein Sammelband zu ${topicDe}`,
          `Der Sammelband, herausgegeben von ${name}, versammelt Beiträge aus Soziologie, Ökonomie und Planungswissenschaft. Sein Anspruch ist hoch: ${topicDe} nicht als Modewort, sondern als Forschungsfeld mit Methodenstreit zu behandeln.`,
          `Stärken liegen in den Fallstudien zu ${city}. Hier werden Datenlagen offengelegt, Unsicherheiten benannt und politische Trade-offs nicht wegretuschiert. Schwächer bleiben Kapitel, die internationale Vergleiche nur anekdotisch führen.`,
          `Besonders lesenswert ist der Essay von ${name2} über Öffentlichkeit und Expertise. Er zeigt, wie wissenschaftliche Vorläufigkeit in Medienformaten zu Scheinsicherheit werden kann – und welche redaktionellen Gegenmittel existieren.`,
          `Für Praktikerinnen und Praktiker im Umfeld des ${place} bietet der Band Checklisten zur Evaluation. Sie sind nüchtern formuliert und gerade deshalb brauchbar.`,
          `Insgesamt: ein anspruchsvolles Buch, das Geduld verlangt und belohnt. Es ersetzt keine Lokalpolitik, schärft aber die Kriterien, mit denen Lokalpolitik beurteilt werden sollte.`,
        ];
        const baseEn = [
          `Long review: An edited volume on ${topicEn}`,
          `The volume, edited by ${name}, gathers contributions from sociology, economics and planning. Its ambition is high: to treat ${topicEn} not as a buzzword but as a research field with methodological dispute.`,
          `Strengths lie in the case studies on ${city}. Data situations are disclosed, uncertainties named and political trade-offs not airbrushed away. Weaker are chapters that run international comparisons only anecdotally.`,
          `Especially worth reading is ${name2}’s essay on the public and expertise. It shows how scientific provisionality can become false certainty in media formats—and which editorial counters exist.`,
          `For practitioners around the ${place}, the book offers evaluation checklists. They are soberly worded and useful precisely for that reason.`,
          `Overall: a demanding book that requires and rewards patience. It does not replace local politics, but sharpens the criteria by which local politics should be judged.`,
        ];
        const { de, en } = compose(
          baseDe,
          baseEn,
          [...extras.de, ...more.de],
          [...extras.en, ...more.en],
          800,
          1200,
          i + 4
        );
        return article("C1", `Lange Rezension ${n}`, "Goethe C1 · Lesen · Lange Rezension", de, en, [
          q("Wo liegen die Stärken des Bandes?", "Where are the volume’s strengths?", [`In den Fallstudien zu ${city}`, "Nur in Anekdoten", "In fehlenden Daten", "In Symbolpolitik"], `In den Fallstudien zu ${city}`),
          q("Was können Scheinsicherheit erzeugen?", "What can create false certainty?", ["Medienformate, die Vorläufigkeit verkürzen", "Zu viele Unsicherheiten nennen", "Checklisten", "Geduld"], "Medienformate, die Vorläufigkeit verkürzen"),
        ]);
      },
      () => {
        const baseDe = [
          `Reportage: ${topicDe.charAt(0).toUpperCase() + topicDe.slice(1)} hinter den Kulissen in ${city}`,
          `Morgens um sieben am ${place}: Schichtwechsel, Zahlen auf Bildschirmen, kurze Absprachen. Wer ${topicDe} nur aus Sonntagsreden kennt, trifft hier auf die Materialität von Personalplänen und Wartungsverträgen.`,
          `${name} arbeitet seit zwölf Jahren in der Koordination. Sie beschreibt Fortschritte ohne Pathos und Engpässe ohne Dramatisierung. „Wir brauchen verlässliche Zwischenziele“, sagt sie, „sonst verlieren Teams den Sinn für Prioritäten.“`,
          `Im Gespräch mit ${name2} aus der Zivilgesellschaft wird ein anderer Ton laut: Misstrauen gegenüber Kennzahlen, die soziale Kosten ausblenden. Die Reportage stellt beide Perspektiven nebeneinander, ohne eine vorschnell zu siegen zu lassen.`,
          `Abends in einer Bürgerversammlung zeigt sich die demokratische Reibung: Wer zahlt, wer profitiert, wer wartet? Die Fragen sind alt, die Dringlichkeit neu.`,
          `Der Befund dieser Tage in ${city} lautet: Tiefe Berichterstattung muss Komplexität aushalten und trotzdem lesbar bleiben. Genau dazwischen entscheidet sich, ob Öffentlichkeit Steuerung kontrollieren kann.`,
        ];
        const baseEn = [
          `In-depth report: ${topicEn.charAt(0).toUpperCase() + topicEn.slice(1)} behind the scenes in ${city}`,
          `Seven in the morning at the ${place}: shift change, numbers on screens, brief agreements. Anyone who knows ${topicEn} only from Sunday speeches meets here the materiality of staffing plans and maintenance contracts.`,
          `${name} has worked in coordination for twelve years. She describes progress without pathos and bottlenecks without dramatization. “We need reliable interim goals,” she says, “otherwise teams lose their sense of priorities.”`,
          `In conversation with ${name2} from civil society another tone appears: distrust of metrics that hide social costs. The report places both perspectives side by side without letting one win too quickly.`,
          `In the evening at a town hall meeting, democratic friction shows: who pays, who benefits, who waits? The questions are old; the urgency is new.`,
          `The finding from these days in ${city}: deep reporting must tolerate complexity and still remain readable. Exactly in between decides whether the public can oversee steering.`,
        ];
        const { de, en } = compose(
          baseDe,
          baseEn,
          [...extras.de, ...more.de],
          [...extras.en, ...more.en],
          800,
          1200,
          i + 8
        );
        return article("C1", `Reportage ${n}`, "Goethe C1 · Lesen · Reportage", de, en, [
          q("Was braucht das Team laut Koordination?", "According to coordination, what does the team need?", ["Verlässliche Zwischenziele", "Nur Sonntagsreden", "Keine Prioritäten", "Weniger Lesbarkeit"], "Verlässliche Zwischenziele"),
          q("Wovor misstraut die Zivilgesellschaft?", "What does civil society distrust?", ["Kennzahlen, die soziale Kosten ausblenden", "Bürgerversammlungen", "Zwischenziele", "Personalpläne"], "Kennzahlen, die soziale Kosten ausblenden"),
        ]);
      },
    ];
    const a = templates[i % templates.length]();
    assertRange("C1", a.title, a.passage);
    out.push(a);
  }
  return out;
}

/* ─── C2: 1,200–2,000 — literary, academic excerpts, philosophy/culture ─── */

function buildC2() {
  const out = [];
  const themes = [
    { de: "Kultur des Zweifels", en: "culture of doubt", riskDe: "Entscheidungsfähigkeit untergraben", riskEn: "undermine the ability to decide", stanceDe: "Evidenz ernst nehmen ohne endgültige Wahrheitsansprüche", stanceEn: "take evidence seriously without claiming final truths" },
    { de: "Automatisierung der Wissensarbeit", en: "automation of knowledge work", riskDe: "Polarisierung des Arbeitsmarktes", riskEn: "polarization of the labor market", stanceDe: "Weiterbildungssysteme zügig anpassen", stanceEn: "adapt continuing-education systems quickly" },
    { de: "öffentliche Deliberation", en: "public deliberation", riskDe: "Verrohung der Debatte", riskEn: "coarsening of debate", stanceDe: "argumentative Standards institutionell sichern", stanceEn: "secure argumentative standards institutionally" },
    { de: "globale Lieferketten", en: "global supply chains", riskDe: "systemische Fragilität", riskEn: "systemic fragility", stanceDe: "Resilienz durch Diversifikation stärken", stanceEn: "strengthen resilience through diversification" },
    { de: "Erinnerungskultur", en: "culture of remembrance", riskDe: "Ritualisierung ohne Reflexion", riskEn: "ritualization without reflection", stanceDe: "kritische Aneignung statt bloßer Wiederholung", stanceEn: "critical appropriation rather than mere repetition" },
  ];

  for (let i = 0; i < PER_LEVEL; i++) {
    const theme = themes[i % themes.length];
    const name = pick(NAMES, i + 12);
    const name2 = pick(NAMES, i + 22);
    const city = pick(CITIES, i + 4);
    const n = i + 1;
    const lit = literaryExtras(name, theme.de, theme.en, i);
    const acad = academicExtras(city, name2, theme.de, theme.en, i + 5);
    const more = longExtras(city, name, theme.de, theme.en, i + 11);

    const templates = [
      () => {
        const baseDe = [
          `Literarischer Auszug: Notizen zu einer ${theme.de}`,
          `Der Erzähler geht durch ${city} und sammelt Sätze, die andere wegwerfen. In ihnen erscheint ${theme.de} nicht als Theorie, sondern als Wetterlage: mal klar, mal drückend, immer spürbar.`,
          `${name} – so heißt die Figur nur in den Randnotizen – beobachtet, wie Gewissheiten brüchig werden, ohne dass deshalb alles gleichgültig würde. Gerade diese Spannung hält den Text zusammen.`,
          `Zwischen Bahnhof und Fluss entsteht eine Szene, in der Zweifel produktiv wird: Fragen öffnen Wege, statt sie zu blockieren. Doch der Text warnt auch: Überdehnter Relativismus kann ${theme.riskDe}.`,
          `Am Ende bleibt eine knappe Maxime stehen, fast beiläufig: ${theme.stanceDe}. Sie klingt nach Ethik und nach Handwerk zugleich.`,
        ];
        const baseEn = [
          `Literary excerpt: Notes on a ${theme.en}`,
          `The narrator walks through ${city} collecting sentences others discard. In them ${theme.en} appears not as theory but as weather: sometimes clear, sometimes heavy, always felt.`,
          `${name}—the figure’s name only in the margins—watches certainties turn brittle without everything becoming indifferent. Exactly this tension holds the text together.`,
          `Between station and river a scene emerges in which doubt becomes productive: questions open paths instead of blocking them. Yet the text also warns: overstretched relativism can ${theme.riskEn}.`,
          `At the end a brief maxim remains, almost casually: ${theme.stanceEn}. It sounds like ethics and craft at once.`,
        ];
        const { de, en } = compose(
          baseDe,
          baseEn,
          [...lit.de, ...acad.de, ...more.de],
          [...lit.en, ...acad.en, ...more.en],
          1200,
          2000,
          i
        );
        return article("C2", `Literarisch ${theme.de} ${n}`, "Goethe C2 · Lesen · Literarischer Auszug", de, en, [
          q("Was kann überdehnter Relativismus bewirken?", "What can overstretched relativism do?", [theme.riskDe.charAt(0).toUpperCase() + theme.riskDe.slice(1), "Mehr Dogmatismus erzwingen", "Alle Konflikte lösen", "Komplexität beseitigen"], theme.riskDe.charAt(0).toUpperCase() + theme.riskDe.slice(1)),
          q("Welche Maxime bleibt stehen?", "Which maxim remains?", [theme.stanceDe.charAt(0).toUpperCase() + theme.stanceDe.slice(1), "Handlungsunfähigkeit als Ideal", "Dogmatismus als Lösung", "Komplexität leugnen"], theme.stanceDe.charAt(0).toUpperCase() + theme.stanceDe.slice(1)),
        ]);
      },
      () => {
        const baseDe = [
          `Fachlicher Auszug: ${theme.de.charAt(0).toUpperCase() + theme.de.slice(1)} als Forschungsproblem`,
          `In einem Working Paper aus ${city} untersucht ${name} ${theme.de} mit gemischten Methoden. Die Ausgangsthese lautet, dass moderne Gesellschaften Differenzierung brauchen, ohne Entscheidungsfähigkeit zu verlieren.`,
          `Empirisch zeigt sich ein Doppelbefund: Skepsis schützt vor Dogmatismus; zugleich kann ein überdehnter Relativismus ${theme.riskDe}. Die Autorin votiert dafür, ${theme.stanceDe}.`,
          `${name2} kommentiert in einem Peer-Review, der Text vermeide Scheinlösungen und mache Unsicherheit kommunizierbar. Genau das fehle in weiten Teilen der öffentlichen Debatte.`,
          `Der Auszug endet mit einer methodischen Mahnung: Komplexität nicht als Ausrede für Handlungsunfähigkeit zu missbrauchen. Steuerung bleibe möglich – und begründungspflichtig.`,
        ];
        const baseEn = [
          `Scholarly excerpt: ${theme.en.charAt(0).toUpperCase() + theme.en.slice(1)} as a research problem`,
          `In a working paper from ${city}, ${name} examines ${theme.en} with mixed methods. The starting thesis is that modern societies need differentiation without losing the ability to decide.`,
          `Empirically a double finding appears: skepticism protects against dogmatism; at the same time overstretched relativism can ${theme.riskEn}. The author argues that we should ${theme.stanceEn}.`,
          `${name2} comments in a peer review that the text avoids pseudo-solutions and makes uncertainty communicable. Exactly that is missing in large parts of public debate.`,
          `The excerpt ends with a methodological warning: not to misuse complexity as an excuse for inability to act. Steering remains possible—and in need of justification.`,
        ];
        const { de, en } = compose(
          baseDe,
          baseEn,
          [...acad.de, ...more.de, ...lit.de],
          [...acad.en, ...more.en, ...lit.en],
          1200,
          2000,
          i + 3
        );
        return article("C2", `Fachauszug ${n}`, "Goethe C2 · Lesen · Fachlicher Auszug", de, en, [
          q("Was schützt Skepsis laut Text?", "According to the text, what does skepticism protect against?", ["Dogmatismus", "Alle Daten", "Peer-Review", "Handlungsfähigkeit allein"], "Dogmatismus"),
          q("Wofür votiert die Autorin?", "What does the author argue for?", [theme.stanceDe.charAt(0).toUpperCase() + theme.stanceDe.slice(1), "Komplexität als Ausrede", "Entscheidungsfähigkeit aufgeben", "Unsicherheit verbergen"], theme.stanceDe.charAt(0).toUpperCase() + theme.stanceDe.slice(1)),
        ]);
      },
      () => {
        const baseDe = [
          `Essay: Philosophie und Kultur unter dem Vorzeichen der ${theme.de}`,
          `Was bedeutet es für eine Kultur, Zweifel nicht nur auszuhalten, sondern zu kultivieren? Der Essay nimmt ${theme.de} als Leitmotiv und prüft, wo produktive Skepsis in Lähmung kippt.`,
          `In ${city} begegnen einander Theaterabend, Seminardiskussion und Straßenprotest – drei Öffentlichkeiten mit unterschiedlichen Regeln. ${name} liest sie als Übungsfelder der Urteilskraft.`,
          `Die Gefahr ist benannt: Ein überdehnter Relativismus kann ${theme.riskDe}. Die Gegenbewegung darf jedoch nicht in Dogmatik zurückfallen. Deshalb die zentrale Forderung, ${theme.stanceDe}.`,
          `${name2} erinnert daran, dass kulturelle Formen – Ritual, Kritik, Ironie – historisch gewachsen sind. Wer sie nur zitiert, ohne sie anzueignen, erzeugt leere Wiederholung.`,
          `Der Text schließt ohne Triumph. Er empfiehlt Aufmerksamkeit als ethische Praxis: genau hinsehen, langsam urteilen, begründet handeln.`,
        ];
        const baseEn = [
          `Essay: Philosophy and culture under the sign of ${theme.en}`,
          `What does it mean for a culture not only to endure doubt but to cultivate it? The essay takes ${theme.en} as guiding motif and tests where productive skepticism tips into paralysis.`,
          `In ${city}, a theater evening, a seminar discussion and a street protest meet—three publics with different rules. ${name} reads them as training grounds for judgment.`,
          `The danger is named: overstretched relativism can ${theme.riskEn}. The counter-move must not fall back into dogma. Hence the central demand to ${theme.stanceEn}.`,
          `${name2} recalls that cultural forms—ritual, critique, irony—grew historically. Those who only quote them without appropriating them produce empty repetition.`,
          `The text closes without triumph. It recommends attention as ethical practice: look closely, judge slowly, act with reasons.`,
        ];
        const { de, en } = compose(
          baseDe,
          baseEn,
          [...lit.de, ...more.de, ...acad.de],
          [...lit.en, ...more.en, ...acad.en],
          1200,
          2000,
          i + 7
        );
        return article("C2", `Kulturessay ${n}`, "Goethe C2 · Lesen · Kultur-/Philosophieessay", de, en, [
          q("Worin kann produktive Skepsis kippen?", "Into what can productive skepticism tip?", ["Lähmung", "Triumph", "Nur Ritual", "Leere Wiederholung als Ideal"], "Lähmung"),
          q("Was wird als ethische Praxis empfohlen?", "What is recommended as ethical practice?", ["Aufmerksamkeit", "Schnelles Urteilen ohne Gründe", "Dogmatik", "Ignorieren"], "Aufmerksamkeit"),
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
        id: `de-article-${passage.level.toLowerCase()}-${String(n).padStart(4, "0")}-q${qi + 1}`,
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

console.log("German articles written:", OUT);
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
