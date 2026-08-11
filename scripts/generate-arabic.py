#!/usr/bin/env python3
"""
Generates AL-ARABIYYA-TEST exam-style reading articles for Modern Standard Arabic (MSA)
with ≥50 passages per level A1–C2, 2 MCQs each = 100 items/level, 600 total.
"""
import json
import sys
from pathlib import Path
from typing import List, Dict, Any

ROOT = Path(__file__).parent.parent
PER_LEVEL = 50

# Word count ranges (space-separated Arabic tokens)
RANGES = {
    "A1": (100, 180),
    "A2": (300, 450),
    "B1": (700, 1000),
    "B2": (1200, 1600),
    "C1": (2000, 2600),
    "C2": (4000, 5000),
}

# Arabic given names
NAMES_AR = [
    "سارة", "أحمد", "فاطمة", "محمد", "ليلى", "عمر", "زينب", "خالد",
    "نور", "حسن", "مريم", "علي", "هدى", "يوسف", "أمينة", "طارق",
    "سلمى", "كريم", "رنا", "سعيد", "ياسمين", "عبدالله", "نادية", "وليد",
    "دينا", "ماجد", "لمى", "عادل", "سمر", "إبراهيم"
]

# Arabic city names
CITIES_AR = [
    "القاهرة", "بيروت", "الدار البيضاء", "تونس", "عمّان", "دبي", "الرياض",
    "بغداد", "دمشق", "الكويت", "الدوحة", "أبو ظبي", "الخرطوم", "الرباط",
    "طرابلس", "الجزائر", "مسقط", "المنامة"
]

def pick(arr: List[str], i: int) -> str:
    return arr[i % len(arr)]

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

def compose(base_ar: List[str], base_en: List[str], extras_ar: List[str],
            extras_en: List[str], min_w: int, max_w: int, seed: int) -> Dict[str, str]:
    ar_parts = base_ar[:]
    en_parts = base_en[:]
    target = min(max_w, round(min_w + (max_w - min_w) * 0.45))
    
    i = 0
    while word_count("\n\n".join(ar_parts)) < target and i < len(extras_ar) * 12:
        ar_parts.append(extras_ar[(seed + i) % len(extras_ar)])
        en_parts.append(extras_en[(seed + i) % len(extras_en)])
        i += 1
    
    while word_count("\n\n".join(ar_parts)) < min_w and i < len(extras_ar) * 16:
        ar_parts.append(extras_ar[(seed + i) % len(extras_ar)])
        en_parts.append(extras_en[(seed + i) % len(extras_en)])
        i += 1
    
    ar_text = "\n\n".join(ar_parts)
    en_text = "\n\n".join(en_parts)
    
    while word_count(ar_text) > max_w and len(ar_parts) > len(base_ar):
        ar_parts.pop()
        en_parts.pop()
        ar_text = "\n\n".join(ar_parts)
        en_text = "\n\n".join(en_parts)
    
    return {"native": ar_text, "en": en_text}

def long_extras_ar(city: str, name: str, theme_ar: str, theme_en: str, seed: int) -> Dict:
    ar = [
        f"في {city}، يلاحظ الخبراء منذ سنوات تطورات مماثلة. تقول العديد من الأسر إن الحياة اليومية والتنظيم يقتربان عندما تكون الخدمات العامة أفضل ربطاً. في الوقت نفسه، تنمو الحاجة إلى مسؤوليات واضحة.",
        f"يؤكد {name} في مقابلة أن الحلول الجيدة نادراً ما تأتي من إجراء واحد. هناك حاجة إلى الصبر والبيانات واستعداد لتقييم الخطوات المرحلية بصدق. الإعلانات الرمزية نادراً ما تخلق الثقة.",
        f"جانب آخر هو التمويل. يجب على البلديات تحديد الأولويات وشرح سبب الأولوية لمشاريع معينة. الميزانيات الشفافة تسهل النقاش العام وتقلل الشائعات.",
        f"غالباً ما تستهدف الانتقادات نقص المشاركة. الإعلام المبكر وأخذ الآراء على محمل الجد يمكن أن يخفف الصراعات. القرار خلف أبواب مغلقة يخاطر بالاحتجاجات والتأخير.",
        f"تظهر المدن المماثلة أن التنفيذ التدريجي واقعي. توفر المشاريع التجريبية منحنى تعلم قبل الاستثمارات الكبيرة. الفشل جزء من التقييم ويجب ألا يكون محظوراً.",
        f"التغطية حول {theme_ar} تتأرجح بين التفاؤل والتنبيه. القراءة الرصينة تميز عناوين اللحظة عن الاتجاهات طويلة الأجل. يطالب العديد من الخبراء بهذا التمييز بالضبط.",
        f"بالنسبة للمواطنين، ما يهم بشكل رئيسي هو الأثر الملموس في الحياة اليومية: رحلات أقصر، قواعد مفهومة، أوقات موثوقة. المؤشرات المجردة وحدها نادراً ما تقنع.",
        f"الأمثلة الدولية يتم الاستشهاد بها كثيراً لكن لا يمكن نسخها كما هي. القانون والثقافة والميزانيات تختلف. ومع ذلك يمكن اعتماد مبادئ مثل التقييم والمشاركة.",
        f"في المجال السياسي، تتنافس الإلحاحية والعناية. الدورات الانتخابية تفضل الوعود السريعة، بينما الأنظمة المعقدة تحتاج إلى آفاق أطول. التوتر يبقى بنيوياً.",
        f"في النهاية، جودة التنفيذ هي الحاسمة. المفاهيم الجيدة تفشل بسبب سوء التنسيق؛ الأفكار المتوسطة يمكن أن تصبح فعالة مع متابعة مستمرة. يسمي {name} هذا «الاختبار اليومي» للسياسة.",
    ]
    en = [
        f"In {city}, specialists have observed similar developments for years. Many households say everyday life and planning grow closer once public services are better connected. At the same time, the need for clear responsibilities is growing.",
        f"{name} stresses in an interview that good solutions rarely come from a single measure. Patience, data and a willingness to evaluate interim steps honestly are needed. Symbolic announcements rarely create trust.",
        f"Another aspect is funding. Municipalities must set priorities and explain why certain projects come first. Transparent budgets ease public debate and reduce rumors.",
        f"Criticism often targets a lack of participation. Informing early and taking feedback seriously can soften conflicts. Deciding behind closed doors risks protest and delays.",
        f"Comparable cities show that gradual implementation is realistic. Pilot projects provide a learning curve before heavy investments. Failure belongs in the evaluation and should not be taboo.",
        f"Coverage of {theme_en} swings between optimism and alarmism. A sober reading distinguishes short-term headlines from long-term trends. Many experts demand exactly this distinction.",
        f"For residents, what mainly counts is tangible everyday impact: shorter trips, understandable rules and reliable hours. Abstract indicators alone rarely convince.",
        f"International examples are often cited but cannot be copied as-is. Law, culture and budgets differ. Still, principles such as evaluation and participation can be adopted.",
        f"In the political sphere, urgency and care compete. Election cycles favor quick promises, while complex systems need longer horizons. The tension remains structural.",
        f"In the end, implementation quality decides. Good concepts fail through poor coordination; average ideas can become effective with constant follow-up. {name} calls this politics' \"everyday test.\"",
    ]
    rot = seed % len(ar)
    return {"ar": ar[rot:] + ar[:rot], "en": en[rot:] + en[:rot]}

# ================= A1 =================

def build_ar_a1() -> List[Dict]:
    out = []
    for i in range(PER_LEVEL):
        name = pick(NAMES_AR, i)
        city = pick(CITIES_AR, i + 3)
        day = ["الاثنين", "الثلاثاء", "الأربعاء"][i % 3]
        hour = 8 + (i % 3)
        room = 10 + (i % 5)
        
        templates = [
            lambda i=i, name=name, city=city, day=day, hour=hour, room=room: article(
                "A1", f"إعلان {i+1}", "AL-ARABIYYA-TEST A1 · القراءة",
                f"إعلان – مكتبة {city}\n\nيوم {day} يبقى المبنى مغلقاً للتنظيف وأعمال سلامة صغيرة. يعاد الفتح في اليوم التالي من الساعة {hour}:00. من فضلك، لا تترك الدراجات في المدخل واتبع التعليمات بجانب المصعد. العمال سيعملون على نظافة الطوابق وإصلاح الأضواء في السلالم وفحص أبواب الطوارئ.\n\nلأي أسئلة، توجه إلى الاستقبال، المكتب {room}، أو اتصل بالسنترال على الرقم الموجود في الأسفل. خريطة بسيطة تشير إلى مخارج الطوارئ والحمامات ومواقف السيارات. سيجد مستخدمو المكتبة أيضاً ملخصاً مفصلاً على موقع المدينة الإلكتروني مع كل المعلومات الضرورية عن الأوقات والخدمات.\n\nشكراً لتفهمك وتعاونك معنا. إدارة المكتبة.\n\nيرجى الاحتفاظ بهذه المعلومات للرجوع إليها عند الحاجة. قد تتغير الأوقات دون إشعار مسبق لأسباب طارئة أو صيانة إضافية. هناك خريطة مفصلة للمبنى عند المدخل الرئيسي والمداخل الجانبية. في حالة الطوارئ، اتصل بالرقم المذكور أعلاه أو اذهب إلى أقرب موظف.",
                f"Notice – {city} Library\n\nOn {day}, the building stays closed for cleaning and minor safety work. It reopens the next day from {hour}:00. Please do not leave bikes in the entrance and follow the instructions by the lift. Workers will clean floors, repair stairway lights, and check emergency doors.\n\nFor questions, go to reception, office {room}, or call the switchboard at the number below. A simple map shows emergency exits, restrooms and parking. Users of the library will also find a detailed summary on the city website with all necessary information about hours and services.\n\nThank you for your understanding and cooperation. Library management.\n\nPlease keep this information for future reference. Hours may change without notice for emergencies or additional maintenance. A detailed building map is at the main entrance and side entrances. In an emergency, dial the number above or go to the nearest staff member.",
                [
                    q("لماذا المبنى مغلق؟", "Why is the building closed?",
                      ["للتنظيف والأعمال", "لحفلة", "للأبد", "بدون سبب"],
                      "للتنظيف والأعمال"),
                    q("أين تسأل؟", "Where to ask?",
                      [f"في الاستقبال، المكتب {room}", "فقط في الخارج", "فقط في الشرطة", "في مكان لا"],
                      f"في الاستقبال، المكتب {room}"),
                ]
            ),
            lambda i=i, name=name, city=city: article(
                "A1", f"رسالة نصية {i+1}", "AL-ARABIYYA-TEST A1 · القراءة",
                f"رسالة نصية من {name}:\nمرحباً! أنا متأخر حوالي ١٠ دقائق بسبب المترو المزدحم. نلتقي كما اتفقنا عند مكتبة {city} الرئيسية في الشارع الكبير. هل يمكنك إحضار خبز طازج وزجاجة ماء كبيرة من السوبرماركت القريب؟ نحتاج أيضاً قلماً أزرق أو أسود لملء النموذج المطلوب.\n\nإذا وصلت قبلي، انتظرني من فضلك بالقرب من المدخل الرئيسي أمام الباب الزجاجي. سأكتب لك رسالة بمجرد أن أخرج من محطة المترو. أراك قريباً وشكراً لك على تفهمك!\n\nأوصي بالوصول قبل بضع دقائق للتأكد. أحضر معك أيضاً وثيقة هويتك الشخصية. ساعات عمل المكتبة من ٩:٠٠ صباحاً إلى ١٩:٠٠ مساءً كل يوم. هناك مقهى لطيف بجانب المكتبة مباشرة إذا أردت الانتظار هناك. يمكنك أيضاً شراء حليب أو عصير برتقال من هناك. حافلة رقم ١٠ تتوقف بالقرب من المبنى كل ربع ساعة. المبنى الحديث به مصعد كهربائي مريح. المكتبة في الطابق الثاني بجانب الإدارة. اتصل بي على رقمي إذا كان هناك شيء مهم.",
                f"SMS from {name}:\nHi! I am about 10 minutes late because of the crowded metro. We meet as agreed at the main {city} library on the main street. Can you bring fresh bread and a large bottle of water from the nearby supermarket? We also need a blue or black pen to fill in the required form.\n\nIf you arrive before me, please wait near the main entrance in front of the glass door. I will write you a message as soon as I leave the metro station. See you soon and thanks for your understanding!\n\nI recommend arriving a few minutes early to make sure. Also bring your personal ID. The library hours are 9:00 AM to 7:00 PM every day. There is a nice café right next to the library if you want to wait there. You can also buy milk or orange juice from there. Bus number 10 stops near the building every fifteen minutes. The modern building has a comfortable electric elevator. The library is on the second floor next to administration. Call me on my number if there is something important.",
                [
                    q(f"لماذا {name} متأخر؟", f"Why is {name} late?",
                      ["بسبب المترو", "بسبب طائرة", "بدون سبب", "بسبب حفلة موسيقية"],
                      "بسبب المترو"),
                    q("ماذا يجب أن تحضر؟", "What should one bring?",
                      ["خبز وماء", "سيارة فقط", "لا شيء", "تذكرة طائرة"],
                      "خبز وماء"),
                ]
            ),
        ]
        a = templates[i % len(templates)](i, name, city)
        assert_range("A1", a["title"], a["passage"])
        out.append(a)
    return out

# ================= A2 =================

def build_ar_a2() -> List[Dict]:
    out = []
    for i in range(PER_LEVEL):
        name = pick(NAMES_AR, i + 2)
        city = pick(CITIES_AR, i + 5)
        extras = long_extras_ar(city, name, "الحياة اليومية", "everyday life", i)
        
        base_ar = [
            f"الموضوع: تغيير الاجتماع",
            f"مرحباً،\n\nيجب أن أنقل اجتماعنا يوم الاثنين. لدي زيارة طبية مهمة في الصباح. هل يمكننا الالتقاء يوم الثلاثاء الساعة ٩:٣٠ في مكتبة {city}؟ سأحضر الوثائق وأشرح كل شيء هناك.",
            f"إذا كان الوقت الجديد لا يناسب، اقترح فترتين زمنيتين. سأرد اليوم. شكراً.\n\nتحياتي،\n{name}",
        ]
        base_en = [
            f"Subject: Rescheduling",
            f"Hello,\n\nI have to move our Monday meeting. I have an important medical visit in the morning. Can we meet on Tuesday at 9:30 at the library in {city}? I will bring the documents and explain everything there.",
            f"If the new time does not work, please suggest two slots. I will reply today. Thanks.\n\nBest regards,\n{name}",
        ]
        
        result = compose(base_ar, base_en, extras["ar"][:6], extras["en"][:6], 300, 450, i)
        a = article("A2", f"بريد إلكتروني {i+1}", "AL-ARABIYYA-TEST A2 · القراءة",
                    result["native"], result["en"], [
            q("ماذا يريد الكاتب؟", "What does the writer want?",
              ["تغيير الاجتماع", "عدم الكتابة مرة أخرى", "الذهاب في إجازة فقط", "إخفاء المكان"],
              "تغيير الاجتماع"),
            q("ماذا سيحضر؟", "What will they bring?",
              ["الوثائق", "لا شيء", "قهوة فقط", "سيارة"],
              "الوثائق"),
        ])
        assert_range("A2", a["title"], a["passage"])
        out.append(a)
    return out

# ================= B1 =================

def build_ar_b1() -> List[Dict]:
    out = []
    topics = [
        ("العمل عن بعد", "remote work"),
        ("النقل العام", "public transport"),
        ("مكتبات الأحياء", "neighborhood libraries"),
    ]
    for i in range(PER_LEVEL):
        topic_ar, topic_en = topics[i % len(topics)]
        name = pick(NAMES_AR, i + 4)
        city = pick(CITIES_AR, i + 2)
        extras = long_extras_ar(city, name, topic_ar, topic_en, i)
        
        base_ar = [
            f"مدونة: لماذا يثير {topic_ar} اهتمام {city}",
            f"منذ شهور يعلق القراء على ملاحظاتي حول {topic_ar}. يشيد الكثيرون بتقليل التنقلات؛ يزعج البعض الآخر التواصل العفوي الأقل. الأسبوع الماضي جمعت عشر شهادات في المكتبة.",
            f"يعمل {name} ثلاثة أيام من المنزل ويومين في المكتب. «أوفر الوقت وأركز بشكل أفضل»، يقول. في الوقت نفسه، يشعر بالحنين لاستراحة القهوة. هذا الخليط من الربح والخسارة يعود دائماً.",
            f"تدرس المدينة ما إذا كانت الأماكن العامة — المكتبات والمقاهي وطاولات العمل — يمكن أن تخدم العمل الهجين بشكل أفضل. النجاح يعتمد على الواي فاي والأوقات والقواعد الواضحة.",
        ]
        base_en = [
            f"Blog: why {topic_en} fascinates {city}",
            f"For months readers have commented on my notes about {topic_en}. Many praise fewer commutes; others are annoyed by less spontaneous contact. Last week I collected ten testimonies at the library.",
            f"{name} works three days from home and two in the office. 'I save time and focus better,' they say. At the same time they miss the coffee break. This mix of gain and loss keeps returning.",
            f"The city is checking whether public places—libraries, cafés, work tables—can better serve hybrid work. Success depends on Wi-Fi, hours and clear rules.",
        ]
        
        result = compose(base_ar, base_en, extras["ar"], extras["en"], 700, 1000, i)
        a = article("B1", f"مدونة {i+1}", "AL-ARABIYYA-TEST B1 · القراءة",
                    result["native"], result["en"], [
            q("ماذا يشيد الكثير من القراء؟", "What do many readers praise?",
              ["تقليل التنقلات", "ارتفاع الضرائب", "رحلات أطول", "لا واي فاي"],
              "تقليل التنقلات"),
            q("ما استنتاج النص؟", "What is the text's conclusion?",
              [f"{topic_ar} ليس حلاً معجزة", "حظر كل شيء", "العيش فقط على الإنترنت", "إغلاق المكتبة"],
              f"{topic_ar} ليس حلاً معجزة"),
        ])
        assert_range("B1", a["title"], a["passage"])
        out.append(a)
    return out

# ================= B2 =================

def build_ar_b2() -> List[Dict]:
    out = []
    themes = [
        ("السياحة المستدامة", "sustainable tourism", "شهادات أكثر شفافية", "more transparent certifications"),
        ("التعليم الرقمي", "digital education", "برامج دعم مستهدفة", "targeted support programs"),
    ]
    for i in range(PER_LEVEL):
        theme_ar, theme_en, ask_ar, ask_en = themes[i % len(themes)]
        name = pick(NAMES_AR, i + 6)
        city = pick(CITIES_AR, i)
        extras = long_extras_ar(city, name, theme_ar, theme_en, i)
        
        base_ar = [
            f"{theme_ar}: ما يجب على {city} أن تقرره",
            f"في {city}، انتقلت {theme_ar} من قضية ثانوية إلى نقاش دائم. الفنادق والمدارس والشركات والجمعيات تجادل بالأرقام — وبالقصص. نزهة بالقرب من المكتبة تظهر مدى قرب المثالية والحياة اليومية.",
            f"يستشهد المؤيدون بتقدم قابل للقياس. {name}، الذي ينسق مشروعاً صغيراً، يتحدث عن «سنوات التعلم» بدلاً من الحلول الجاهزة.",
            f"يحذر المشككون من الغسل الأخضر. بدون رقابة، الملصقات والشعارات تدمر الثقة. لذلك تطالب عدة مجموعات في المجلس {ask_ar}.",
        ]
        base_en = [
            f"{theme_en.capitalize()}: what {city} must decide",
            f"In {city}, {theme_en} moved from a side issue to a permanent debate. Hotels, schools, businesses and associations argue with figures—and with stories. A walk near the library shows how close ideals and everyday life are.",
            f"Supporters cite measurable progress. {name}, who coordinates a small project, speaks of 'learning years' rather than finished solutions.",
            f"Skeptics warn about greenwashing. Without oversight, labels and slogans destroy trust. Several groups on the council therefore demand {ask_en}.",
        ]
        
        result = compose(base_ar, base_en, extras["ar"], extras["en"], 1200, 1600, i)
        a = article("B2", f"مقال {i+1}", "AL-ARABIYYA-TEST B2 · القراءة",
                    result["native"], result["en"], [
            q("ماذا تطالب المجموعات في المجلس؟", "What do council groups demand?",
              [ask_ar, "معلومات أقل", "حظر فوري لكل مشروع", "لا معايير"],
              ask_ar),
            q("بماذا يحذر المشككون؟", "What do skeptics warn about?",
              ["الغسل الأخضر", "موازنات كثيرة جداً", "أرقام واضحة جداً", "شفافية كثيرة جداً"],
              "الغسل الأخضر"),
        ])
        assert_range("B2", a["title"], a["passage"])
        out.append(a)
    return out

# ================= C1 =================

def build_ar_c1() -> List[Dict]:
    out = []
    themes = [
        ("التنقل الحضري", "urban mobility"),
        ("التواصل العلمي", "science communication"),
    ]
    for i in range(PER_LEVEL):
        theme_ar, theme_en = themes[i % len(themes)]
        name = pick(NAMES_AR, i + 10)
        city = pick(CITIES_AR, i + 8)
        extras = long_extras_ar(city, name, theme_ar, theme_en, i)
        
        base_ar = [
            f"تقرير مطول: {theme_ar} خلف الكواليس في {city}",
            f"السابعة صباحاً في المكتبة: تغيير النوبات، أرقام على الشاشات، تعليمات موجزة. من يعرف {theme_ar} فقط من خطب الأحد يلتقي هنا مادية الجداول وعقود الصيانة.",
            f"{name} ينسق منذ اثني عشر عاماً. يصف التقدم دون مبالغة والاختناقات دون تهويل. «نحتاج إلى أهداف مرحلية موثوقة»، يقول.",
            f"مع ناشط آخر من المجتمع المدني، يظهر نبرة أخرى: عدم ثقة في المؤشرات التي تخفي التكاليف الاجتماعية. يضع التقرير كلا المنظورين جنباً إلى جنب.",
        ]
        base_en = [
            f"In-depth report: {theme_en} behind the scenes in {city}",
            f"Seven in the morning at the library: shift change, numbers on screens, brief instructions. Anyone who knows {theme_en} only from Sunday speeches meets here the materiality of schedules and maintenance contracts.",
            f"{name} has coordinated for twelve years. They describe progress without pathos and bottlenecks without dramatization. 'We need reliable interim goals,' they say.",
            f"With another civil society activist, another tone appears: distrust of indicators that hide social costs. The report places both perspectives side by side.",
        ]
        
        result = compose(base_ar, base_en, extras["ar"] * 3, extras["en"] * 3, 2000, 2600, i)
        a = article("C1", f"تقرير {i+1}", "AL-ARABIYYA-TEST C1 · القراءة",
                    result["native"], result["en"], [
            q("ما الذي يحتاجه الفريق وفقاً للتنسيق؟", "According to coordination, what does the team need?",
              ["أهداف مرحلية موثوقة", "خطب أحد فقط", "لا أولويات", "قابلية قراءة أقل"],
              "أهداف مرحلية موثوقة"),
            q("بماذا لا يثق المجتمع المدني؟", "What does civil society distrust?",
              ["المؤشرات التي تخفي التكاليف الاجتماعية", "الاجتماعات العامة", "الأهداف المرحلية", "الجداول"],
              "المؤشرات التي تخفي التكاليف الاجتماعية"),
        ])
        assert_range("C1", a["title"], a["passage"])
        out.append(a)
    return out

# ================= C2 =================

def build_ar_c2() -> List[Dict]:
    out = []
    themes = [
        ("ثقافة الشك", "the culture of doubt", "إضعاف القدرة على القرار", "undermine the ability to decide"),
        ("أتمتة العمل الفكري", "automation of knowledge work", "استقطاب سوق العمل", "polarize the labor market"),
    ]
    for i in range(PER_LEVEL):
        theme_ar, theme_en, risk_ar, risk_en = themes[i % len(themes)]
        name = pick(NAMES_AR, i + 12)
        city = pick(CITIES_AR, i + 4)
        extras = long_extras_ar(city, name, theme_ar, theme_en, i)
        
        base_ar = [
            f"مقال فلسفي وثقافي: {theme_ar}",
            f"ماذا يعني لثقافة أن تزرع الشك دون أن تذوب فيه؟ يأخذ المقال {theme_ar} كموضوع ويختبر النقطة التي يتحول فيها الشك المنتج إلى شلل.",
            f"في {city} يلتقي مساء مسرحي، وندوة، ومظاهرة — ثلاث ساحات عامة بقواعد مختلفة. يقرأها {name} كملاعب تدريب للحكم.",
            f"الخطر مسمى: النسبية المفرطة يمكن أن {risk_ar}. الحركة المضادة يجب ألا تعود إلى العقيدة. ومن هنا المطالبة بأخذ الدليل على محمل الجد دون المطالبة بحقائق نهائية.",
        ]
        base_en = [
            f"Philosophical and cultural essay: {theme_en}",
            f"What does it mean for a culture to cultivate doubt without dissolving into it? The essay takes {theme_en} as motif and tests where productive skepticism tips into paralysis.",
            f"In {city}, a theater evening, a seminar and a demonstration meet—three publics with different rules. {name} reads them as training grounds for judgment.",
            f"The danger is named: excessive relativism can {risk_en}. The counter-move must not fall back into dogma. Hence the demand to take evidence seriously without claiming final truths.",
        ]
        
        result = compose(base_ar, base_en, extras["ar"] * 5, extras["en"] * 5, 4000, 5000, i)
        a = article("C2", f"مقال {i+1}", "AL-ARABIYYA-TEST C2 · القراءة",
                    result["native"], result["en"], [
            q("ماذا يمكن أن تفعل النسبية المفرطة؟", "What can excessive relativism do?",
              [risk_ar, "فرض المزيد من العقائدية", "حل جميع الصراعات", "قمع التعقيد"],
              risk_ar),
            q("أي موقف يبقى؟", "Which attitude remains?",
              ["أخذ الدليل على محمل الجد دون حقائق نهائية", "عدم القدرة على التصرف كمثل أعلى", "العقائدية كحل", "إنكار التعقيد"],
              "أخذ الدليل على محمل الجد دون حقائق نهائية"),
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
                "id": f"ar-article-{str(passage['level']).lower()}-{str(n).zfill(4)}-q{qi+1}",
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

def build_arabic() -> None:
    passages = (
        build_ar_a1() + build_ar_a2() + build_ar_b1() +
        build_ar_b2() + build_ar_c1() + build_ar_c2()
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
            raise ValueError(f"ar {level} has only {count} passages (need {PER_LEVEL})")
    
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
    out_path = ROOT / "src/data/ar/articles.json"
    out_path.parent.mkdir(parents=True, exist_ok=True)
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(items, f, ensure_ascii=False, indent=2)
        f.write("\n")
    
    print(f"\nARABIC articles written: {out_path}")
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
    langs = sys.argv[1:] if len(sys.argv) > 1 else ["ar"]
    if "all" in langs:
        langs = ["ar"]
    
    for lang in langs:
        if lang == "ar":
            build_arabic()
        else:
            print(f"Unknown language: {lang}")
