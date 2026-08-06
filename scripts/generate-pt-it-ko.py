#!/usr/bin/env python3
"""
Generates exam-style reading articles for Portuguese (CAPLE), Italian (CILS/CELI/PLIDA),
and Korean (TOPIK) with ≥50 passages per level, 2 MCQs each = 100 items/level.
"""
import json
import random
import sys
from pathlib import Path
from typing import List, Dict, Any

ROOT = Path(__file__).parent.parent
PER_LEVEL = 50

# Word count ranges (space-separated tokens / eojeol)
RANGES_PT_IT = {
    "A1": (100, 180),
    "A2": (250, 400),
    "B1": (600, 900),
    "B2": (1000, 1400),
    "C1": (1800, 2400),
    "C2": (3000, 4000),
}

RANGES_KO = {
    "1": (80, 150),
    "2": (250, 400),
    "3": (500, 750),
    "4": (900, 1300),
    "5": (1500, 2000),
    "6": (2000, 2800),
}

NAMES_PT = [
    "Ana", "João", "Maria", "Pedro", "Sofia", "Miguel", "Beatriz", "Tiago",
    "Inês", "Francisco", "Carolina", "Diogo", "Mariana", "Rafael", "Catarina",
    "Gonçalo", "Leonor", "Rodrigo", "Matilde", "Tomás", "Rita", "Duarte",
    "Lara", "Gabriel", "Marta", "Lucas", "Teresa", "André", "Isabel", "David"
]

CITIES_PT = [
    "Lisboa", "Porto", "Coimbra", "Braga", "Évora", "Faro", "Aveiro",
    "Viseu", "Setúbal", "Leiria", "Guimarães", "Funchal", "Ponta Delgada",
    "Bragança", "Viana do Castelo", "Portalegre", "Castelo Branco", "Santarém"
]

NAMES_IT = [
    "Giulia", "Marco", "Sofia", "Alessandro", "Francesca", "Matteo", "Chiara",
    "Lorenzo", "Giorgia", "Andrea", "Elena", "Riccardo", "Martina", "Davide",
    "Valentina", "Simone", "Anna", "Luca", "Sara", "Federico", "Laura",
    "Paolo", "Alessia", "Giovanni", "Elisa", "Stefano", "Silvia", "Nicola"
]

CITIES_IT = [
    "Roma", "Milano", "Napoli", "Torino", "Palermo", "Genova", "Bologna",
    "Firenze", "Bari", "Catania", "Venezia", "Verona", "Messina", "Padova",
    "Trieste", "Brescia", "Parma", "Modena", "Pisa", "Perugia", "Ancona"
]

NAMES_KO = [
    "민수", "지혜", "현우", "서연", "준호", "유진", "동현", "은지", "재민", "수빈",
    "태양", "예은", "시우", "하은", "지훈", "소연", "민재", "나연", "성민", "지아",
    "도윤", "채원", "건우", "아영", "승호", "다은", "정우", "하윤", "경민", "서현"
]

CITIES_KO = [
    "서울", "부산", "인천", "대구", "광주", "대전", "울산", "수원",
    "고양", "용인", "성남", "청주", "전주", "천안", "평택", "제주"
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

def assert_range(level: str, title: str, passage: str, ranges: Dict) -> None:
    min_w, max_w = ranges[level]
    n = word_count(passage)
    if n < min_w or n > max_w:
        raise ValueError(f"{level} '{title}' has {n} words (expected {min_w}–{max_w})")

def compose(base_native: List[str], base_en: List[str], extras_native: List[str],
            extras_en: List[str], min_w: int, max_w: int, seed: int) -> Dict[str, str]:
    native_parts = base_native[:]
    en_parts = base_en[:]
    target = min(max_w, round(min_w + (max_w - min_w) * 0.45))
    
    i = 0
    while word_count("\n\n".join(native_parts)) < target and i < len(extras_native) * 12:
        native_parts.append(extras_native[(seed + i) % len(extras_native)])
        en_parts.append(extras_en[(seed + i) % len(extras_en)])
        i += 1
    
    while word_count("\n\n".join(native_parts)) < min_w and i < len(extras_native) * 16:
        native_parts.append(extras_native[(seed + i) % len(extras_native)])
        en_parts.append(extras_en[(seed + i) % len(extras_en)])
        i += 1
    
    native = "\n\n".join(native_parts)
    en = "\n\n".join(en_parts)
    
    while word_count(native) > max_w and len(native_parts) > len(base_native):
        native_parts.pop()
        en_parts.pop()
        native = "\n\n".join(native_parts)
        en = "\n\n".join(en_parts)
    
    return {"native": native, "en": en}

def long_extras_pt(city: str, name: str, theme_pt: str, theme_en: str, seed: int) -> Dict:
    pt = [
        f"Em {city}, especialistas observam há anos evoluções parecidas. Muitas famílias dizem que a vida quotidiana e a organização se aproximam quando os serviços públicos estão melhor ligados. Ao mesmo tempo, cresce a necessidade de responsabilidades claras.",
        f"{name} insiste numa entrevista em que as boas soluções raramente nascem de uma única medida. Fazem falta paciência, dados e vontade de avaliar com honestidade os passos intermédios. Os anúncios simbólicos quase nunca criam confiança.",
        f"Outro aspeto é o financiamento. As câmaras devem fixar prioridades e explicar porque certos projetos vão primeiro. Orçamentos transparentes facilitam o debate público e reduzem rumores.",
        f"As críticas apontam muitas vezes à falta de participação. Informar cedo e levar a sério as opiniões pode suavizar conflitos. Decidir à porta fechada arrisca protestos e atrasos.",
        f"Cidades comparáveis mostram que uma implementação gradual é realista. Os projetos-piloto oferecem uma curva de aprendizagem antes de grandes investimentos. O fracasso faz parte da avaliação e não deve ser tabu.",
        f"As crónicas sobre {theme_pt} oscilam entre o otimismo e o alarmismo. Uma leitura sóbria distingue as manchetes do momento das tendências de longo prazo. Muitos peritos pedem exatamente essa distinção.",
        f"Para a cidadania conta sobretudo o efeito concreto no dia-a-dia: trajetos mais curtos, normas compreensíveis e horários fiáveis. Os indicadores abstratos raramente convencem sozinhos.",
        f"Os exemplos internacionais citam-se frequentemente, mas não se copiam tal e qual. O direito, a cultura e os orçamentos diferem. Ainda assim podem adotar-se princípios como a avaliação e a participação.",
        f"No espaço político, a urgência e o cuidado enfrentam-se. Os ciclos eleitorais favorecem promessas rápidas, enquanto os sistemas complexos precisam de horizontes mais longos. A tensão mantém-se estrutural.",
        f"No fim decide a qualidade da implementação. Bons conceitos falham por má coordenação; ideias medianas podem tornar-se eficazes com um acompanhamento constante. {name} chama a isso o «teste quotidiano» da política.",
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
    rot = seed % len(pt)
    return {"pt": pt[rot:] + pt[:rot], "en": en[rot:] + en[:rot]}

def long_extras_it(city: str, name: str, theme_it: str, theme_en: str, seed: int) -> Dict:
    it = [
        f"A {city}, specialisti osservano da anni evoluzioni simili. Molte famiglie dicono che la vita quotidiana e l'organizzazione si avvicinano quando i servizi pubblici sono meglio collegati. Allo stesso tempo, cresce la necessità di responsabilità chiare.",
        f"{name} insiste in un'intervista sul fatto che le buone soluzioni nascono raramente da una sola misura. Ci vogliono pazienza, dati e volontà di valutare onestamente i passi intermedi. Gli annunci simbolici quasi mai creano fiducia.",
        f"Un altro aspetto è il finanziamento. I comuni devono fissare priorità e spiegare perché certi progetti vanno prima. Bilanci trasparenti facilitano il dibattito pubblico e riducono le voci.",
        f"Le critiche puntano spesso alla mancanza di partecipazione. Informare presto e prendere sul serio le opinioni può attenuare i conflitti. Decidere a porte chiuse rischia proteste e ritardi.",
        f"Città comparabili mostrano che un'implementazione graduale è realistica. I progetti pilota offrono una curva di apprendimento prima di grandi investimenti. Il fallimento fa parte della valutazione e non deve essere tabù.",
        f"Le cronache su {theme_it} oscillano tra ottimismo e allarmismo. Una lettura sobria distingue i titoli del momento dalle tendenze di lungo termine. Molti esperti chiedono esattamente questa distinzione.",
        f"Per i cittadini conta soprattutto l'effetto concreto nel quotidiano: percorsi più brevi, norme comprensibili e orari affidabili. Gli indicatori astratti raramente convincono da soli.",
        f"Gli esempi internazionali si citano spesso, ma non si copiano tali e quali. Il diritto, la cultura e i bilanci differiscono. Tuttavia si possono adottare principi come la valutazione e la partecipazione.",
        f"Nello spazio politico, urgenza e cura si scontrano. I cicli elettorali favoriscono promesse rapide, mentre i sistemi complessi richiedono orizzonti più lunghi. La tensione resta strutturale.",
        f"Alla fine decide la qualità dell'implementazione. Buoni concetti falliscono per scarsa coordinazione; idee mediocri possono diventare efficaci con un follow-up costante. {name} chiama questo il «test quotidiano» della politica.",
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
    rot = seed % len(it)
    return {"it": it[rot:] + it[:rot], "en": en[rot:] + en[:rot]}

def long_extras_ko(city: str, name: str, theme_ko: str, theme_en: str, seed: int) -> Dict:
    ko = [
        f"{city}에서 전문가들은 수년 동안 비슷한 변화를 관찰해 왔다. 많은 가정이 공공 서비스가 더 잘 연결되면 일상과 계획이 가까워진다고 말한다. 동시에 명확한 책임에 대한 요구도 커지고 있다.",
        f"{name}는 인터뷰에서 좋은 해법이 단일 조치에서 나오는 경우는 드물다고 강조한다. 인내, 데이터, 중간 단계를 정직하게 평가하려는 의지가 필요하다. 상징적 발표는 신뢰를 거의 만들지 못한다.",
        f"또 다른 측면은 재정이다. 지자체는 우선순위를 정하고 왜 특정 프로젝트가 먼저 가는지 설명해야 한다. 투명한 예산은 공개 토론을 쉽게 하고 소문을 줄인다.",
        f"비판은 참여 부족을 겨냥하는 경우가 많다. 조기에 알리고 피드백을 진지하게 받아들이면 갈등을 완화할 수 있다. 비공개로 결정하면 항의와 지연이 발생할 위험이 있다.",
        f"유사한 도시들은 점진적 실행이 현실적임을 보여준다. 파일럿 프로젝트는 대규모 투자 전에 학습 곡선을 제공한다. 실패는 평가에 속하며 금기시되어서는 안 된다.",
        f"{theme_ko}에 대한 보도는 낙관론과 경보주의 사이를 오간다. 냉철한 독해는 단기 헤드라인과 장기 추세를 구분한다. 많은 전문가가 바로 이 구분을 요구한다.",
        f"주민들에게 주로 중요한 것은 일상의 실질적 영향이다. 더 짧은 이동, 이해 가능한 규칙, 신뢰할 수 있는 시간. 추상적 지표만으로는 설득력이 거의 없다.",
        f"국제적 사례는 자주 인용되지만 그대로 복사할 수는 없다. 법, 문화, 예산이 다르다. 그래도 평가와 참여 같은 원칙은 채택할 수 있다.",
        f"정치 영역에서는 긴급성과 신중함이 경쟁한다. 선거 주기는 빠른 약속을 선호하지만 복잡한 시스템은 더 긴 시야를 필요로 한다. 긴장은 구조적으로 남아 있다.",
        f"결국 실행 품질이 결정한다. 좋은 개념은 조정 부족으로 실패하고 평범한 아이디어는 지속적인 후속 조치로 효과적이 될 수 있다. {name}는 이것을 정치의 일상 테스트라고 부른다.",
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
    rot = seed % len(ko)
    return {"ko": ko[rot:] + ko[:rot], "en": en[rot:] + en[:rot]}

# ================= PORTUGUESE =================

def build_pt_a1() -> List[Dict]:
    out = []
    for i in range(PER_LEVEL):
        name = pick(NAMES_PT, i)
        city = pick(CITIES_PT, i + 3)
        day = ["segunda", "terça", "quarta"][i % 3]
        hour = 8 + (i % 3)
        room = 10 + (i % 5)
        
        templates = [
            lambda i=i, name=name, city=city, day=day, hour=hour, room=room: article(
                "A1", f"Aviso {i+1}", "CAPLE ACESSO · Compreensão da leitura",
                f"Aviso – Biblioteca de {city}\n\nNa {day}-feira, o edifício permanece fechado para limpeza e pequenos trabalhos de segurança. A reabertura é no dia seguinte a partir das {hour}:00. Por favor, não deixe bicicletas na entrada e respeite as instruções junto ao elevador.\n\nPara qualquer dúvida, dirija-se à receção, gabinete {room}, ou ligue para a central. Um mapa simples indica as saídas de emergência. Os utilizadores da biblioteca encontrarão também um resumo no site da câmara.\n\nObrigado pela compreensão. A direção da biblioteca.\n\nPor favor, conserve esta informação. Os horários podem mudar sem aviso prévio. Há um plano do edifício na entrada. Em caso de emergência, ligue para o número indicado.",
                f"Notice – Library of {city}\n\nOn {day.capitalize()}, the building stays closed for cleaning and minor safety work. It reopens the next day from {hour}:00. Please do not leave bikes in the entrance and follow the instructions by the lift.\n\nFor questions, go to reception, office {room}, or call the switchboard. A simple map shows emergency exits. Users of the library will also find a summary on the city website.\n\nThank you for your understanding. Library management.\n\nPlease keep this information. Hours may change without notice. A building map is available at the entrance. In an emergency, dial the number shown.",
                [
                    q("Porque está fechado o edifício?", "Why is the building closed?",
                      ["Por limpeza e trabalhos", "Por uma festa", "Para sempre", "Sem motivo"],
                      "Por limpeza e trabalhos"),
                    q("Onde perguntar?", "Where to ask?",
                      [f"Na receção, gabinete {room}", "Só no estrangeiro", "Só na polícia", "Em lado nenhum"],
                      f"Na receção, gabinete {room}"),
                ]
            ),
            lambda i=i, name=name, city=city: article(
                "A1", f"SMS {i+1}", "CAPLE ACESSO · Compreensão da leitura",
                f"SMS de {name}:\nOlá! Chego uns 10 minutos atrasado por causa do metro. Encontramo-nos na biblioteca de {city}. Podes trazer pão e uma garrafa de água? Também precisamos de uma caneta para preencher o formulário.\n\nSe chegares antes, espera-me perto da entrada principal. Escrevo-te assim que sair. Até já e obrigado!\n\nRecomendo chegar uns minutos mais cedo. Leva também o teu documento de identidade. O horário da biblioteca é das 9:00 às 19:00. Há um café ao lado se quiseres esperar lá. Podes comprar também leite ou sumo. O autocarro número 10 para ali perto. O edifício tem elevador. A biblioteca fica no segundo piso. Qualquer coisa liga-me.",
                f"SMS from {name}:\nHi! I am about 10 minutes late because of the metro. We still meet at the library in {city}. Can you bring some bread and a bottle of water? We also need a pen to fill in the form.\n\nIf you arrive before me, wait near the main entrance. I will message you as soon as I get off. See you soon and thanks!\n\nI recommend arriving a few minutes early. Also bring your ID. The library hours are 9:00 to 19:00. There is a café next door if you want to wait there. You can also buy milk or juice. Bus number 10 stops nearby. The building has a lift. The library is on the second floor. Call me if anything.",
                [
                    q(f"Porque chega {name} atrasado?", f"Why is {name} late?",
                      ["Por causa do metro", "Por um avião", "Sem motivo", "Por um concerto"],
                      "Por causa do metro"),
                    q("O que há que trazer?", "What should one bring?",
                      ["Pão e água", "Só um carro", "Nada", "Um bilhete de avião"],
                      "Pão e água"),
                ]
            ),
        ]
        a = templates[i % len(templates)](i, name, city)
        assert_range("A1", a["title"], a["passage"], RANGES_PT_IT)
        out.append(a)
    return out

def build_pt_a2() -> List[Dict]:
    out = []
    for i in range(PER_LEVEL):
        name = pick(NAMES_PT, i + 2)
        city = pick(CITIES_PT, i + 5)
        extras = long_extras_pt(city, name, "a vida quotidiana", "everyday life", i)
        
        base_pt = [
            f"Assunto: mudança de reunião",
            f"Olá,\n\ntenho de mudar a nossa reunião de segunda-feira. Tenho uma visita médica importante de manhã. Podemos encontrar-nos na terça-feira às 9:30 na biblioteca de {city}? Levo os documentos e explico tudo lá.",
            f"Se o novo horário não lhe convém, proponha duas faixas. Respondo hoje. Obrigado.\n\nCumprimentos,\n{name}",
        ]
        base_en = [
            f"Subject: Rescheduling",
            f"Hello,\n\nI have to move our Monday meeting. I have an important medical visit in the morning. Can we meet on Tuesday at 9:30 at the library in {city}? I will bring the documents and explain everything there.",
            f"If the new time does not work, please suggest two slots. I will reply today. Thanks.\n\nBest regards,\n{name}",
        ]
        
        result = compose(base_pt, base_en, extras["pt"][:6], extras["en"][:6], 250, 400, i)
        a = article("A2", f"Email {i+1}", "CAPLE CIPLE · Compreensão da leitura",
                    result["native"], result["en"], [
            q("O que deseja a pessoa que escreve?", "What does the writer want?",
              ["Mudar a reunião", "Não escrever nunca mais", "Só ir de férias", "Ocultar o lugar"],
              "Mudar a reunião"),
            q("O que levará?", "What will they bring?",
              ["Os documentos", "Nada", "Só café", "Um carro"],
              "Os documentos"),
        ])
        assert_range("A2", a["title"], a["passage"], RANGES_PT_IT)
        out.append(a)
    return out

def build_pt_b1() -> List[Dict]:
    out = []
    topics = [
        ("o teletrabalho", "remote work"),
        ("os transportes públicos", "public transport"),
        ("as bibliotecas de bairro", "neighborhood libraries"),
    ]
    for i in range(PER_LEVEL):
        topic_pt, topic_en = topics[i % len(topics)]
        name = pick(NAMES_PT, i + 4)
        city = pick(CITIES_PT, i + 2)
        extras = long_extras_pt(city, name, topic_pt, topic_en, i)
        
        base_pt = [
            f"Blog: porque {topic_pt} apaixona {city}",
            f"Há meses que os leitores comentam as minhas notas sobre {topic_pt}. Muitos destacam menos deslocações; outros irritam-se por menos contacto espontâneo. Na semana passada recolhi dez testemunhos na biblioteca.",
            f"{name} trabalha três dias em casa e dois no escritório. «Ganho tempo e concentro-me melhor», diz. Ao mesmo tempo, sente falta da pausa do café. Essa mistura de ganho e perda volta sempre.",
            f"A câmara estuda se lugares públicos — bibliotecas, cafés, mesas de trabalho — podem servir melhor o trabalho híbrido. O sucesso depende do Wi-Fi, dos horários e de normas claras.",
        ]
        base_en = [
            f"Blog: why {topic_en} fascinates {city}",
            f"For months readers have commented on my notes about {topic_en}. Many praise fewer commutes; others are annoyed by less spontaneous contact. Last week I collected ten testimonies at the library.",
            f"{name} works three days from home and two in the office. 'I save time and focus better,' they say. At the same time they miss the coffee break. This mix of gain and loss keeps returning.",
            f"The city is checking whether public places—libraries, cafés, work tables—can better serve hybrid work. Success depends on Wi-Fi, hours and clear rules.",
        ]
        
        result = compose(base_pt, base_en, extras["pt"], extras["en"], 600, 900, i)
        a = article("B1", f"Blog {i+1}", "CAPLE DEPLE · Compreensão da leitura",
                    result["native"], result["en"], [
            q("O que destacam muitos leitores?", "What do many readers praise?",
              ["Menos deslocações", "Impostos mais altos", "Viagens mais longas", "Nenhum Wi-Fi"],
              "Menos deslocações"),
            q("Qual é o balanço do texto?", "What is the text's conclusion?",
              [f"{topic_pt.capitalize()} não é uma solução milagre", "Proibir tudo", "Viver só online", "Fechar a biblioteca"],
              f"{topic_pt.capitalize()} não é uma solução milagre"),
        ])
        assert_range("B1", a["title"], a["passage"], RANGES_PT_IT)
        out.append(a)
    return out

def build_pt_b2() -> List[Dict]:
    out = []
    themes = [
        ("o turismo sustentável", "sustainable tourism", "certificações mais transparentes", "more transparent certifications"),
        ("a educação digital", "digital education", "programas de apoio específicos", "targeted support programs"),
    ]
    for i in range(PER_LEVEL):
        theme_pt, theme_en, ask_pt, ask_en = themes[i % len(themes)]
        name = pick(NAMES_PT, i + 6)
        city = pick(CITIES_PT, i)
        extras = long_extras_pt(city, name, theme_pt, theme_en, i)
        
        base_pt = [
            f"{theme_pt.capitalize()}: o que {city} deve decidir",
            f"Em {city}, {theme_pt} passou de tema secundário a debate permanente. Hotéis, escolas, empresas e associações argumentam com números — e com relatos. Um passeio perto da biblioteca mostra quão perto estão o ideal e o quotidiano.",
            f"Quem apoia cita avanços mensuráveis. {name}, que coordena um pequeno projeto, fala de «anos de aprendizagem» mais do que de soluções acabadas.",
            f"Os céticos advertem sobre o greenwashing. Sem controlo, etiquetas e slogans destroem a confiança. Vários grupos no plenário pedem portanto {ask_pt}.",
        ]
        base_en = [
            f"{theme_en.capitalize()}: what {city} must decide",
            f"In {city}, {theme_en} moved from a side issue to a permanent debate. Hotels, schools, businesses and associations argue with figures—and with stories. A walk near the library shows how close ideals and everyday life are.",
            f"Supporters cite measurable progress. {name}, who coordinates a small project, speaks of 'learning years' rather than finished solutions.",
            f"Skeptics warn about greenwashing. Without oversight, labels and slogans destroy trust. Several groups on the council therefore demand {ask_en}.",
        ]
        
        result = compose(base_pt, base_en, extras["pt"], extras["en"], 1000, 1400, i)
        a = article("B2", f"Artigo {i+1}", "CAPLE DIPLE · Compreensão da leitura",
                    result["native"], result["en"], [
            q("O que pedem grupos no plenário?", "What do council groups demand?",
              [ask_pt.capitalize(), "Menos informação", "A proibição imediata de todo projeto", "Nenhum critério"],
              ask_pt.capitalize()),
            q("Sobre o que advertem os céticos?", "What do skeptics warn about?",
              ["O greenwashing", "Demasiados balanços", "Demasiados números claros", "Demasiada transparência"],
              "O greenwashing"),
        ])
        assert_range("B2", a["title"], a["passage"], RANGES_PT_IT)
        out.append(a)
    return out

def build_pt_c1() -> List[Dict]:
    out = []
    themes = [
        ("a mobilidade urbana", "urban mobility"),
        ("a comunicação científica", "science communication"),
    ]
    for i in range(PER_LEVEL):
        theme_pt, theme_en = themes[i % len(themes)]
        name = pick(NAMES_PT, i + 10)
        city = pick(CITIES_PT, i + 8)
        extras = long_extras_pt(city, name, theme_pt, theme_en, i)
        
        base_pt = [
            f"Grande reportagem: {theme_pt} nos bastidores em {city}",
            f"Sete da manhã na biblioteca: mudança de turnos, números em ecrãs, instruções breves. Quem só conhece {theme_pt} por discursos dominicais encontra aqui a materialidade de planilhas e contratos de manutenção.",
            f"{name} coordena há doze anos. Descreve avanços sem patetismo e estrangulamentos sem dramatizar. «Precisamos de objetivos intermédios fiáveis», diz.",
            f"Com outro ativista da sociedade civil, aparece outro tom: desconfiança ante indicadores que ocultam custos sociais. A reportagem coloca ambas as perspetivas lado a lado.",
        ]
        base_en = [
            f"In-depth report: {theme_en} behind the scenes in {city}",
            f"Seven in the morning at the library: shift change, numbers on screens, brief instructions. Anyone who knows {theme_en} only from Sunday speeches meets here the materiality of schedules and maintenance contracts.",
            f"{name} has coordinated for twelve years. They describe progress without pathos and bottlenecks without dramatization. 'We need reliable interim goals,' they say.",
            f"With another civil society activist, another tone appears: distrust of indicators that hide social costs. The report places both perspectives side by side.",
        ]
        
        result = compose(base_pt, base_en, extras["pt"] * 3, extras["en"] * 3, 1800, 2400, i)
        a = article("C1", f"Reportagem {i+1}", "CAPLE DAPLE · Compreensão da leitura",
                    result["native"], result["en"], [
            q("O que necessita a equipa segundo a coordenação?", "According to coordination, what does the team need?",
              ["Objetivos intermédios fiáveis", "Só discursos dominicais", "Nenhuma prioridade", "Menos legibilidade"],
              "Objetivos intermédios fiáveis"),
            q("De que desconfia a sociedade civil?", "What does civil society distrust?",
              ["Indicadores que ocultam custos sociais", "Reuniões públicas", "Objetivos intermédios", "Planilhas"],
              "Indicadores que ocultam custos sociais"),
        ])
        assert_range("C1", a["title"], a["passage"], RANGES_PT_IT)
        out.append(a)
    return out

def build_pt_c2() -> List[Dict]:
    out = []
    themes = [
        ("a cultura da dúvida", "the culture of doubt", "enfraquecer a capacidade de decidir", "undermine the ability to decide"),
        ("a automatização do trabalho intelectual", "automation of knowledge work", "polarizar o mercado de trabalho", "polarize the labor market"),
    ]
    for i in range(PER_LEVEL):
        theme_pt, theme_en, risk_pt, risk_en = themes[i % len(themes)]
        name = pick(NAMES_PT, i + 12)
        city = pick(CITIES_PT, i + 4)
        extras = long_extras_pt(city, name, theme_pt, theme_en, i)
        
        base_pt = [
            f"Ensaio filosófico e cultural: {theme_pt}",
            f"O que significa para uma cultura cultivar a dúvida sem se dissolver nela? O ensaio toma {theme_pt} como motivo e testa o ponto em que o ceticismo produtivo vira paralisia.",
            f"Em {city} cruzam-se numa noite de teatro, um seminário e uma manifestação — três espaços públicos com regras diferentes. {name} lê-os como terrenos de treino do juízo.",
            f"O perigo está nomeado: um relativismo excessivo pode {risk_pt}. O contramovimento não deve recair no dogma. Daí a exigência de levar a evidência a sério sem pretender verdades definitivas.",
        ]
        base_en = [
            f"Philosophical and cultural essay: {theme_en}",
            f"What does it mean for a culture to cultivate doubt without dissolving into it? The essay takes {theme_en} as motif and tests where productive skepticism tips into paralysis.",
            f"In {city}, a theater evening, a seminar and a demonstration meet—three publics with different rules. {name} reads them as training grounds for judgment.",
            f"The danger is named: excessive relativism can {risk_en}. The counter-move must not fall back into dogma. Hence the demand to take evidence seriously without claiming final truths.",
        ]
        
        result = compose(base_pt, base_en, extras["pt"] * 5, extras["en"] * 5, 3000, 4000, i)
        a = article("C2", f"Ensaio {i+1}", "CAPLE DUPLE · Compreensão da leitura",
                    result["native"], result["en"], [
            q("O que pode fazer um relativismo excessivo?", "What can excessive relativism do?",
              [risk_pt.capitalize(), "Forçar mais dogmatismo", "Resolver todos os conflitos", "Suprimir a complexidade"],
              risk_pt.capitalize()),
            q("Que atitude permanece?", "Which attitude remains?",
              ["Levar a evidência a sério sem verdades definitivas", "A incapacidade de agir como ideal", "O dogmatismo como solução", "Negar a complexidade"],
              "Levar a evidência a sério sem verdades definitivas"),
        ])
        assert_range("C2", a["title"], a["passage"], RANGES_PT_IT)
        out.append(a)
    return out

# ================= ITALIAN =================

def build_it_a1() -> List[Dict]:
    out = []
    for i in range(PER_LEVEL):
        name = pick(NAMES_IT, i)
        city = pick(CITIES_IT, i + 3)
        day = ["lunedì", "martedì", "mercoledì"][i % 3]
        hour = 8 + (i % 3)
        room = 10 + (i % 5)
        
        templates = [
            lambda i=i, name=name, city=city, day=day, hour=hour, room=room: article(
                "A1", f"Avviso {i+1}", "CILS/CELI/PLIDA A1 · Comprensione della lettura",
                f"Avviso – Biblioteca di {city}\n\n{day.capitalize()} l'edificio resta chiuso per pulizia e piccoli lavori di sicurezza. Riapre il giorno dopo dalle {hour}:00. Per favore, non lasciate biciclette nell'ingresso e rispettate le istruzioni vicino all'ascensore.\n\nPer domande, andate alla reception, ufficio {room}, o chiamate il centralino. Una mappa semplice indica le uscite di emergenza. Gli utenti della biblioteca troveranno anche un riassunto sul sito del comune.\n\nGrazie mille per la comprensione. La direzione della biblioteca.\n\nPer favore, conservate questa informazione per riferimento. Gli orari possono cambiare senza preavviso. C'è una mappa dell'edificio all'ingresso. In caso di emergenza, chiamate il numero indicato.",
                f"Notice – Library of {city}\n\n{day.capitalize()} the building stays closed for cleaning and minor safety work. It reopens the next day from {hour}:00. Please do not leave bikes in the entrance and follow the instructions by the lift.\n\nFor questions, go to reception, office {room}, or call the switchboard. A simple map shows emergency exits. Users of the library will also find a summary on the city website.\n\nThank you very much for your understanding. Library management.\n\nPlease keep this information for reference. Hours may change without notice. A building map is available at the entrance. In an emergency, dial the number shown.",
                [
                    q("Perché è chiuso l'edificio?", "Why is the building closed?",
                      ["Per pulizia e lavori", "Per una festa", "Per sempre", "Senza motivo"],
                      "Per pulizia e lavori"),
                    q("Dove chiedere?", "Where to ask?",
                      [f"Alla reception, ufficio {room}", "Solo all'estero", "Solo alla polizia", "Da nessuna parte"],
                      f"Alla reception, ufficio {room}"),
                ]
            ),
            lambda i=i, name=name, city=city: article(
                "A1", f"SMS {i+1}", "CILS/CELI/PLIDA A1 · Comprensione della lettura",
                f"SMS di {name}:\nCiao! Arrivo 10 minuti in ritardo a causa della metro. Ci vediamo alla biblioteca di {city}. Puoi portare pane e una bottiglia d'acqua? Serve anche una penna per compilare il modulo.\n\nSe arrivi prima, aspettami vicino all'ingresso principale. Ti scrivo appena esco. A presto e grazie!\n\nTi consiglio di arrivare qualche minuto prima. Porta anche il tuo documento. L'orario della biblioteca è dalle 9:00 alle 19:00. C'è un bar vicino se vuoi aspettare lì. Puoi comprare anche latte o succo. L'autobus numero 10 ferma vicino. L'edificio ha l'ascensore. La biblioteca è al secondo piano. Chiamami se c'è qualcosa.",
                f"SMS from {name}:\nHi! I am about 10 minutes late because of the metro. We still meet at the library in {city}. Can you bring some bread and a bottle of water? We also need a pen to fill in the form.\n\nIf you arrive before me, wait near the main entrance. I will message you as soon as I get off. See you soon and thanks!\n\nI recommend arriving a few minutes early. Also bring your ID. The library hours are 9:00 to 19:00. There is a café nearby if you want to wait there. You can also buy milk or juice. Bus number 10 stops nearby. The building has a lift. The library is on the second floor. Call me if anything.",
                [
                    q(f"Perché {name} è in ritardo?", f"Why is {name} late?",
                      ["A causa della metro", "Per un aereo", "Senza motivo", "Per un concerto"],
                      "A causa della metro"),
                    q("Cosa bisogna portare?", "What should one bring?",
                      ["Pane e acqua", "Solo una macchina", "Niente", "Un biglietto aereo"],
                      "Pane e acqua"),
                ]
            ),
        ]
        a = templates[i % len(templates)](i, name, city)
        assert_range("A1", a["title"], a["passage"], RANGES_PT_IT)
        out.append(a)
    return out

def build_it_a2() -> List[Dict]:
    out = []
    for i in range(PER_LEVEL):
        name = pick(NAMES_IT, i + 2)
        city = pick(CITIES_IT, i + 5)
        extras = long_extras_it(city, name, "la vita quotidiana", "everyday life", i)
        
        base_it = [
            f"Oggetto: spostamento riunione",
            f"Ciao,\n\ndevo spostare il nostro incontro di lunedì. Ho una visita medica importante al mattino. Possiamo vederci martedì alle 9:30 alla biblioteca di {city}? Porto i documenti e spiego tutto lì.",
            f"Se il nuovo orario non va bene, proponi due fasce. Rispondo oggi. Grazie.\n\nCordiali saluti,\n{name}",
        ]
        base_en = [
            f"Subject: Rescheduling",
            f"Hello,\n\nI have to move our Monday meeting. I have an important medical visit in the morning. Can we meet on Tuesday at 9:30 at the library in {city}? I will bring the documents and explain everything there.",
            f"If the new time does not work, please suggest two slots. I will reply today. Thanks.\n\nBest regards,\n{name}",
        ]
        
        result = compose(base_it, base_en, extras["it"][:6], extras["en"][:6], 250, 400, i)
        a = article("A2", f"Email {i+1}", "CILS/CELI/PLIDA A2 · Comprensione della lettura",
                    result["native"], result["en"], [
            q("Cosa desidera chi scrive?", "What does the writer want?",
              ["Spostare l'incontro", "Non scrivere mai più", "Solo andare in vacanza", "Nascondere il luogo"],
              "Spostare l'incontro"),
            q("Cosa porterà?", "What will they bring?",
              ["I documenti", "Niente", "Solo caffè", "Una macchina"],
              "I documenti"),
        ])
        assert_range("A2", a["title"], a["passage"], RANGES_PT_IT)
        out.append(a)
    return out

def build_it_b1() -> List[Dict]:
    out = []
    topics = [
        ("lo smart working", "remote work"),
        ("i trasporti pubblici", "public transport"),
        ("le biblioteche di quartiere", "neighborhood libraries"),
    ]
    for i in range(PER_LEVEL):
        topic_it, topic_en = topics[i % len(topics)]
        name = pick(NAMES_IT, i + 4)
        city = pick(CITIES_IT, i + 2)
        extras = long_extras_it(city, name, topic_it, topic_en, i)
        
        base_it = [
            f"Blog: perché {topic_it} appassiona {city}",
            f"Da mesi i lettori commentano le mie note su {topic_it}. Molti evidenziano meno spostamenti; altri si irritano per meno contatto spontaneo. La settimana scorsa ho raccolto dieci testimonianze alla biblioteca.",
            f"{name} lavora tre giorni a casa e due in ufficio. «Risparmio tempo e mi concentro meglio», dice. Allo stesso tempo sente la mancanza della pausa caffè. Questa miscela di guadagno e perdita torna sempre.",
            f"Il comune sta studiando se luoghi pubblici — biblioteche, caffè, tavoli da lavoro — possano servire meglio il lavoro ibrido. Il successo dipende dal Wi-Fi, dagli orari e da norme chiare.",
        ]
        base_en = [
            f"Blog: why {topic_en} fascinates {city}",
            f"For months readers have commented on my notes about {topic_en}. Many praise fewer commutes; others are annoyed by less spontaneous contact. Last week I collected ten testimonies at the library.",
            f"{name} works three days from home and two in the office. 'I save time and focus better,' they say. At the same time they miss the coffee break. This mix of gain and loss keeps returning.",
            f"The city is checking whether public places—libraries, cafés, work tables—can better serve hybrid work. Success depends on Wi-Fi, hours and clear rules.",
        ]
        
        result = compose(base_it, base_en, extras["it"], extras["en"], 600, 900, i)
        a = article("B1", f"Blog {i+1}", "CILS/CELI/PLIDA B1 · Comprensione della lettura",
                    result["native"], result["en"], [
            q("Cosa evidenziano molti lettori?", "What do many readers praise?",
              ["Meno spostamenti", "Tasse più alte", "Viaggi più lunghi", "Nessun Wi-Fi"],
              "Meno spostamenti"),
            q("Qual è il bilancio del testo?", "What is the text's conclusion?",
              [f"{topic_it.capitalize()} non è una soluzione miracolosa", "Proibire tutto", "Vivere solo online", "Chiudere la biblioteca"],
              f"{topic_it.capitalize()} non è una soluzione miracolosa"),
        ])
        assert_range("B1", a["title"], a["passage"], RANGES_PT_IT)
        out.append(a)
    return out

def build_it_b2() -> List[Dict]:
    out = []
    themes = [
        ("il turismo sostenibile", "sustainable tourism", "certificazioni più trasparenti", "more transparent certifications"),
        ("l'educazione digitale", "digital education", "programmi di sostegno mirati", "targeted support programs"),
    ]
    for i in range(PER_LEVEL):
        theme_it, theme_en, ask_it, ask_en = themes[i % len(themes)]
        name = pick(NAMES_IT, i + 6)
        city = pick(CITIES_IT, i)
        extras = long_extras_it(city, name, theme_it, theme_en, i)
        
        base_it = [
            f"{theme_it.capitalize()}: cosa {city} deve decidere",
            f"A {city}, {theme_it} è passato da tema secondario a dibattito permanente. Alberghi, scuole, aziende e associazioni argomentano con numeri — e con racconti. Una passeggiata vicino alla biblioteca mostra quanto siano vicini l'ideale e il quotidiano.",
            f"Chi sostiene cita progressi misurabili. {name}, che coordina un piccolo progetto, parla di «anni di apprendimento» più che di soluzioni finite.",
            f"Gli scettici avvertono sul greenwashing. Senza controllo, etichette e slogan distruggono la fiducia. Diversi gruppi in consiglio chiedono quindi {ask_it}.",
        ]
        base_en = [
            f"{theme_en.capitalize()}: what {city} must decide",
            f"In {city}, {theme_en} moved from a side issue to a permanent debate. Hotels, schools, businesses and associations argue with figures—and with stories. A walk near the library shows how close ideals and everyday life are.",
            f"Supporters cite measurable progress. {name}, who coordinates a small project, speaks of 'learning years' rather than finished solutions.",
            f"Skeptics warn about greenwashing. Without oversight, labels and slogans destroy trust. Several groups on the council therefore demand {ask_en}.",
        ]
        
        result = compose(base_it, base_en, extras["it"], extras["en"], 1000, 1400, i)
        a = article("B2", f"Articolo {i+1}", "CILS/CELI/PLIDA B2 · Comprensione della lettura",
                    result["native"], result["en"], [
            q("Cosa chiedono i gruppi in consiglio?", "What do council groups demand?",
              [ask_it.capitalize(), "Meno informazione", "Il divieto immediato di ogni progetto", "Nessun criterio"],
              ask_it.capitalize()),
            q("Su cosa avvertono gli scettici?", "What do skeptics warn about?",
              ["Il greenwashing", "Troppi bilanci", "Troppi numeri chiari", "Troppa trasparenza"],
              "Il greenwashing"),
        ])
        assert_range("B2", a["title"], a["passage"], RANGES_PT_IT)
        out.append(a)
    return out

def build_it_c1() -> List[Dict]:
    out = []
    themes = [
        ("la mobilità urbana", "urban mobility"),
        ("la comunicazione scientifica", "science communication"),
    ]
    for i in range(PER_LEVEL):
        theme_it, theme_en = themes[i % len(themes)]
        name = pick(NAMES_IT, i + 10)
        city = pick(CITIES_IT, i + 8)
        extras = long_extras_it(city, name, theme_it, theme_en, i)
        
        base_it = [
            f"Grande reportage: {theme_it} dietro le quinte a {city}",
            f"Sette di mattina alla biblioteca: cambio turno, numeri su schermi, istruzioni brevi. Chi conosce {theme_it} solo dai discorsi domenicali incontra qui la materialità di planimetrie e contratti di manutenzione.",
            f"{name} coordina da dodici anni. Descrive progressi senza pathos e strozzature senza drammatizzare. «Abbiamo bisogno di obiettivi intermedi affidabili», dice.",
            f"Con un altro attivista della società civile, appare un altro tono: diffidenza verso indicatori che nascondono costi sociali. Il reportage colloca entrambe le prospettive fianco a fianco.",
        ]
        base_en = [
            f"In-depth report: {theme_en} behind the scenes in {city}",
            f"Seven in the morning at the library: shift change, numbers on screens, brief instructions. Anyone who knows {theme_en} only from Sunday speeches meets here the materiality of schedules and maintenance contracts.",
            f"{name} has coordinated for twelve years. They describe progress without pathos and bottlenecks without dramatization. 'We need reliable interim goals,' they say.",
            f"With another civil society activist, another tone appears: distrust of indicators that hide social costs. The report places both perspectives side by side.",
        ]
        
        result = compose(base_it, base_en, extras["it"] * 3, extras["en"] * 3, 1800, 2400, i)
        a = article("C1", f"Reportage {i+1}", "CILS/CELI/PLIDA C1 · Comprensione della lettura",
                    result["native"], result["en"], [
            q("Di cosa ha bisogno il team secondo la coordinazione?", "According to coordination, what does the team need?",
              ["Obiettivi intermedi affidabili", "Solo discorsi domenicali", "Nessuna priorità", "Meno leggibilità"],
              "Obiettivi intermedi affidabili"),
            q("Di cosa diffida la società civile?", "What does civil society distrust?",
              ["Indicatori che nascondono costi sociali", "Riunioni pubbliche", "Obiettivi intermedi", "Planimetrie"],
              "Indicatori che nascondono costi sociali"),
        ])
        assert_range("C1", a["title"], a["passage"], RANGES_PT_IT)
        out.append(a)
    return out

def build_it_c2() -> List[Dict]:
    out = []
    themes = [
        ("la cultura del dubbio", "the culture of doubt", "indebolire la capacità di decidere", "undermine the ability to decide"),
        ("l'automazione del lavoro intellettuale", "automation of knowledge work", "polarizzare il mercato del lavoro", "polarize the labor market"),
    ]
    for i in range(PER_LEVEL):
        theme_it, theme_en, risk_it, risk_en = themes[i % len(themes)]
        name = pick(NAMES_IT, i + 12)
        city = pick(CITIES_IT, i + 4)
        extras = long_extras_it(city, name, theme_it, theme_en, i)
        
        base_it = [
            f"Saggio filosofico e culturale: {theme_it}",
            f"Cosa significa per una cultura coltivare il dubbio senza dissolversi in esso? Il saggio prende {theme_it} come motivo e testa il punto in cui lo scetticismo produttivo si ribalta in paralisi.",
            f"A {city} si incrociano una sera di teatro, un seminario e una manifestazione — tre spazi pubblici con regole diverse. {name} li legge come terreni di allenamento del giudizio.",
            f"Il pericolo è nominato: un relativismo eccessivo può {risk_it}. La contromossa non deve ricadere nel dogma. Da qui l'esigenza di prendere sul serio l'evidenza senza pretendere verità definitive.",
        ]
        base_en = [
            f"Philosophical and cultural essay: {theme_en}",
            f"What does it mean for a culture to cultivate doubt without dissolving into it? The essay takes {theme_en} as motif and tests where productive skepticism tips into paralysis.",
            f"In {city}, a theater evening, a seminar and a demonstration meet—three publics with different rules. {name} reads them as training grounds for judgment.",
            f"The danger is named: excessive relativism can {risk_en}. The counter-move must not fall back into dogma. Hence the demand to take evidence seriously without claiming final truths.",
        ]
        
        result = compose(base_it, base_en, extras["it"] * 5, extras["en"] * 5, 3000, 4000, i)
        a = article("C2", f"Saggio {i+1}", "CILS/CELI/PLIDA C2 · Comprensione della lettura",
                    result["native"], result["en"], [
            q("Cosa può fare un relativismo eccessivo?", "What can excessive relativism do?",
              [risk_it.capitalize(), "Forzare più dogmatismo", "Risolvere tutti i conflitti", "Sopprimere la complessità"],
              risk_it.capitalize()),
            q("Quale atteggiamento rimane?", "Which attitude remains?",
              ["Prendere sul serio l'evidenza senza verità definitive", "L'incapacità di agire come ideale", "Il dogmatismo come soluzione", "Negare la complessità"],
              "Prendere sul serio l'evidenza senza verità definitive"),
        ])
        assert_range("C2", a["title"], a["passage"], RANGES_PT_IT)
        out.append(a)
    return out

# ================= KOREAN =================

def build_ko_1() -> List[Dict]:
    out = []
    for i in range(PER_LEVEL):
        name = pick(NAMES_KO, i)
        city = pick(CITIES_KO, i + 3)
        hour = 8 + (i % 3)
        room = 10 + (i % 5)
        
        templates = [
            lambda i=i, name=name, city=city, hour=hour, room=room: article(
                "1", f"공지 {i+1}", "TOPIK 1급 · 읽기",
                f"공지 – {city} 도서관\n\n월요일에 건물은 청소와 작은 안전 작업으로 문을 닫습니다. 다음 날 {hour}시부터 다시 엽니다. 입구에 자전거를 두지 마세요. 엘리베이터 옆의 안내 지시사항을 잘 따르세요.\n\n질문이 있으면 1층 접수처 {room}호실로 가거나 교환대로 전화하세요. 간단한 안내 지도에 비상구가 표시되어 있습니다. 도서관 이용자는 시청 웹사이트에서도 자세한 요약 정보를 찾을 수 있습니다.\n\n이해해 주셔서 대단히 감사합니다. 도서관 관리부.\n\n참고를 위해 이 정보를 잘 보관하세요. 운영 시간은 예고 없이 변경될 수 있습니다. 입구에 건물 지도가 있습니다. 긴급 상황 시 표시된 번호로 전화하세요.",
                f"Notice – {city} Library\n\nMonday the building stays closed for cleaning and minor safety work. It reopens the next day from {hour}:00. Please do not leave bikes in the entrance. Follow the instructions by the lift.\n\nFor questions, go to reception, office {room}, or call the switchboard. A simple map shows emergency exits. Users of the library will also find a summary on the city website.\n\nThank you for your understanding. Library management.\n\nPlease keep this information. Hours may change without notice. A building map is available at the entrance. In an emergency, dial the number shown. Thank you.",
                [
                    q("건물이 왜 닫혀 있습니까?", "Why is the building closed?",
                      ["청소와 작업 때문에", "파티 때문에", "영원히", "이유 없이"],
                      "청소와 작업 때문에"),
                    q("어디에 질문합니까?", "Where to ask?",
                      [f"접수처 {room}호실", "외국에서만", "경찰서에서만", "아무 곳도 안 됨"],
                      f"접수처 {room}호실"),
                ]
            ),
            lambda i=i, name=name, city=city: article(
                "1", f"문자 {i+1}", "TOPIK 1급 · 읽기",
                f"{name}의 문자:\n안녕! 지하철 때문에 10분 정도 늦어요. {city} 도서관 앞에서 만나요. 빵하고 물 한 병 가져올 수 있어요? 양식 작성하려면 펜도 필요해요. 혹시 연필도 있으면 좋겠어요.\n\n먼저 도착하면 정문 근처에서 편하게 기다려요. 지하철에서 내리자마자 바로 메시지 보낼게요. 곧 봐요 그리고 정말 고마워요!\n\n몇 분 일찍 오는 게 좋아요. 신분증도 꼭 가져오세요. 도서관은 오전 9시부터 오후 7시까지 열어요. 바로 옆에 좋은 카페가 있어요. 우유나 주스도 살 수 있어요. 10번 버스가 근처에 섭니다. 건물에 엘리베이터가 있어요. 도서관은 2층이에요. 문제 있으면 언제든지 전화해요.",
                f"SMS from {name}:\nHi! I am about 10 minutes late because of the metro. We still meet at the library in {city}. Can you bring some bread and a bottle of water? We also need a pen to fill in the form.\n\nIf you arrive before me, wait near the main entrance. I will message you as soon as I get off. See you soon and thanks!\n\nBetter to come a few minutes early. Also bring your ID. The library is open from 9 to 7. There is a café next door. You can also buy milk or juice. Bus 10 stops nearby. The building has a lift. The library is on the 2nd floor. Call me if there is a problem.",
                [
                    q(f"{name}는 왜 늦습니까?", f"Why is {name} late?",
                      ["지하철 때문에", "비행기 때문에", "이유 없이", "콘서트 때문에"],
                      "지하철 때문에"),
                    q("무엇을 가져와야 합니까?", "What should one bring?",
                      ["빵과 물", "차만", "아무것도 아님", "비행기 표"],
                      "빵과 물"),
                ]
            ),
        ]
        a = templates[i % len(templates)](i, name, city)
        assert_range("1", a["title"], a["passage"], RANGES_KO)
        out.append(a)
    return out

def build_ko_2() -> List[Dict]:
    out = []
    for i in range(PER_LEVEL):
        name = pick(NAMES_KO, i + 2)
        city = pick(CITIES_KO, i + 5)
        extras = long_extras_ko(city, name, "일상생활", "everyday life", i)
        
        base_ko = [
            f"제목: 회의 변경",
            f"안녕하세요,\n\n월요일 회의를 옮겨야 합니다. 아침에 중요한 병원 방문이 있습니다. 화요일 9시 30분에 {city} 도서관에서 만날 수 있을까요? 서류를 가져가서 거기서 다 설명할게요.",
            f"새 시간이 안 맞으면 두 시간대를 제안해 주세요. 오늘 답변하겠습니다. 감사합니다.\n\n안녕히 계세요,\n{name}",
        ]
        base_en = [
            f"Subject: Rescheduling",
            f"Hello,\n\nI have to move our Monday meeting. I have an important medical visit in the morning. Can we meet on Tuesday at 9:30 at the library in {city}? I will bring the documents and explain everything there.",
            f"If the new time does not work, please suggest two slots. I will reply today. Thanks.\n\nBest regards,\n{name}",
        ]
        
        result = compose(base_ko, base_en, extras["ko"][:6], extras["en"][:6], 250, 400, i)
        a = article("2", f"이메일 {i+1}", "TOPIK 2급 · 읽기",
                    result["native"], result["en"], [
            q("글쓴이는 무엇을 원합니까?", "What does the writer want?",
              ["회의를 옮기기", "다시는 쓰지 않기", "휴가만 가기", "장소를 숨기기"],
              "회의를 옮기기"),
            q("무엇을 가져갈 것입니까?", "What will they bring?",
              ["서류", "아무것도", "커피만", "차"],
              "서류"),
        ])
        assert_range("2", a["title"], a["passage"], RANGES_KO)
        out.append(a)
    return out

def build_ko_3() -> List[Dict]:
    out = []
    topics = [
        ("재택근무", "remote work"),
        ("대중교통", "public transport"),
        ("동네 도서관", "neighborhood libraries"),
    ]
    for i in range(PER_LEVEL):
        topic_ko, topic_en = topics[i % len(topics)]
        name = pick(NAMES_KO, i + 4)
        city = pick(CITIES_KO, i + 2)
        extras = long_extras_ko(city, name, topic_ko, topic_en, i)
        
        base_ko = [
            f"블로그: 왜 {topic_ko}가 {city}를 매혹시키는가",
            f"몇 달 동안 독자들이 {topic_ko}에 대한 내 노트에 댓글을 달았다. 많은 사람들이 출퇴근 시간 단축을 칭찬한다. 다른 사람들은 자발적인 접촉 감소에 짜증을 낸다. 지난주 도서관에서 열 개의 증언을 수집했다.",
            f"{name}는 집에서 3일, 사무실에서 2일 일한다. '시간을 절약하고 더 잘 집중한다'고 그가 말한다. 동시에 커피 휴식 시간이 그립다. 이 이득과 손실의 혼합은 계속 돌아온다.",
            f"시는 도서관, 카페, 작업 테이블과 같은 공공 장소가 하이브리드 작업에 더 잘 맞을 수 있는지 확인하고 있다. 성공은 Wi-Fi, 시간, 명확한 규칙에 달려 있다.",
        ]
        base_en = [
            f"Blog: why {topic_en} fascinates {city}",
            f"For months readers have commented on my notes about {topic_en}. Many praise fewer commutes; others are annoyed by less spontaneous contact. Last week I collected ten testimonies at the library.",
            f"{name} works three days from home and two in the office. 'I save time and focus better,' they say. At the same time they miss the coffee break. This mix of gain and loss keeps returning.",
            f"The city is checking whether public places—libraries, cafés, work tables—can better serve hybrid work. Success depends on Wi-Fi, hours and clear rules.",
        ]
        
        result = compose(base_ko, base_en, extras["ko"], extras["en"], 500, 750, i)
        a = article("3", f"블로그 {i+1}", "TOPIK 3급 · 읽기",
                    result["native"], result["en"], [
            q("많은 독자가 칭찬하는 것은?", "What do many readers praise?",
              ["출퇴근 시간 단축", "세금 인상", "더 긴 여행", "Wi-Fi 없음"],
              "출퇴근 시간 단축"),
            q("텍스트의 결론은?", "What is the text's conclusion?",
              [f"{topic_ko}는 기적의 해결책이 아니다", "모든 것을 금지", "온라인에서만 살기", "도서관 폐쇄"],
              f"{topic_ko}는 기적의 해결책이 아니다"),
        ])
        assert_range("3", a["title"], a["passage"], RANGES_KO)
        out.append(a)
    return out

def build_ko_4() -> List[Dict]:
    out = []
    themes = [
        ("지속 가능한 관광", "sustainable tourism", "더 투명한 인증", "more transparent certifications"),
        ("디지털 교육", "digital education", "표적 지원 프로그램", "targeted support programs"),
    ]
    for i in range(PER_LEVEL):
        theme_ko, theme_en, ask_ko, ask_en = themes[i % len(themes)]
        name = pick(NAMES_KO, i + 6)
        city = pick(CITIES_KO, i)
        extras = long_extras_ko(city, name, theme_ko, theme_en, i)
        
        base_ko = [
            f"{theme_ko}: {city}가 결정해야 할 것",
            f"{city}에서 {theme_ko}는 부차적 주제에서 영구 토론으로 옮겨갔다. 호텔, 학교, 기업, 협회는 수치와 이야기로 논쟁한다. 도서관 근처를 산책하면 이상과 일상이 얼마나 가까운지 알 수 있다.",
            f"지지자들은 측정 가능한 진전을 인용한다. 작은 프로젝트를 조정하는 {name}는 완성된 솔루션보다 '학습 년도'에 대해 이야기한다.",
            f"회의론자들은 그린워싱에 대해 경고한다. 감독이 없으면 라벨과 슬로건은 신뢰를 파괴한다. 따라서 의회의 여러 그룹은 {ask_ko}를 요구한다.",
        ]
        base_en = [
            f"{theme_en.capitalize()}: what {city} must decide",
            f"In {city}, {theme_en} moved from a side issue to a permanent debate. Hotels, schools, businesses and associations argue with figures—and with stories. A walk near the library shows how close ideals and everyday life are.",
            f"Supporters cite measurable progress. {name}, who coordinates a small project, speaks of 'learning years' rather than finished solutions.",
            f"Skeptics warn about greenwashing. Without oversight, labels and slogans destroy trust. Several groups on the council therefore demand {ask_en}.",
        ]
        
        result = compose(base_ko, base_en, extras["ko"], extras["en"], 900, 1300, i)
        a = article("4", f"기사 {i+1}", "TOPIK 4급 · 읽기",
                    result["native"], result["en"], [
            q("의회 그룹이 요구하는 것은?", "What do council groups demand?",
              [ask_ko, "정보 감소", "모든 프로젝트의 즉각 금지", "기준 없음"],
              ask_ko),
            q("회의론자들이 경고하는 것은?", "What do skeptics warn about?",
              ["그린워싱", "너무 많은 균형", "너무 명확한 숫자", "너무 많은 투명성"],
              "그린워싱"),
        ])
        assert_range("4", a["title"], a["passage"], RANGES_KO)
        out.append(a)
    return out

def build_ko_5() -> List[Dict]:
    out = []
    themes = [
        ("도시 이동", "urban mobility"),
        ("과학 커뮤니케이션", "science communication"),
    ]
    for i in range(PER_LEVEL):
        theme_ko, theme_en = themes[i % len(themes)]
        name = pick(NAMES_KO, i + 10)
        city = pick(CITIES_KO, i + 8)
        extras = long_extras_ko(city, name, theme_ko, theme_en, i)
        
        base_ko = [
            f"심층 보고: {city}의 {theme_ko} 무대 뒤",
            f"도서관에서 아침 7시: 교대 근무, 화면의 숫자, 짧은 지시. 일요일 연설에서만 {theme_ko}를 아는 사람은 여기서 일정과 유지 계약의 물질성을 만난다.",
            f"{name}는 12년 동안 조정해 왔다. 그들은 과장 없이 진전을 설명하고 병목 현상을 극화하지 않는다. '신뢰할 수 있는 중간 목표가 필요하다'고 그들은 말한다.",
            f"다른 시민 사회 활동가와 함께 다른 톤이 나타난다. 사회적 비용을 숨기는 지표에 대한 불신. 보고서는 두 관점을 나란히 배치한다.",
        ]
        base_en = [
            f"In-depth report: {theme_en} behind the scenes in {city}",
            f"Seven in the morning at the library: shift change, numbers on screens, brief instructions. Anyone who knows {theme_en} only from Sunday speeches meets here the materiality of schedules and maintenance contracts.",
            f"{name} has coordinated for twelve years. They describe progress without pathos and bottlenecks without dramatization. 'We need reliable interim goals,' they say.",
            f"With another civil society activist, another tone appears: distrust of indicators that hide social costs. The report places both perspectives side by side.",
        ]
        
        result = compose(base_ko, base_en, extras["ko"] * 3, extras["en"] * 3, 1500, 2000, i)
        a = article("5", f"보고 {i+1}", "TOPIK 5급 · 읽기",
                    result["native"], result["en"], [
            q("조정에 따르면 팀에 필요한 것은?", "According to coordination, what does the team need?",
              ["신뢰할 수 있는 중간 목표", "일요일 연설만", "우선순위 없음", "가독성 감소"],
              "신뢰할 수 있는 중간 목표"),
            q("시민 사회가 불신하는 것은?", "What does civil society distrust?",
              ["사회적 비용을 숨기는 지표", "공개 회의", "중간 목표", "일정"],
              "사회적 비용을 숨기는 지표"),
        ])
        assert_range("5", a["title"], a["passage"], RANGES_KO)
        out.append(a)
    return out

def build_ko_6() -> List[Dict]:
    out = []
    themes = [
        ("의심 문화", "the culture of doubt", "결정 능력 약화", "undermine the ability to decide"),
        ("지식 노동의 자동화", "automation of knowledge work", "노동 시장 양극화", "polarize the labor market"),
    ]
    for i in range(PER_LEVEL):
        theme_ko, theme_en, risk_ko, risk_en = themes[i % len(themes)]
        name = pick(NAMES_KO, i + 12)
        city = pick(CITIES_KO, i + 4)
        extras = long_extras_ko(city, name, theme_ko, theme_en, i)
        
        base_ko = [
            f"철학적 문화 에세이: {theme_ko}",
            f"문화가 그 안에 녹지 않고 의심을 기르는 것은 무엇을 의미하는가? 에세이는 {theme_ko}를 모티프로 삼고 생산적 회의론이 마비로 넘어가는 지점을 테스트한다.",
            f"{city}에서 연극의 밤, 세미나, 시위가 만난다. 다른 규칙을 가진 세 개의 공공 장소. {name}는 그것들을 판단의 훈련장으로 읽는다.",
            f"위험이 명명된다. 과도한 상대주의는 {risk_ko}할 수 있다. 반대 움직임은 독단으로 되돌아가서는 안 된다. 따라서 최종 진리를 주장하지 않고 증거를 진지하게 받아들이라는 요구.",
        ]
        base_en = [
            f"Philosophical and cultural essay: {theme_en}",
            f"What does it mean for a culture to cultivate doubt without dissolving into it? The essay takes {theme_en} as motif and tests where productive skepticism tips into paralysis.",
            f"In {city}, a theater evening, a seminar and a demonstration meet—three publics with different rules. {name} reads them as training grounds for judgment.",
            f"The danger is named: excessive relativism can {risk_en}. The counter-move must not fall back into dogma. Hence the demand to take evidence seriously without claiming final truths.",
        ]
        
        result = compose(base_ko, base_en, extras["ko"] * 5, extras["en"] * 5, 2000, 2800, i)
        a = article("6", f"에세이 {i+1}", "TOPIK 6급 · 읽기",
                    result["native"], result["en"], [
            q("과도한 상대주의가 할 수 있는 것은?", "What can excessive relativism do?",
              [risk_ko, "더 많은 독단주의 강요", "모든 갈등 해결", "복잡성 억제"],
              risk_ko),
            q("남아 있는 태도는?", "Which attitude remains?",
              ["최종 진리 없이 증거를 진지하게 받아들이기", "행동 불능을 이상으로", "독단주의를 해결책으로", "복잡성 부정"],
              "최종 진리 없이 증거를 진지하게 받아들이기"),
        ])
        assert_range("6", a["title"], a["passage"], RANGES_KO)
        out.append(a)
    return out

# ================= EXPAND & WRITE =================

def expand(lang: str, passages: List[Dict], ranges: Dict) -> List[Dict]:
    items = []
    n = 0
    for passage in passages:
        if "passageEnglish" not in passage or not passage["passageEnglish"]:
            raise ValueError(f"Missing passageEnglish: {passage['title']}")
        assert_range(passage["level"], passage["title"], passage["passage"], ranges)
        
        for qi, question in enumerate(passage["questions"]):
            n += 1
            if question["answer"] not in question["options"] or len(question["options"]) != 4:
                raise ValueError(f"Bad options: {passage['title']}")
            
            items.append({
                "id": f"{lang}-article-{str(passage['level']).lower()}-{str(n).zfill(4)}-q{qi+1}",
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

def build_language(lang: str) -> None:
    if lang == "pt":
        passages = (
            build_pt_a1() + build_pt_a2() + build_pt_b1() +
            build_pt_b2() + build_pt_c1() + build_pt_c2()
        )
        ranges = RANGES_PT_IT
        out_path = ROOT / "src/data/pt/articles.json"
    elif lang == "it":
        passages = (
            build_it_a1() + build_it_a2() + build_it_b1() +
            build_it_b2() + build_it_c1() + build_it_c2()
        )
        ranges = RANGES_PT_IT
        out_path = ROOT / "src/data/it/articles.json"
    elif lang == "ko":
        passages = (
            build_ko_1() + build_ko_2() + build_ko_3() +
            build_ko_4() + build_ko_5() + build_ko_6()
        )
        ranges = RANGES_KO
        out_path = ROOT / "src/data/ko/articles.json"
    else:
        raise ValueError(f"Unknown language: {lang}")
    
    # Count passages per level
    passage_count = {}
    for p in passages:
        passage_count[p["level"]] = passage_count.get(p["level"], 0) + 1
    
    # Check we have at least PER_LEVEL per level
    levels = list(ranges.keys())
    for level in levels:
        count = passage_count.get(level, 0)
        if count < PER_LEVEL:
            raise ValueError(f"{lang} {level} has only {count} passages (need {PER_LEVEL})")
    
    items = expand(lang, passages, ranges)
    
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
    out_path.parent.mkdir(parents=True, exist_ok=True)
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(items, f, ensure_ascii=False, indent=2)
        f.write("\n")
    
    print(f"\n{lang.upper()} articles written: {out_path}")
    print(f"Passages per level: {passage_count}")
    print(f"Question items per level: {by_level}")
    print(f"Word counts (min/avg/max):")
    for level in levels:
        s = word_stats[level]
        avg = round(s["sum"] / s["n"])
        min_w, max_w = ranges[level]
        print(f"  {level} ({min_w}–{max_w}): {s['min']} / {avg} / {s['max']}")
    print(f"Total passages: {len(passages)}, items: {len(items)}")

if __name__ == "__main__":
    langs = sys.argv[1:] if len(sys.argv) > 1 else ["all"]
    if "all" in langs:
        langs = ["pt", "it", "ko"]
    
    for lang in langs:
        build_language(lang)
