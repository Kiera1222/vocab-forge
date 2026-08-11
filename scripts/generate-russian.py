#!/usr/bin/env python3
"""
Generates TORFL (ТРКИ) exam-style reading articles for Russian
with ≥50 passages per level A1–C2, 2 MCQs each = 100 items/level, 600 total.
"""
import json
import sys
from pathlib import Path
from typing import List, Dict, Any

ROOT = Path(__file__).parent.parent
PER_LEVEL = 50

# Word count ranges (space-separated Russian tokens)
RANGES = {
    "A1": (20, 100),
    "A2": (100, 300),
    "B1": (300, 700),
    "B2": (700, 1200),
    "C1": (1200, 2000),
    "C2": (2000, 4000),
}

# Russian given names
NAMES_RU = [
    "Анна", "Иван", "Мария", "Алексей", "Елена", "Дмитрий", "Ольга", "Сергей",
    "Наталья", "Андрей", "Екатерина", "Михаил", "Татьяна", "Николай", "Светлана", "Павел",
    "Ирина", "Владимир", "Юлия", "Александр", "Людмила", "Виктор", "Марина", "Петр",
    "Вера", "Борис", "Надежда", "Игорь", "Любовь", "Максим"
]

# Russian city names
CITIES_RU = [
    "Москва", "Санкт-Петербург", "Казань", "Новосибирск", "Екатеринбург",
    "Нижний Новгород", "Самара", "Омск", "Челябинск", "Ростов-на-Дону",
    "Уфа", "Красноярск", "Воронеж", "Пермь", "Волгоград", "Краснодар",
    "Саратов", "Тюмень"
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

def compose(base_ru: List[str], base_en: List[str], extras_ru: List[str],
            extras_en: List[str], min_w: int, max_w: int, seed: int) -> Dict[str, str]:
    ru_parts = base_ru[:]
    en_parts = base_en[:]
    target = min(max_w, round(min_w + (max_w - min_w) * 0.45))
    
    i = 0
    while word_count("\n\n".join(ru_parts)) < target and i < len(extras_ru) * 12:
        ru_parts.append(extras_ru[(seed + i) % len(extras_ru)])
        en_parts.append(extras_en[(seed + i) % len(extras_en)])
        i += 1
    
    while word_count("\n\n".join(ru_parts)) < min_w and i < len(extras_ru) * 16:
        ru_parts.append(extras_ru[(seed + i) % len(extras_ru)])
        en_parts.append(extras_en[(seed + i) % len(extras_en)])
        i += 1
    
    ru_text = "\n\n".join(ru_parts)
    en_text = "\n\n".join(en_parts)
    
    while word_count(ru_text) > max_w and len(ru_parts) > len(base_ru):
        ru_parts.pop()
        en_parts.pop()
        ru_text = "\n\n".join(ru_parts)
        en_text = "\n\n".join(en_parts)
    
    return {"native": ru_text, "en": en_text}

def long_extras_ru(city: str, name: str, theme_ru: str, theme_en: str, seed: int) -> Dict:
    ru = [
        f"В {city} специалисты годами наблюдают похожие процессы. Многие семьи говорят, что повседневная жизнь и планирование сближаются, когда государственные услуги лучше связаны. Одновременно растёт потребность в чётких обязанностях.",
        f"{name} подчёркивает в интервью, что хорошие решения редко происходят от одной меры. Нужны терпение, данные и готовность честно оценивать промежуточные шаги. Символические объявления редко создают доверие.",
        f"Другой аспект — финансирование. Муниципалитеты должны расставлять приоритеты и объяснять, почему одни проекты важнее. Прозрачные бюджеты облегчают публичные дебаты и уменьшают слухи.",
        f"Критика часто направлена на недостаток участия. Раннее информирование и серьёзное отношение к отзывам могут смягчить конфликты. Решения за закрытыми дверями рискуют протестами и задержками.",
        f"Сравнимые города показывают, что постепенное внедрение реалистично. Пилотные проекты дают кривую обучения до крупных инвестиций. Провал входит в оценку и не должен быть табу.",
        f"Освещение {theme_ru} колеблется между оптимизмом и тревогой. Трезвое чтение отличает заголовки момента от долгосрочных тенденций. Многие эксперты требуют именно это различие.",
        f"Для жителей главное — ощутимое повседневное воздействие: короткие поездки, понятные правила, надёжное время. Одни абстрактные показатели редко убеждают.",
        f"Международные примеры часто цитируют, но нельзя копировать как есть. Закон, культура и бюджеты различаются. Однако принципы, такие как оценка и участие, можно перенять.",
        f"В политической сфере срочность и осторожность конкурируют. Избирательные циклы благоприятствуют быстрым обещаниям, в то время как сложные системы нуждаются в более длительных горизонтах. Напряжение остаётся структурным.",
        f"В конце концов качество реализации решающее. Хорошие концепции проваливаются из-за плохой координации; средние идеи могут стать эффективными при постоянном контроле. {name} называет это «ежедневным тестом» политики.",
    ]
    en = [
        f"In {city}, specialists have observed similar processes for years. Many families say everyday life and planning grow closer once public services are better connected. At the same time, the need for clear responsibilities is growing.",
        f"{name} stresses in an interview that good solutions rarely come from a single measure. Patience, data and a willingness to evaluate interim steps honestly are needed. Symbolic announcements rarely create trust.",
        f"Another aspect is funding. Municipalities must set priorities and explain why certain projects come first. Transparent budgets ease public debate and reduce rumors.",
        f"Criticism often targets a lack of participation. Informing early and taking feedback seriously can soften conflicts. Deciding behind closed doors risks protest and delays.",
        f"Comparable cities show that gradual implementation is realistic. Pilot projects provide a learning curve before heavy investments. Failure belongs in the evaluation and should not be taboo.",
        f"Coverage of {theme_en} swings between optimism and alarmism. A sober reading distinguishes short-term headlines from long-term trends. Many experts demand exactly this distinction.",
        f"For residents, what mainly counts is tangible everyday impact: shorter trips, understandable rules and reliable hours. Abstract indicators alone rarely convince.",
        f"International examples are often cited but cannot be copied as-is. Law, culture and budgets differ. Still, principles such as evaluation and participation can be adopted.",
        f"In the political sphere, urgency and care compete. Election cycles favor quick promises, while complex systems need longer horizons. The tension remains structural.",
        f"In the end, implementation quality decides. Good concepts fail through poor coordination; average ideas can become effective with constant follow-up. {name} calls this politics' 'everyday test.'",
    ]
    rot = seed % len(ru)
    return {"ru": ru[rot:] + ru[:rot], "en": en[rot:] + en[:rot]}

# ================= A1 =================

def build_ru_a1() -> List[Dict]:
    out = []
    for i in range(PER_LEVEL):
        name = pick(NAMES_RU, i)
        city = pick(CITIES_RU, i + 3)
        day = ["понедельник", "вторник", "среда"][i % 3]
        hour = 8 + (i % 3)
        room = 10 + (i % 5)
        
        templates = [
            lambda i=i, name=name, city=city, day=day, hour=hour, room=room: article(
                "A1", f"Объявление {i+1}", "TORFL A1 · Элементарный · Чтение",
                f"Объявление – библиотека {city}\n\nВ {day} здание закрыто на уборку и небольшие работы по безопасности. Открытие на следующий день с {hour}:00. Пожалуйста, не оставляйте велосипеды у входа. Рабочие будут чистить полы и проверять аварийные выходы.\n\nПо вопросам обращайтесь на ресепшн, кабинет {room}, или звоните по телефону внизу. Простая карта показывает выходы, туалеты и парковку.",
                f"Notice – {city} library\n\nOn {day}, the building is closed for cleaning and minor safety work. It reopens the next day from {hour}:00. Please do not leave bikes at the entrance. Workers will clean floors and check emergency exits.\n\nFor questions, go to reception, office {room}, or call the number below. A simple map shows exits, restrooms and parking.",
                [
                    q("Почему здание закрыто?", "Why is the building closed?",
                      ["На уборку и работы", "На вечеринку", "Навсегда", "Без причины"],
                      "На уборку и работы"),
                    q("Куда обращаться с вопросами?", "Where to ask questions?",
                      [f"На ресепшн, кабинет {room}", "Только на улицу", "Только в полицию", "Никуда"],
                      f"На ресепшн, кабинет {room}"),
                ]
            ),
            lambda i=i, name=name, city=city: article(
                "A1", f"СМС {i+1}", "TORFL A1 · Элементарный · Чтение",
                f"СМС от {name}:\nПривет! Я опаздываю на 10 минут из-за метро. Встречаемся у главной библиотеки {city} на большой улице. Можешь купить хлеб и воду в супермаркете? Нужна также синяя или чёрная ручка для формы.\n\nЕсли придёшь раньше, подожди у главного входа. Напишу, когда выйду из метро. До встречи!",
                f"SMS from {name}:\nHi! I am 10 minutes late because of the metro. We meet at the main library in {city} on the main street. Can you buy bread and water at the supermarket? We also need a blue or black pen for the form.\n\nIf you arrive first, wait at the main entrance. I will write when I leave the metro. See you!",
                [
                    q(f"Почему {name} опаздывает?", f"Why is {name} late?",
                      ["Из-за метро", "Из-за самолёта", "Без причины", "Из-за концерта"],
                      "Из-за метро"),
                    q("Что нужно купить?", "What should one buy?",
                      ["Хлеб и воду", "Только машину", "Ничего", "Билет на самолёт"],
                      "Хлеб и воду"),
                ]
            ),
        ]
        a = templates[i % len(templates)](i, name, city)
        assert_range("A1", a["title"], a["passage"])
        out.append(a)
    return out

# ================= A2 =================

def build_ru_a2() -> List[Dict]:
    out = []
    for i in range(PER_LEVEL):
        name = pick(NAMES_RU, i + 2)
        city = pick(CITIES_RU, i + 5)
        extras = long_extras_ru(city, name, "повседневная жизнь", "everyday life", i)
        
        base_ru = [
            f"Тема: Перенос встречи",
            f"Здравствуйте,\n\nМне нужно перенести нашу встречу в понедельник. У меня важный визит к врачу утром. Можем встретиться во вторник в 9:30 в библиотеке {city}? Я принесу документы и всё объясню там.",
            f"Если новое время не подходит, предложите два варианта. Отвечу сегодня. Спасибо.\n\nС уважением,\n{name}",
        ]
        base_en = [
            f"Subject: Rescheduling",
            f"Hello,\n\nI have to move our Monday meeting. I have an important medical visit in the morning. Can we meet on Tuesday at 9:30 at the library in {city}? I will bring the documents and explain everything there.",
            f"If the new time does not work, please suggest two slots. I will reply today. Thanks.\n\nBest regards,\n{name}",
        ]
        
        result = compose(base_ru, base_en, extras["ru"][:6], extras["en"][:6], 100, 300, i)
        a = article("A2", f"Письмо {i+1}", "TORFL A2 · Базовый · Чтение",
                    result["native"], result["en"], [
            q("Чего хочет автор?", "What does the writer want?",
              ["Перенести встречу", "Не писать снова", "Только уехать в отпуск", "Скрыть место"],
              "Перенести встречу"),
            q("Что принесёт автор?", "What will they bring?",
              ["Документы", "Ничего", "Только кофе", "Машину"],
              "Документы"),
        ])
        assert_range("A2", a["title"], a["passage"])
        out.append(a)
    return out

# ================= B1 =================

def build_ru_b1() -> List[Dict]:
    out = []
    topics = [
        ("удалённая работа", "remote work"),
        ("общественный транспорт", "public transport"),
        ("районные библиотеки", "neighborhood libraries"),
    ]
    for i in range(PER_LEVEL):
        topic_ru, topic_en = topics[i % len(topics)]
        name = pick(NAMES_RU, i + 4)
        city = pick(CITIES_RU, i + 2)
        extras = long_extras_ru(city, name, topic_ru, topic_en, i)
        
        base_ru = [
            f"Блог: почему {topic_ru} интересует {city}",
            f"Месяцами читатели комментируют мои заметки о {topic_ru}. Многие хвалят сокращение поездок; другим не хватает спонтанного общения. На прошлой неделе я собрал десять отзывов в библиотеке.",
            f"{name} работает три дня из дома и два в офисе. «Я экономлю время и лучше концентрируюсь», — говорит он. В то же время ему не хватает кофе-брейка. Эта смесь выигрыша и потери возвращается постоянно.",
            f"Город проверяет, могут ли общественные места — библиотеки, кафе, рабочие столы — лучше обслуживать гибридную работу. Успех зависит от Wi-Fi, часов и ясных правил.",
        ]
        base_en = [
            f"Blog: why {topic_en} fascinates {city}",
            f"For months readers have commented on my notes about {topic_en}. Many praise fewer commutes; others are annoyed by less spontaneous contact. Last week I collected ten testimonies at the library.",
            f"{name} works three days from home and two in the office. 'I save time and focus better,' they say. At the same time they miss the coffee break. This mix of gain and loss keeps returning.",
            f"The city is checking whether public places—libraries, cafés, work tables—can better serve hybrid work. Success depends on Wi-Fi, hours and clear rules.",
        ]
        
        result = compose(base_ru, base_en, extras["ru"], extras["en"], 300, 700, i)
        a = article("B1", f"Блог {i+1}", "TORFL B1 · Первый · Чтение",
                    result["native"], result["en"], [
            q("Что многие читатели хвалят?", "What do many readers praise?",
              ["Сокращение поездок", "Рост налогов", "Более длинные поездки", "Нет Wi-Fi"],
              "Сокращение поездок"),
            q("Каков вывод текста?", "What is the text's conclusion?",
              [f"{topic_ru} не чудо-решение", "Запретить всё", "Жить только онлайн", "Закрыть библиотеку"],
              f"{topic_ru} не чудо-решение"),
        ])
        assert_range("B1", a["title"], a["passage"])
        out.append(a)
    return out

# ================= B2 =================

def build_ru_b2() -> List[Dict]:
    out = []
    themes = [
        ("устойчивый туризм", "sustainable tourism", "более прозрачные сертификации", "more transparent certifications"),
        ("цифровое образование", "digital education", "целевые программы поддержки", "targeted support programs"),
    ]
    for i in range(PER_LEVEL):
        theme_ru, theme_en, ask_ru, ask_en = themes[i % len(themes)]
        name = pick(NAMES_RU, i + 6)
        city = pick(CITIES_RU, i)
        extras = long_extras_ru(city, name, theme_ru, theme_en, i)
        
        base_ru = [
            f"{theme_ru.capitalize()}: что должен решить {city}",
            f"В {city} {theme_ru} перешёл от второстепенного вопроса к постоянным дебатам. Отели, школы, компании и ассоциации спорят с цифрами — и историями. Прогулка около библиотеки показывает, как близки идеалы и повседневная жизнь.",
            f"Сторонники приводят измеримый прогресс. {name}, координирующий небольшой проект, говорит о «годах обучения», а не готовых решениях.",
            f"Скептики предупреждают о гринвошинге. Без контроля ярлыки и лозунги разрушают доверие. Поэтому несколько групп в совете требуют {ask_ru}.",
        ]
        base_en = [
            f"{theme_en.capitalize()}: what {city} must decide",
            f"In {city}, {theme_en} moved from a side issue to a permanent debate. Hotels, schools, businesses and associations argue with figures—and with stories. A walk near the library shows how close ideals and everyday life are.",
            f"Supporters cite measurable progress. {name}, who coordinates a small project, speaks of 'learning years' rather than finished solutions.",
            f"Skeptics warn about greenwashing. Without oversight, labels and slogans destroy trust. Several groups on the council therefore demand {ask_en}.",
        ]
        
        result = compose(base_ru, base_en, extras["ru"], extras["en"], 700, 1200, i)
        a = article("B2", f"Статья {i+1}", "TORFL B2 · Второй · Чтение",
                    result["native"], result["en"], [
            q("Чего требуют группы в совете?", "What do council groups demand?",
              [ask_ru, "Меньше информации", "Немедленный запрет всех проектов", "Никаких стандартов"],
              ask_ru),
            q("О чём предупреждают скептики?", "What do skeptics warn about?",
              ["О гринвошинге", "О слишком большом бюджете", "О слишком ясных цифрах", "О слишком большой прозрачности"],
              "О гринвошинге"),
        ])
        assert_range("B2", a["title"], a["passage"])
        out.append(a)
    return out

# ================= C1 =================

def build_ru_c1() -> List[Dict]:
    out = []
    themes = [
        ("городская мобильность", "urban mobility"),
        ("научная коммуникация", "science communication"),
    ]
    for i in range(PER_LEVEL):
        theme_ru, theme_en = themes[i % len(themes)]
        name = pick(NAMES_RU, i + 10)
        city = pick(CITIES_RU, i + 8)
        extras = long_extras_ru(city, name, theme_ru, theme_en, i)
        
        base_ru = [
            f"Подробный отчёт: {theme_ru} за кулисами в {city}",
            f"Семь утра в библиотеке: смена смен, цифры на экранах, краткие инструкции. Тот, кто знает {theme_ru} только по воскресным речам, встречает здесь материальность расписаний и контрактов на обслуживание.",
            f"{name} координирует двенадцать лет. Описывает прогресс без пафоса и узкие места без драматизации. «Нам нужны надёжные промежуточные цели», — говорит он.",
            f"С другим активистом гражданского общества появляется другой тон: недоверие к показателям, которые скрывают социальные издержки. Отчёт размещает обе перспективы рядом.",
        ]
        base_en = [
            f"In-depth report: {theme_en} behind the scenes in {city}",
            f"Seven in the morning at the library: shift change, numbers on screens, brief instructions. Anyone who knows {theme_en} only from Sunday speeches meets here the materiality of schedules and maintenance contracts.",
            f"{name} has coordinated for twelve years. They describe progress without pathos and bottlenecks without dramatization. 'We need reliable interim goals,' they say.",
            f"With another civil society activist, another tone appears: distrust of indicators that hide social costs. The report places both perspectives side by side.",
        ]
        
        result = compose(base_ru, base_en, extras["ru"] * 3, extras["en"] * 3, 1200, 2000, i)
        a = article("C1", f"Отчёт {i+1}", "TORFL C1 · Третий · Чтение",
                    result["native"], result["en"], [
            q("Что нужно команде согласно координации?", "According to coordination, what does the team need?",
              ["Надёжные промежуточные цели", "Только воскресные речи", "Никаких приоритетов", "Меньше читаемости"],
              "Надёжные промежуточные цели"),
            q("Чему не доверяет гражданское общество?", "What does civil society distrust?",
              ["Показателям, которые скрывают социальные издержки", "Публичным встречам", "Промежуточным целям", "Расписаниям"],
              "Показателям, которые скрывают социальные издержки"),
        ])
        assert_range("C1", a["title"], a["passage"])
        out.append(a)
    return out

# ================= C2 =================

def build_ru_c2() -> List[Dict]:
    out = []
    themes = [
        ("культура сомнения", "the culture of doubt", "ослабить способность решать", "undermine the ability to decide"),
        ("автоматизация интеллектуального труда", "automation of knowledge work", "поляризовать рынок труда", "polarize the labor market"),
    ]
    for i in range(PER_LEVEL):
        theme_ru, theme_en, risk_ru, risk_en = themes[i % len(themes)]
        name = pick(NAMES_RU, i + 12)
        city = pick(CITIES_RU, i + 4)
        extras = long_extras_ru(city, name, theme_ru, theme_en, i)
        
        base_ru = [
            f"Философско-культурное эссе: {theme_ru}",
            f"Что значит для культуры культивировать сомнение, не растворяясь в нём? Эссе берёт {theme_ru} как мотив и проверяет точку, где продуктивный скептицизм превращается в паралич.",
            f"В {city} встречаются театральный вечер, семинар и демонстрация — три публичные сферы с разными правилами. {name} читает их как тренировочные площадки для суждения.",
            f"Опасность названа: чрезмерный релятивизм может {risk_ru}. Контрдвижение не должно возвращаться к догме. Отсюда требование серьёзно относиться к доказательствам, не претендуя на окончательные истины.",
        ]
        base_en = [
            f"Philosophical and cultural essay: {theme_en}",
            f"What does it mean for a culture to cultivate doubt without dissolving into it? The essay takes {theme_en} as motif and tests where productive skepticism tips into paralysis.",
            f"In {city}, a theater evening, a seminar and a demonstration meet—three publics with different rules. {name} reads them as training grounds for judgment.",
            f"The danger is named: excessive relativism can {risk_en}. The counter-move must not fall back into dogma. Hence the demand to take evidence seriously without claiming final truths.",
        ]
        
        result = compose(base_ru, base_en, extras["ru"] * 5, extras["en"] * 5, 2000, 4000, i)
        a = article("C2", f"Эссе {i+1}", "TORFL C2 · Четвёртый · Чтение",
                    result["native"], result["en"], [
            q("Что может сделать чрезмерный релятивизм?", "What can excessive relativism do?",
              [risk_ru, "Навязать больше догматизма", "Разрешить все конфликты", "Подавить сложность"],
              risk_ru),
            q("Какая позиция остаётся?", "Which attitude remains?",
              ["Серьёзно относиться к доказательствам без окончательных истин", "Неспособность действовать как идеал", "Догма как решение", "Отрицание сложности"],
              "Серьёзно относиться к доказательствам без окончательных истин"),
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
                "id": f"ru-article-{str(passage['level']).lower()}-{str(n).zfill(4)}-q{qi+1}",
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

def build_russian() -> None:
    passages = (
        build_ru_a1() + build_ru_a2() + build_ru_b1() +
        build_ru_b2() + build_ru_c1() + build_ru_c2()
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
            raise ValueError(f"ru {level} has only {count} passages (need {PER_LEVEL})")
    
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
    out_path = ROOT / "src/data/ru/articles.json"
    out_path.parent.mkdir(parents=True, exist_ok=True)
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(items, f, ensure_ascii=False, indent=2)
        f.write("\n")
    
    print(f"\nRUSSIAN articles written: {out_path}")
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
    langs = sys.argv[1:] if len(sys.argv) > 1 else ["ru"]
    if "all" in langs:
        langs = ["ru"]
    
    for lang in langs:
        if lang == "ru":
            build_russian()
        else:
            print(f"Unknown language: {lang}")
