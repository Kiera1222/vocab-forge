/** @typedef {{ title: string, source: string, level: string, passage: string, questions: Array<{ question: string, english?: string, options: string[], answer: string }> }} Passage */

/** @type {Record<string, Passage[]>} */
export const MORE = {
  ar: [],
  ru: [],
  la: [],
  /*
  pt: [
    {
      level: "A1",
      title: "O meu dia",
      source: "CAPLE A1 · Compreensão da leitura",
      passage:
        "Olá, chamo-me Ana. Levanto-me às sete. Tomo o pequeno-almoço e vou para o trabalho de autocarro. À tarde leio um livro. À noite janto e deito-me às onze.",
      questions: [
        {
          question: "Como vai Ana para o trabalho?",
          english: "How does Ana go to work?",
          options: ["De carro", "De autocarro", "A pé", "De comboio"],
          answer: "De autocarro",
        },
        {
          question: "O que faz à tarde?",
          english: "What does she do in the afternoon?",
          options: ["Cozinha", "Lê um livro", "Corre", "Trabalha mais"],
          answer: "Lê um livro",
        },
      ],
    },
    {
      level: "A1",
      title: "No supermercado",
      source: "CAPLE A1 · Compreensão da leitura",
      passage:
        "Hoje o Pedro vai ao supermercado. Precisa de leite, pão e maçãs. Paga com cartão e leva o saco para casa.",
      questions: [
        {
          question: "O que o Pedro não precisa?",
          english: "What does Pedro not need?",
          options: ["Leite", "Pão", "Maçãs", "Queijo"],
          answer: "Queijo",
        },
        {
          question: "Como paga?",
          english: "How does he pay?",
          options: ["Em dinheiro", "Com cartão", "Com cheque", "Online"],
          answer: "Com cartão",
        },
      ],
    },
    {
      level: "A2",
      title: "Fim de semana no Porto",
      source: "CAPLE A2 · Compreensão da leitura",
      passage:
        "No fim de semana passado estive no Porto com a minha irmã. No sábado visitámos um museu. No domingo choveu, por isso fomos ao cinema. À noite voltámos de comboio.",
      questions: [
        {
          question: "Porque foram ao cinema no domingo?",
          english: "Why did they go to the cinema on Sunday?",
          options: [
            "Porque era grátis",
            "Porque choveu",
            "Porque tinham convites",
            "Porque o museu estava fechado",
          ],
          answer: "Porque choveu",
        },
        {
          question: "Como voltaram para casa?",
          english: "How did they return home?",
          options: ["De autocarro", "De carro", "De comboio", "A pé"],
          answer: "De comboio",
        },
      ],
    },
    {
      level: "A2",
      title: "Aula de desporto",
      source: "CAPLE A2 · Compreensão da leitura",
      passage:
        "Desde janeiro vou ao ginásio duas vezes por semana. No início estava cansado, mas agora sinto-me melhor. Na próxima semana quero experimentar ioga.",
      questions: [
        {
          question: "Com que frequência vai ao ginásio?",
          english: "How often does he go to the gym?",
          options: ["Uma vez", "Duas vezes por semana", "Todos os dias", "Só ao sábado"],
          answer: "Duas vezes por semana",
        },
        {
          question: "O que quer experimentar?",
          english: "What does he want to try?",
          options: ["Natação", "Ioga", "Futebol", "Dança"],
          answer: "Ioga",
        },
      ],
    },
    {
      level: "B1",
      title: "Teletrabalho",
      source: "CAPLE B1 · Compreensão da leitura",
      passage:
        "Cada vez mais empresas permitem trabalhar em casa. Isso reduz o stress das deslocações, mas algumas pessoas sentem falta do contacto com os colegas. Os especialistas recomendam um modelo híbrido.",
      questions: [
        {
          question: "Que desvantagem é referida?",
          english: "Which disadvantage is mentioned?",
          options: [
            "Salários mais baixos",
            "Menos contacto com colegas",
            "Horários mais longos",
            "Internet lenta",
          ],
          answer: "Menos contacto com colegas",
        },
        {
          question: "O que recomendam os especialistas?",
          english: "What do experts recommend?",
          options: ["Só escritório", "Só casa", "Um modelo híbrido", "Menos reuniões"],
          answer: "Um modelo híbrido",
        },
      ],
    },
    {
      level: "B1",
      title: "Biblioteca municipal",
      source: "CAPLE B1 · Compreensão da leitura",
      passage:
        "A biblioteca abre de segunda a sexta das 9 às 19 e ao sábado das 10 às 14. Os sócios podem levar até dez livros por três semanas. No próximo mês começa um ciclo de leituras para jovens.",
      questions: [
        {
          question: "Horário de sábado?",
          english: "Saturday hours?",
          options: ["9–19", "10–14", "Fechado", "14–18"],
          answer: "10–14",
        },
        {
          question: "O que começa no próximo mês?",
          english: "What starts next month?",
          options: [
            "Obras",
            "Um ciclo de leituras para jovens",
            "Um curso de informática",
            "Uma feira",
          ],
          answer: "Um ciclo de leituras para jovens",
        },
      ],
    },
    {
      level: "B2",
      title: "Turismo sustentável",
      source: "CAPLE B2 · Compreensão da leitura",
      passage:
        "O turismo sustentável cresce em todo o mundo. Os viajantes querem apoiar negócios locais e proteger o ambiente. No entanto, a etiqueta «sustentável» às vezes é só marketing. Pedem-se certificações mais transparentes.",
      questions: [
        {
          question: "O que se pede?",
          english: "What is requested?",
          options: [
            "Mais publicidade",
            "Certificações mais transparentes",
            "Voos grátis",
            "Menos hotéis",
          ],
          answer: "Certificações mais transparentes",
        },
        {
          question: "Que problema é apontado?",
          english: "What problem is pointed out?",
          options: [
            "Falta de turistas",
            "Uso de «sustentável» como marketing",
            "Museus fechados",
            "Preços demasiado baixos",
          ],
          answer: "Uso de «sustentável» como marketing",
        },
      ],
    },
    {
      level: "B2",
      title: "Educação digital",
      source: "CAPLE B2 · Compreensão da leitura",
      passage:
        "A digitalização muda as salas de aula. As plataformas permitem uma aprendizagem mais pessoal, mas também há problemas de concentração e uma lacuna digital. Discutem-se programas de apoio.",
      questions: [
        {
          question: "Que problemas são citados?",
          english: "Which problems are cited?",
          options: [
            "Só falta de professores",
            "Concentração e lacuna digital",
            "Refeições caras",
            "Férias curtas",
          ],
          answer: "Concentração e lacuna digital",
        },
        {
          question: "Do que se discute?",
          english: "What is being discussed?",
          options: ["Uniformes", "Programas de apoio", "Notas mais duras", "Fechar escolas"],
          answer: "Programas de apoio",
        },
      ],
    },
    {
      level: "C1",
      title: "Mobilidade urbana",
      source: "CAPLE C1 · Compreensão da leitura",
      passage:
        "Perante o trânsito crescente, as cidades investem em mobilidade multimodal: partilha de carro, ciclovias e transportes públicos acessíveis. Estudos mostram que infraestrutura e incentivos juntos funcionam melhor do que proibições isoladas. As reformas encontram resistência quando privilégios são questionados.",
      questions: [
        {
          question: "O que é mais eficaz segundo os estudos?",
          english: "What is more effective according to studies?",
          options: [
            "Só proibições",
            "Infraestrutura e incentivos combinados",
            "Mais publicidade",
            "Só subir o combustível",
          ],
          answer: "Infraestrutura e incentivos combinados",
        },
        {
          question: "Porque há resistência?",
          english: "Why is there resistance?",
          options: [
            "Custo baixo",
            "Privilégios são questionados",
            "Falta de estudos",
            "Demasiadas bicicletas",
          ],
          answer: "Privilégios são questionados",
        },
      ],
    },
    {
      level: "C1",
      title: "Ciência e média",
      source: "CAPLE C1 · Compreensão da leitura",
      passage:
        "Comunicar a ciência com clareza é essencial. As redes aceleram a difusão, mas também a simplificação e a desinformação. Sociedades científicas pedem padrões de qualidade e cooperação com jornalistas sem perder rigor.",
      questions: [
        {
          question: "Que risco se associa às redes?",
          english: "Which risk is associated with networks?",
          options: [
            "Difusão lenta",
            "Simplificação e desinformação",
            "Custos de impressão",
            "Menos leitores",
          ],
          answer: "Simplificação e desinformação",
        },
        {
          question: "O que pedem as sociedades científicas?",
          english: "What do scientific societies ask for?",
          options: [
            "Menos publicações",
            "Padrões e cooperação com jornalistas",
            "Proibir redes",
            "Só relatórios internos",
          ],
          answer: "Padrões e cooperação com jornalistas",
        },
      ],
    },
    {
      level: "C2",
      title: "Cultura da dúvida",
      source: "CAPLE C2 · Compreensão da leitura",
      passage:
        "Nas democracias, a dúvida protege do dogmatismo. Um relativismo extremo pode, contudo, enfraquecer a capacidade de decidir. O texto defende levar a evidência a sério sem exigir verdades definitivas.",
      questions: [
        {
          question: "O que pode causar o relativismo extremo?",
          english: "What can extreme relativism cause?",
          options: [
            "Mais dogmatismo",
            "Enfraquecer a capacidade de decidir",
            "Mais investigação",
            "Consenso forçado",
          ],
          answer: "Enfraquecer a capacidade de decidir",
        },
        {
          question: "Que atitude é recomendada?",
          english: "Which attitude is recommended?",
          options: [
            "Certeza absoluta",
            "Relativismo total",
            "Levar a evidência a sério sem verdades definitivas",
            "Evitar a dúvida",
          ],
          answer: "Levar a evidência a sério sem verdades definitivas",
        },
      ],
    },
    {
      level: "C2",
      title: "Trabalho e automatização",
      source: "CAPLE C2 · Compreensão da leitura",
      passage:
        "A automatização transforma também profissões do conhecimento. Os otimistas esperam produtividade; os céticos sublinham desigualdade e polarização. O decisivo será adaptar a tempo a formação contínua.",
      questions: [
        {
          question: "O que será decisivo?",
          english: "What will be decisive?",
          options: [
            "Baixar impostos",
            "Adaptar a formação contínua",
            "Proibir a automatização",
            "Alargar o horário",
          ],
          answer: "Adaptar a formação contínua",
        },
        {
          question: "O que sublinham os céticos?",
          english: "What do skeptics emphasize?",
          options: [
            "Só produtividade",
            "Desigualdade e polarização",
            "Mais lazer",
            "Menos tecnologia",
          ],
          answer: "Desigualdade e polarização",
        },
      ],
    },
  ], */
  /*
  it: [
    {
      level: "A1",
      title: "La mia giornata",
      source: "CILS A1 · Comprensione della lettura",
      passage:
        "Ciao, mi chiamo Giulia. Mi alzo alle sette. Faccio colazione e vado al lavoro in autobus. Nel pomeriggio leggo un libro. Alla sera ceno e vado a letto alle undici.",
      questions: [
        {
          question: "Come va Giulia al lavoro?",
          english: "How does Giulia go to work?",
          options: ["In macchina", "In autobus", "A piedi", "In treno"],
          answer: "In autobus",
        },
        {
          question: "Cosa fa nel pomeriggio?",
          english: "What does she do in the afternoon?",
          options: ["Cucina", "Legge un libro", "Corre", "Lavora di più"],
          answer: "Legge un libro",
        },
      ],
    },
    {
      level: "A1",
      title: "Al supermercato",
      source: "CILS A1 · Comprensione della lettura",
      passage:
        "Oggi Marco va al supermercato. Serve latte, pane e mele. Paga con la carta e porta la borsa a casa.",
      questions: [
        {
          question: "Cosa non serve a Marco?",
          english: "What does Marco not need?",
          options: ["Latte", "Pane", "Mele", "Formaggio"],
          answer: "Formaggio",
        },
        {
          question: "Come paga?",
          english: "How does he pay?",
          options: ["In contanti", "Con la carta", "Con assegno", "Online"],
          answer: "Con la carta",
        },
      ],
    },
    {
      level: "A2",
      title: "Weekend a Roma",
      source: "CILS A2 · Comprensione della lettura",
      passage:
        "Il weekend scorso sono stato a Roma con mia sorella. Sabato abbiamo visitato un museo. Domenica ha piovuto, quindi siamo andati al cinema. La sera siamo tornati a casa in treno.",
      questions: [
        {
          question: "Perché sono andati al cinema domenica?",
          english: "Why did they go to the cinema on Sunday?",
          options: [
            "Perché era gratis",
            "Perché ha piovuto",
            "Perché avevano biglietti",
            "Perché il museo era chiuso",
          ],
          answer: "Perché ha piovuto",
        },
        {
          question: "Come sono tornati a casa?",
          english: "How did they return home?",
          options: ["In bus", "In macchina", "In treno", "A piedi"],
          answer: "In treno",
        },
      ],
    },
    {
      level: "A2",
      title: "Corso di sport",
      source: "CILS A2 · Comprensione della lettura",
      passage:
        "Da gennaio vado in palestra due volte a settimana. All'inizio ero stanco, ma ora mi sento meglio. La prossima settimana voglio provare lo yoga.",
      questions: [
        {
          question: "Quante volte va in palestra?",
          english: "How often does he go to the gym?",
          options: ["Una volta", "Due volte a settimana", "Ogni giorno", "Solo il sabato"],
          answer: "Due volte a settimana",
        },
        {
          question: "Cosa vuole provare?",
          english: "What does he want to try?",
          options: ["Nuoto", "Yoga", "Calcio", "Danza"],
          answer: "Yoga",
        },
      ],
    },
    {
      level: "B1",
      title: "Smart working",
      source: "CILS B1 · Comprensione della lettura",
      passage:
        "Sempre più aziende permettono di lavorare da casa. Questo riduce lo stress del tragitto, ma ad alcuni manca il contatto con i colleghi. Gli esperti consigliano un modello ibrido.",
      questions: [
        {
          question: "Quale svantaggio è citato?",
          english: "Which disadvantage is mentioned?",
          options: [
            "Stipendi più bassi",
            "Meno contatto con i colleghi",
            "Orari più lunghi",
            "Internet lento",
          ],
          answer: "Meno contatto con i colleghi",
        },
        {
          question: "Cosa consigliano gli esperti?",
          english: "What do experts recommend?",
          options: ["Solo ufficio", "Solo casa", "Un modello ibrido", "Meno riunioni"],
          answer: "Un modello ibrido",
        },
      ],
    },
    {
      level: "B1",
      title: "Biblioteca comunale",
      source: "CILS B1 · Comprensione della lettura",
      passage:
        "La biblioteca è aperta dal lunedì al venerdì dalle 9 alle 19 e il sabato dalle 10 alle 14. I soci possono prendere fino a dieci libri per tre settimane. Il mese prossimo inizia un ciclo di letture per ragazzi.",
      questions: [
        {
          question: "Orari del sabato?",
          english: "Saturday hours?",
          options: ["9–19", "10–14", "Chiuso", "14–18"],
          answer: "10–14",
        },
        {
          question: "Cosa inizia il mese prossimo?",
          english: "What starts next month?",
          options: [
            "Lavori",
            "Un ciclo di letture per ragazzi",
            "Un corso di informatica",
            "Un mercato",
          ],
          answer: "Un ciclo di letture per ragazzi",
        },
      ],
    },
    {
      level: "B2",
      title: "Turismo sostenibile",
      source: "CILS B2 · Comprensione della lettura",
      passage:
        "Il turismo sostenibile cresce in tutto il mondo. I viaggiatori vogliono sostenere attività locali e proteggere l'ambiente. Tuttavia l'etichetta «sostenibile» a volte è solo marketing. Si chiedono certificazioni più trasparenti.",
      questions: [
        {
          question: "Cosa si chiede?",
          english: "What is requested?",
          options: [
            "Più pubblicità",
            "Certificazioni più trasparenti",
            "Voli gratis",
            "Meno hotel",
          ],
          answer: "Certificazioni più trasparenti",
        },
        {
          question: "Quale problema è evidenziato?",
          english: "What problem is highlighted?",
          options: [
            "Mancanza di turisti",
            "Uso di «sostenibile» come marketing",
            "Musei chiusi",
            "Prezzi troppo bassi",
          ],
          answer: "Uso di «sostenibile» come marketing",
        },
      ],
    },
    {
      level: "B2",
      title: "Scuola digitale",
      source: "CILS B2 · Comprensione della lettura",
      passage:
        "La digitalizzazione cambia le aule. Le piattaforme permettono un apprendimento più personale, ma ci sono anche problemi di concentrazione e un divario digitale. Si discutono programmi di sostegno.",
      questions: [
        {
          question: "Quali problemi sono citati?",
          english: "Which problems are cited?",
          options: [
            "Solo mancanza di insegnanti",
            "Concentrazione e divario digitale",
            "Mense care",
            "Vacanze corte",
          ],
          answer: "Concentrazione e divario digitale",
        },
        {
          question: "Di cosa si discute?",
          english: "What is being discussed?",
          options: ["Uniformi", "Programmi di sostegno", "Voti più severi", "Chiudere le scuole"],
          answer: "Programmi di sostegno",
        },
      ],
    },
    {
      level: "C1",
      title: "Mobilità urbana",
      source: "CILS C1 · Comprensione della lettura",
      passage:
        "Di fronte al traffico crescente, le città puntano sulla mobilità multimodale: car sharing, piste ciclabili e mezzi pubblici accessibili. Gli studi mostrano che infrastrutture e incentivi insieme funzionano meglio dei soli divieti. Le riforme incontrano resistenze quando i privilegi vengono messi in discussione.",
      questions: [
        {
          question: "Cosa è più efficace secondo gli studi?",
          english: "What is more effective according to studies?",
          options: [
            "Solo divieti",
            "Infrastrutture e incentivi combinati",
            "Più pubblicità",
            "Solo alzare il carburante",
          ],
          answer: "Infrastrutture e incentivi combinati",
        },
        {
          question: "Perché ci sono resistenze?",
          english: "Why is there resistance?",
          options: [
            "Costo basso",
            "I privilegi vengono messi in discussione",
            "Mancanza di studi",
            "Troppe bici",
          ],
          answer: "I privilegi vengono messi in discussione",
        },
      ],
    },
    {
      level: "C1",
      title: "Scienza e media",
      source: "CILS C1 · Comprensione della lettura",
      passage:
        "Comunicare la scienza con chiarezza è essenziale. I social accelerano la diffusione, ma anche semplificazione e disinformazione. Le società scientifiche chiedono standard di qualità e collaborazione con i giornalisti senza perdere rigorosità.",
      questions: [
        {
          question: "Quale rischio è legato ai social?",
          english: "Which risk is linked to social media?",
          options: [
            "Diffusione lenta",
            "Semplificazione e disinformazione",
            "Costi di stampa",
            "Meno lettori",
          ],
          answer: "Semplificazione e disinformazione",
        },
        {
          question: "Cosa chiedono le società scientifiche?",
          english: "What do scientific societies ask for?",
          options: [
            "Meno pubblicazioni",
            "Standard e collaborazione con i giornalisti",
            "Vietare i social",
            "Solo report interni",
          ],
          answer: "Standard e collaborazione con i giornalisti",
        },
      ],
    },
    {
      level: "C2",
      title: "Cultura del dubbio",
      source: "CILS C2 · Comprensione della lettura",
      passage:
        "Nelle democrazie il dubbio protegge dal dogmatismo. Un relativismo eccessivo può però indebolire la capacità di decidere. Il testo sostiene di prendere sul serio l'evidenza senza pretendere verità definitive.",
      questions: [
        {
          question: "Cosa può causare il relativismo eccessivo?",
          english: "What can excessive relativism cause?",
          options: [
            "Più dogmatismo",
            "Indebolire la capacità di decidere",
            "Più ricerca",
            "Consenso forzato",
          ],
          answer: "Indebolire la capacità di decidere",
        },
        {
          question: "Quale atteggiamento è consigliato?",
          english: "Which attitude is recommended?",
          options: [
            "Certezza assoluta",
            "Relativismo totale",
            "Prendere sul serio l'evidenza senza verità definitive",
            "Evitare il dubbio",
          ],
          answer: "Prendere sul serio l'evidenza senza verità definitive",
        },
      ],
    },
    {
      level: "C2",
      title: "Lavoro e automazione",
      source: "CILS C2 · Comprensione della lettura",
      passage:
        "L'automazione trasforma anche le professioni della conoscenza. Gli ottimisti si attendono produttività; gli scettici sottolineano disuguaglianza e polarizzazione. Sarà decisivo adattare in tempo la formazione continua.",
      questions: [
        {
          question: "Cosa sarà decisivo?",
          english: "What will be decisive?",
          options: [
            "Abbassare le tasse",
            "Adattare la formazione continua",
            "Vietare l'automazione",
            "Allungare l'orario",
          ],
          answer: "Adattare la formazione continua",
        },
        {
          question: "Cosa sottolineano gli scettici?",
          english: "What do skeptics emphasize?",
          options: [
            "Solo produttività",
            "Disuguaglianza e polarizzazione",
            "Più tempo libero",
            "Meno tecnologia",
          ],
          answer: "Disuguaglianza e polarizzazione",
        },
      ],
    },
  ], */
};
