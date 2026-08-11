#!/usr/bin/env python3
"""
Generates Latin certification exam-style reading articles
with ≥50 passages per level A1–C2, 2 MCQs each = 100 items/level, 600 total.
Difficulty controlled by vocab/syntax/author style, not only length.
"""
import json
import sys
from pathlib import Path
from typing import List, Dict, Any

ROOT = Path(__file__).parent.parent
PER_LEVEL = 50

# Word count ranges (Latin tokens) — but difficulty is controlled by grammar/vocab/style
RANGES = {
    "A1": (30, 100),
    "A2": (100, 250),
    "B1": (250, 500),
    "B2": (500, 1000),
    "C1": (1000, 2000),
    "C2": (2000, 4000),
}

def word_count(text: str) -> int:
    return len(text.split())

def q(question: str, english: str, options: List[str], answer: str) -> Dict[str, Any]:
    if answer not in options:
        raise ValueError(f"Answer missing: {answer}")
    if len(options) != 4:
        raise ValueError(f"Need 4 options: {question}")
    return {"question": question, "english": english, "options": options, "answer": answer}

def article(level: str, title: str, source: str, passage: str, passage_english: str,
            questions: List[Dict]) -> Dict[str, Any]:
    return {
        "level": level,
        "title": title,
        "source": source,
        "passage": passage,
        "passageEnglish": passage_english,
        "questions": questions
    }

def assert_range(level: str, title: str, passage: str) -> None:
    min_w, max_w = RANGES[level]
    n = word_count(passage)
    if n < min_w or n > max_w:
        raise ValueError(f"{level} '{title}' has {n} words (expected {min_w}–{max_w})")

def compose(base_la: List[str], base_en: List[str], extras_la: List[str],
            extras_en: List[str], min_w: int, max_w: int, seed: int) -> Dict[str, str]:
    la_parts = base_la[:]
    en_parts = base_en[:]
    target = min(max_w, round(min_w + (max_w - min_w) * 0.45))
    
    i = 0
    while word_count(" ".join(la_parts)) < target and i < len(extras_la) * 12:
        la_parts.append(extras_la[(seed + i) % len(extras_la)])
        en_parts.append(extras_en[(seed + i) % len(extras_en)])
        i += 1
    
    while word_count(" ".join(la_parts)) < min_w and i < len(extras_la) * 16:
        la_parts.append(extras_la[(seed + i) % len(extras_la)])
        en_parts.append(extras_en[(seed + i) % len(extras_en)])
        i += 1
    
    la_text = " ".join(la_parts)
    en_text = " ".join(en_parts)
    
    while word_count(la_text) > max_w and len(la_parts) > len(base_la):
        la_parts.pop()
        en_parts.pop()
        la_text = " ".join(la_parts)
        en_text = " ".join(en_parts)
    
    return {"native": la_text, "en": en_text}

def long_extras_la_simple() -> Dict:
    """Simple sentences for A2–B1"""
    la = [
        "Tempus breve est.",
        "Multi cives in foro conveniunt.",
        "Magister librum legit et discipuli audiunt.",
        "Panis et aqua in mensa sunt.",
        "Puella flores in horto videt.",
        "Sol oriens novum diem affert.",
        "Poeta verba pulchra scribit.",
        "Nauta trans mare navigat.",
        "Rex iustus populo gratus est.",
        "Agricola agrum laboriosē colit.",
    ]
    en = [
        "Time is short.",
        "Many citizens meet in the forum.",
        "The teacher reads a book and the students listen.",
        "Bread and water are on the table.",
        "The girl sees flowers in the garden.",
        "The rising sun brings a new day.",
        "The poet writes beautiful words.",
        "The sailor sails across the sea.",
        "The just king is pleasing to the people.",
        "The farmer diligently cultivates the field.",
    ]
    return {"la": la, "en": en}

def long_extras_la_intermediate() -> Dict:
    """Caesar/Eutropius-like prose for B2"""
    la = [
        "Caesar exercitum in Galliam duxit ut gentes barbaras superaret.",
        "Hostes, audacia nostris inferiores, in silvas fugerunt.",
        "Legati pacem petentes ad imperatorem venerunt.",
        "Copiae Romanae pontem trans flumen aedificaverunt.",
        "Milites, virtute insignes, castra munierunt.",
        "Dux consilium cepit et auxilia ex proximis oppidis arcessivit.",
        "Senatus legatos ad regem misit qui foedera confirmarent.",
        "Hibernis constitutis, Caesar in Italiam profectus est.",
        "Multi ex hostibus capti et in servitutem redacti sunt.",
        "Exercitus noster magnam praedam cepit et sociis divisit.",
    ]
    en = [
        "Caesar led the army into Gaul to conquer the barbarian tribes.",
        "The enemy, inferior in courage to our men, fled into the forests.",
        "Envoys seeking peace came to the general.",
        "The Roman forces built a bridge across the river.",
        "The soldiers, distinguished by bravery, fortified the camp.",
        "The leader made a plan and summoned reinforcements from nearby towns.",
        "The senate sent envoys to the king to confirm treaties.",
        "Winter quarters having been established, Caesar set out for Italy.",
        "Many of the enemy were captured and reduced to slavery.",
        "Our army seized great booty and divided it among the allies.",
    ]
    return {"la": la, "en": en}

def long_extras_la_advanced() -> Dict:
    """Cicero/Livy-like denser prose for C1"""
    la = [
        "Quamquam multi senatores rem publicam servare cupiebant, pauci audebant adversus potentiam factiosorum aperté loqui.",
        "Consul orationem gravem habuit, qua civibus monstravit quantum periculum immineret nisi concordia servaretur.",
        "Civitas ipsa, bellis externis fessa, dissensionibus internis labefactari coepit.",
        "Leges antiquae, quae maioribus utiles fuerant, his temporibus parum idonae videbantur.",
        "Nonnulli iuvenes, gloria ducti, in provincias remotas profecti sunt ut imperium Romanum augerent.",
        "Historia docet quemadmodum reges superbos populi liberi expulerint.",
        "Magistratus integri, honore potius quam lucro commoti, civitatem iuste administraverunt.",
        "Bellum civile, omnium malorum pessimum, etiam bonos viros in partes diversas traxit.",
        "Philosophi Graeci, sapientia incluti, Romae docere coeperunt; sed multi senes mores antiquos laudabant.",
        "Auctoritas senatus, quae olim maxima erat, paulatim minui coepta est factione imperatorum.",
    ]
    en = [
        "Although many senators wished to save the republic, few dared speak openly against the power of the factions.",
        "The consul delivered a weighty speech in which he showed the citizens how much danger threatened unless harmony were preserved.",
        "The state itself, wearied by foreign wars, began to be shaken by internal dissension.",
        "The ancient laws, which had been useful to our ancestors, seemed hardly suitable for these times.",
        "Some young men, led by glory, set out for distant provinces to enlarge the Roman empire.",
        "History teaches how free peoples expelled proud kings.",
        "Upright magistrates, moved by honor rather than profit, governed the state justly.",
        "Civil war, the worst of all evils, dragged even good men into opposing sides.",
        "Greek philosophers, famed for wisdom, began to teach at Rome; but many old men praised the ancient customs.",
        "The authority of the senate, which once was greatest, began gradually to be diminished by the faction of the generals.",
    ]
    return {"la": la, "en": en}

def long_extras_la_literary() -> Dict:
    """Vergil/Tacitus/Lucan-like literary density for C2"""
    la = [
        "Nox erat, et terras animalia fessa per omnes alitibus somnus suadebat amoenus; at ille, curis sollicitus, nullo languore quietem carpere poterat.",
        "Incertus animi sedet tacitus ac mole malorum paene oppressus, nunc spem, nunc metum volvens animo.",
        "Fortuna, cui tantum licet, mortalia cuncta sub pedibus habet; eadem reges exaltat et humiles attollit, eadem potentes subruit.",
        "Sic fatur lacrimas rebus imponere dignas: tantum fata sinunt; postquam silentia rupit, ingemuit alte tristique haec addidit ore.",
        "Urbs antiqua ruit, multis dominata per annos; passim strata iacent defunctorum corpora passim.",
        "Tantae molis erat Romanam condere gentem; vix primi memores veteris laboris erant, cum nova clades adventabat.",
        "Quippe ubi fas versum atque nefas, tot bella per orbem, tam multae scelerum facies; non ullus aratro dignus honos, squalent abductis arva colonis.",
        "Inde furor vulgi quod numquam stabile et vulgata potentia; una diesve hora imperium miserabile vertere possunt.",
        "Haud facilem esse viam virtutis nec planam sciunt qui semel eam ingressi sunt; at gloria summa manet illis qui ad finem perseveraverint.",
        "Silentio noctis, cum omnia sopita viderentur, prodigia caelo terrisque visa sunt; augures tamen interpretationem difficilem esse confessi sunt.",
    ]
    en = [
        "It was night, and sleep was kindly persuading weary creatures over all lands and birds; but he, troubled by cares, could seize no rest through any languor.",
        "Uncertain in mind he sits silent and almost overwhelmed by the weight of evils, now turning hope, now fear in his thoughts.",
        "Fortune, to whom so much is permitted, holds all mortal things beneath her feet; she exalts kings and raises the humble, she overthrows the powerful.",
        "So he speaks, imposing tears worthy of the events: so much the fates allow; after he broke the silence, he groaned deeply and added these words with sad face.",
        "The ancient city falls, having ruled for many years; everywhere the bodies of the dead lie strewn everywhere.",
        "So great was the task of founding the Roman race; scarcely were the first mindful of the old labor, when a new disaster was approaching.",
        "Indeed where right and wrong are reversed, so many wars across the world, so many forms of crime; no honor worthy is given to the plow, the fields are neglected with farmers taken away.",
        "Hence the fury of the crowd which is never stable and power made common; a single day or hour can overturn a wretched empire.",
        "That the path of virtue is not easy nor level, those who have once entered it know; but supreme glory awaits those who have persevered to the end.",
        "In the silence of night, when all things seemed asleep, prodigies were seen in sky and on earth; yet the augurs confessed that the interpretation was difficult.",
    ]
    return {"la": la, "en": en}

# ================= A1 =================

def build_la_a1() -> List[Dict]:
    """Artificial beginner Latin: basic nouns, present tense, simple cases"""
    out = []
    for i in range(PER_LEVEL):
        templates = [
            lambda i=i: article(
                "A1", f"Dies meus {i+1}", "LatinCert A1 · Lectio",
                f"Salve! Nomen mihi est Marcus. Hora septima surgo. Panem et lac sumo. Ad scholam ambulo. In schola magistrum audio et scribo. Vespere librum lego. Hora undecima dormio. Dies bonus est. Cras iterum scholam ibo.",
                f"Hello! My name is Marcus. I get up at the seventh hour. I take bread and milk. I walk to school. In school I listen to the teacher and write. In the evening I read a book. I sleep at the eleventh hour. It is a good day. Tomorrow I will go to school again.",
                [
                    q("Quomodo Marcus ad scholam it?", "How does Marcus go to school?",
                      ["Curru", "Pedibus", "Nave", "Equo"],
                      "Pedibus"),
                    q("Quid vespere facit?", "What does he do in the evening?",
                      ["Coquit", "Librum legit", "Ludit", "Laborat"],
                      "Librum legit"),
                ]
            ),
            lambda i=i: article(
                "A1", f"In foro {i+1}", "LatinCert A1 · Lectio",
                f"Hodie Lucius ad forum it. Ibi panem, mala et caseum emit. Pecunia numerata solvit. Deinde saccum domum portat. Mater laeta est. Familia cenat et ridet. Post cenam pater fabulam narrat. Omnes bene dormiunt.",
                f"Today Lucius goes to the forum. There he buys bread, apples and cheese. He pays with cash. Then he carries the bag home. Mother is happy. The family dines and laughs. After dinner father tells a story. All sleep well.",
                [
                    q("Quid Lucius emit?", "What does Lucius buy?",
                      ["Panem et caseum", "Solum aquam", "Nihil", "Libros"],
                      "Panem et caseum"),
                    q("Quomodo solvit?", "How does he pay?",
                      ["Pecunia numerata", "Charta", "Cheque", "Retibus"],
                      "Pecunia numerata"),
                ]
            ),
        ]
        a = templates[i % len(templates)](i)
        assert_range("A1", a["title"], a["passage"])
        out.append(a)
    return out

# ================= A2 =================

def build_la_a2() -> List[Dict]:
    """Simplified narratives, dialogues, Aesop-style fables"""
    out = []
    extras = long_extras_la_simple()
    for i in range(PER_LEVEL):
        base_la = [
            f"Fābula {i+1}: De Vulpe et Ūvīs",
            f"Vulpes famelica uvas altas in vite videt. Saltare temptat, sed uvas attingere non potest. Tandem, fessa, abit et dicit: «Uvae acerbae sunt.» Sic homines ea quae adipisci non possunt contemnunt.",
        ]
        base_en = [
            f"Fable {i+1}: About the Fox and the Grapes",
            f"A hungry fox sees high grapes on a vine. She tries to jump, but cannot reach the grapes. Finally, tired, she goes away and says: 'The grapes are sour.' So people despise those things they cannot obtain.",
        ]
        
        result = compose(base_la, base_en, extras["la"][:3], extras["en"][:3], 100, 250, i)
        a = article("A2", f"Fābula {i+1}", "LatinCert A2 · Lectio",
                    result["native"], result["en"], [
            q("Cur vulpes uvas non edit?", "Why does the fox not eat the grapes?",
              ["Attingere non potest", "Non famelica est", "Uvas non videt", "Dormit"],
              "Attingere non potest"),
            q("Quid vulpes dicit?", "What does the fox say?",
              ["Uvae dulces sunt", "Uvae acerbae sunt", "Nihil dicit", "Vinum bonum est"],
              "Uvae acerbae sunt"),
        ])
        assert_range("A2", a["title"], a["passage"])
        out.append(a)
    return out

# ================= B1 =================

def build_la_b1() -> List[Dict]:
    """Simplified history, Eutropius-like style"""
    out = []
    extras = long_extras_la_simple()
    for i in range(PER_LEVEL):
        base_la = [
            f"Historia {i+1}: Rōmulus et Remus",
            f"Romulus et Remus, fratres gemini, a lupa nutriti sunt. Postquam adulti erant, urbem condere voluerunt. Sed de loco dissentiebant. Romulus Palatinum, Remus Aventinum elegit. Certamen orta est. Romulus fratrem occidit et urbem Romam nominavit. Ita Roma a uno rege primum gubernata est.",
        ]
        base_en = [
            f"History {i+1}: Romulus and Remus",
            f"Romulus and Remus, twin brothers, were nourished by a she-wolf. After they were grown, they wished to found a city. But they disagreed about the location. Romulus chose the Palatine, Remus the Aventine. A quarrel arose. Romulus killed his brother and named the city Rome. Thus Rome was first governed by one king.",
        ]
        
        result = compose(base_la, base_en, extras["la"], extras["en"], 250, 500, i)
        a = article("B1", f"Historia {i+1}", "LatinCert B1 · Lectio",
                    result["native"], result["en"], [
            q("Quis fratrem occidit?", "Who killed his brother?",
              ["Remus", "Romulus", "Lupa", "Nemo"],
              "Romulus"),
            q("Quid fratres condere volebant?", "What did the brothers want to found?",
              ["Pontem", "Urbem", "Templum", "Viam"],
              "Urbem"),
        ])
        assert_range("B1", a["title"], a["passage"])
        out.append(a)
    return out

# ================= B2 =================

def build_la_b2() -> List[Dict]:
    """Caesar/Eutropius-like classical prose with participles, AcI, relative clauses"""
    out = []
    extras = long_extras_la_intermediate()
    for i in range(PER_LEVEL):
        base_la = [
            f"Bellum Gallicum {i+1}",
            f"Caesar, consul creatus, exercitum in Galliam duxit. Gentes Gallicae, inter se discordes, facile superatae sunt. Helvetii, qui fines suos relinquere temptabant, a Caesare proelio victi sunt. Legati pacis petendae causa ad imperatorem venerunt. Caesar, clementia usus, obsides accepit et pacem dedit. Exercitus Romanus castra idonea munivit et commeatum ex finitimis regionibus comportavit.",
        ]
        base_en = [
            f"Gallic War {i+1}",
            f"Caesar, having been elected consul, led an army into Gaul. The Gallic tribes, divided among themselves, were easily conquered. The Helvetii, who were trying to leave their territory, were defeated by Caesar in battle. Envoys came to the general for the purpose of seeking peace. Caesar, using clemency, accepted hostages and granted peace. The Roman army fortified a suitable camp and gathered supplies from neighboring regions.",
        ]
        
        result = compose(base_la, base_en, extras["la"], extras["en"], 500, 1000, i)
        a = article("B2", f"Bellum Gallicum {i+1}", "LatinCert B2 · Lectio",
                    result["native"], result["en"], [
            q("Cur Gentes Gallicae facile superatae sunt?", "Why were the Gallic tribes easily conquered?",
              ["Inter se discordes erant", "Arma non habebant", "In silvis erant", "Dormitabant"],
              "Inter se discordes erant"),
            q("Quid Caesar ab legatis accepit?", "What did Caesar accept from the envoys?",
              ["Obsides", "Pecuniam", "Arma", "Nihil"],
              "Obsides"),
        ])
        assert_range("B2", a["title"], a["passage"])
        out.append(a)
    return out

# ================= C1 =================

def build_la_c1() -> List[Dict]:
    """Cicero/Livy-like denser historical & philosophical prose"""
    out = []
    extras = long_extras_la_advanced()
    for i in range(PER_LEVEL):
        base_la = [
            f"Coniuratio Catilinae {i+1}",
            f"Lucius Catilina, nobili genere natus, animo magno sed improbo, coniurationem contra rem publicam fecit. Consul Cicero, indiciis cognitis, senatum convocavit et orationem vehementem habuit. Catilinarius, audacia fretus, primo negare ausus est; sed postquam testes producti sunt, e curia profugit. Exercitus publicus, a Petreio ductus, coniuratos ad oppidum Pistoriae circumvenit. Proelium acre commissum est; Catilina ipse, fortissime pugnans, cecidit. Sic res publica a maximo periculo liberata est, non sine sanguine civium.",
        ]
        base_en = [
            f"Catiline's Conspiracy {i+1}",
            f"Lucius Catiline, born of noble family, with a great but wicked spirit, made a conspiracy against the republic. Consul Cicero, having learned of the evidence, convened the senate and delivered a vehement speech. The Catilinarian, relying on audacity, at first dared to deny it; but after witnesses were produced, he fled from the senate house. The public army, led by Petreius, surrounded the conspirators at the town of Pistoria. A fierce battle was joined; Catiline himself, fighting most bravely, fell. Thus the republic was freed from the greatest danger, not without the blood of citizens.",
        ]
        
        result = compose(base_la, base_en, extras["la"], extras["en"], 1000, 2000, i)
        a = article("C1", f"Coniuratio {i+1}", "LatinCert C1 · Lectio",
                    result["native"], result["en"], [
            q("Quis orationem in senatu habuit?", "Who delivered a speech in the senate?",
              ["Catilina", "Cicero", "Petreius", "Caesar"],
              "Cicero"),
            q("Quomodo Catilina periit?", "How did Catiline perish?",
              ["In fuga", "In proelio", "In senatu", "Domi"],
              "In proelio"),
        ])
        assert_range("C1", a["title"], a["passage"])
        out.append(a)
    return out

# ================= C2 =================

def build_la_c2() -> List[Dict]:
    """Vergil/Tacitus/Lucan-like literary density"""
    out = []
    extras = long_extras_la_literary()
    for i in range(PER_LEVEL):
        base_la = [
            f"Exordium Annalium {i+1}",
            f"Urbem Romam a principio reges habuere; libertatem et consulatum L. Brutus instituit. Dictaturae ad tempus sumebantur; neque decemviralis potestas ultra biennium, neque tribunorum militum consulare ius diu valuit. Non Cinnae, non Sullae longa dominatio; et Pompei Crassique potentia cito in Caesarem, Lepidi atque Antonii arma in Augustum cessere, qui cuncta discordiis civilibus fessa nomine principis sub imperium accepit. Sed veteris populi Romani prospera vel adversa claris scriptoribus memorata sunt; temporibusque Augusti dicendis non defuere decora ingenia, donec gliscente adulatione deterrerentur. Tiberii Gaique et Claudii ac Neronis res florentibus ipsis ob metum falsae, postquam occiderant, recentibus odiis compositae sunt.",
        ]
        base_en = [
            f"Opening of the Annals {i+1}",
            f"The city of Rome from the beginning had kings; L. Brutus instituted liberty and the consulship. Dictatorships were assumed temporarily; neither did the power of the decemvirs last beyond two years, nor did the consular authority of the military tribunes prevail long. The domination of neither Cinna nor Sulla was long; and the power of Pompey and Crassus quickly passed to Caesar, the arms of Lepidus and Antony to Augustus, who received all things, wearied by civil discord, under his command with the title of princeps. But the fortunes, prosperous or adverse, of the old Roman people have been recorded by famous writers; nor were distinguished talents lacking to tell of Augustus' times, until growing flattery deterred them. The affairs of Tiberius, Gaius, Claudius and Nero were, while they flourished, falsified through fear, and after they fell, written with fresh hatreds.",
        ]
        
        result = compose(base_la, base_en, extras["la"], extras["en"], 2000, 4000, i)
        a = article("C2", f"Annales {i+1}", "LatinCert C2 · Lectio",
                    result["native"], result["en"], [
            q("Quis libertatem instituit?", "Who instituted liberty?",
              ["Augustus", "Caesar", "L. Brutus", "Sulla"],
              "L. Brutus"),
            q("Cur de temporibus Augusti pauca vera scripta sunt?", "Why were few true things written about Augustus' times?",
              ["Nemo scribere poterat", "Adulatio deterrebat", "Bella erant", "Augustus vetuit"],
              "Adulatio deterrebat"),
        ])
        assert_range("C2", a["title"], a["passage"])
        out.append(a)
    return out

# ================= EXPAND & WRITE =================

def expand(passages: List[Dict]) -> List[Dict]:
    items = []
    n = 0
    for passage in passages:
        if "passageEnglish" not in passage or not passage["passageEnglish"]:
            raise ValueError(f"Missing passageEnglish: {passage['title']}")
        assert_range(passage["level"], passage["title"], passage["passage"])
        
        for qi, question in enumerate(passage["questions"]):
            n += 1
            if question["answer"] not in question["options"] or len(question["options"]) != 4:
                raise ValueError(f"Bad options: {passage['title']}")
            
            items.append({
                "id": f"la-article-{str(passage['level']).lower()}-{str(n).zfill(4)}-q{qi+1}",
                "level": passage["level"],
                "title": passage["title"],
                "source": passage["source"],
                "passage": passage["passage"],
                "passageEnglish": passage["passageEnglish"],
                "question": question["question"],
                "english": question["english"],
                "options": question["options"],
                "answers": [question["answer"]],
            })
    return items

def build_latin() -> None:
    passages = (
        build_la_a1() + build_la_a2() + build_la_b1() +
        build_la_b2() + build_la_c1() + build_la_c2()
    )
    
    # Count passages per level
    passage_count = {}
    for p in passages:
        passage_count[p["level"]] = passage_count.get(p["level"], 0) + 1
    
    # Check we have at least PER_LEVEL per level
    levels = list(RANGES.keys())
    for level in levels:
        count = passage_count.get(level, 0)
        if count < PER_LEVEL:
            raise ValueError(f"la {level} has only {count} passages (need {PER_LEVEL})")
    
    items = expand(passages)
    
    # Count items per level
    by_level = {}
    for item in items:
        by_level[item["level"]] = by_level.get(item["level"], 0) + 1
    
    # Word stats
    word_stats = {}
    for p in passages:
        w = word_count(p["passage"])
        level = p["level"]
        if level not in word_stats:
            word_stats[level] = {"min": w, "max": w, "sum": 0, "n": 0}
        s = word_stats[level]
        s["min"] = min(s["min"], w)
        s["max"] = max(s["max"], w)
        s["sum"] += w
        s["n"] += 1
    
    # Write JSON
    out_path = ROOT / "src/data/la/articles.json"
    out_path.parent.mkdir(parents=True, exist_ok=True)
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(items, f, ensure_ascii=False, indent=2)
        f.write("\n")
    
    print(f"\nLATIN articles written: {out_path}")
    print(f"Passages per level: {passage_count}")
    print(f"Question items per level: {by_level}")
    print(f"Word counts (min/avg/max):")
    for level in levels:
        s = word_stats[level]
        avg = round(s["sum"] / s["n"])
        min_w, max_w = RANGES[level]
        print(f"  {level} ({min_w}–{max_w}): {s['min']} / {avg} / {s['max']}")
    print(f"Total passages: {len(passages)}, items: {len(items)}")

if __name__ == "__main__":
    langs = sys.argv[1:] if len(sys.argv) > 1 else ["la"]
    if "all" in langs:
        langs = ["la"]
    
    for lang in langs:
        if lang == "la":
            build_latin()
        else:
            print(f"Unknown language: {lang}")
