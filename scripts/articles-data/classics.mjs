/** @typedef {{ title: string, source: string, level: string, passage: string, questions: Array<{ question: string, english?: string, options: string[], answer: string }> }} Passage */

/** @type {Record<string, Passage[]>} */
export const CLASSICS = {
  ar: [
    {
      level: "A1",
      title: "يومي",
      source: "ALPT A1 · القراءة",
      passage:
        "مرحباً، اسمي سارة. أستيقظ في الساعة السابعة. أتناول الإفطار وأذهب إلى العمل بالحافلة. في المساء أقرأ كتاباً وأنام في الحادية عشرة.",
      questions: [
        {
          question: "كيف تذهب سارة إلى العمل؟",
          english: "How does Sara go to work?",
          options: ["بالسيارة", "بالحافلة", "مشياً", "بالقطار"],
          answer: "بالحافلة",
        },
        {
          question: "ماذا تفعل في المساء؟",
          english: "What does she do in the evening?",
          options: ["تطبخ", "تقرأ كتاباً", "تلعب كرة القدم", "تعمل أكثر"],
          answer: "تقرأ كتاباً",
        },
      ],
    },
    {
      level: "A1",
      title: "في السوبرماركت",
      source: "ALPT A1 · القراءة",
      passage:
        "اليوم يذهب أحمد إلى السوبرماركت. يحتاج إلى حليب وخبز وتفاح. يدفع بالبطاقة ثم يعود إلى البيت.",
      questions: [
        {
          question: "ماذا لا يحتاج أحمد؟",
          english: "What does Ahmad not need?",
          options: ["حليب", "خبز", "تفاح", "جبن"],
          answer: "جبن",
        },
        {
          question: "كيف يدفع؟",
          english: "How does he pay?",
          options: ["نقداً", "بالبطاقة", "بشيك", "عبر الإنترنت"],
          answer: "بالبطاقة",
        },
      ],
    },
    {
      level: "A2",
      title: "عطلة نهاية الأسبوع",
      source: "ALPT A2 · القراءة",
      passage:
        "في نهاية الأسبوع الماضي ذهبت مع أخي إلى المدينة. يوم السبت زرنا متحفاً. يوم الأحد أمطرت السماء فذهبنا إلى السينما. في المساء عدنا بالقطار.",
      questions: [
        {
          question: "لماذا ذهبا إلى السينما يوم الأحد؟",
          english: "Why did they go to the cinema on Sunday?",
          options: [
            "لأن التذاكر رخيصة",
            "لأنها أمطرت",
            "لأن عندهما موعداً",
            "لأن المتحف مغلق",
          ],
          answer: "لأنها أمطرت",
        },
        {
          question: "كيف عادا إلى البيت؟",
          english: "How did they return home?",
          options: ["بالحافلة", "بالسيارة", "بالقطار", "مشياً"],
          answer: "بالقطار",
        },
      ],
    },
    {
      level: "A2",
      title: "نادي الرياضة",
      source: "ALPT A2 · القراءة",
      passage:
        "منذ يناير أذهب إلى النادي مرتين في الأسبوع. في البداية كنت متعباً، لكنني الآن أشعر بتحسن. الأسبوع القادم أريد تجربة اليوغا.",
      questions: [
        {
          question: "كم مرة يذهب إلى النادي؟",
          english: "How often does he go to the club?",
          options: ["مرة", "مرتين في الأسبوع", "كل يوم", "في العطلة فقط"],
          answer: "مرتين في الأسبوع",
        },
        {
          question: "ماذا يريد أن يجرب؟",
          english: "What does he want to try?",
          options: ["السباحة", "اليوغا", "كرة القدم", "الرقص"],
          answer: "اليوغا",
        },
      ],
    },
    {
      level: "B1",
      title: "العمل من المنزل",
      source: "ALPT B1 · القراءة",
      passage:
        "تسمح شركات كثيرة بالعمل من المنزل. يقلل ذلك ضغط التنقل، لكن بعض الموظفين يفتقدون التواصل مع الزملاء. ينصح الخبراء بنموذج مختلط.",
      questions: [
        {
          question: "ما العيب المذكور؟",
          english: "Which drawback is mentioned?",
          options: [
            "رواتب أقل",
            "تواصل أقل مع الزملاء",
            "ساعات أطول",
            "إنترنت بطيء",
          ],
          answer: "تواصل أقل مع الزملاء",
        },
        {
          question: "بماذا ينصح الخبراء؟",
          english: "What do experts recommend?",
          options: ["المكتب فقط", "المنزل فقط", "نموذج مختلط", "اجتماعات أقل"],
          answer: "نموذج مختلط",
        },
      ],
    },
    {
      level: "B1",
      title: "المكتبة العامة",
      source: "ALPT B1 · القراءة",
      passage:
        "تفتح المكتبة من الاثنين إلى الجمعة من التاسعة إلى السابعة، ويوم السبت من العاشرة إلى الثانية. يمكن للأعضاء استعارة حتى عشرة كتب لمدة ثلاثة أسابيع. الشهر القادم تبدأ سلسلة قراءات للشباب.",
      questions: [
        {
          question: "ما أوقات السبت؟",
          english: "Saturday hours?",
          options: ["9–19", "10–14", "مغلقة", "14–18"],
          answer: "10–14",
        },
        {
          question: "ماذا يبدأ الشهر القادم؟",
          english: "What starts next month?",
          options: [
            "أعمال ترميم",
            "سلسلة قراءات للشباب",
            "دورة حاسوب",
            "سوق",
          ],
          answer: "سلسلة قراءات للشباب",
        },
      ],
    },
    {
      level: "B2",
      title: "السياحة المستدامة",
      source: "ALPT B2 · القراءة",
      passage:
        "تنمو السياحة المستدامة عالمياً. يريد المسافرون دعم الأعمال المحلية وحماية البيئة. لكن وصف «مستدام» يُستخدم أحياناً للتسويق فقط، لذا تُطلب شهادات أكثر شفافية.",
      questions: [
        {
          question: "ما المطلوب؟",
          english: "What is requested?",
          options: [
            "مزيد من الإعلانات",
            "شهادات أكثر شفافية",
            "تذاكر طيران مجانية",
            "فنادق أقل",
          ],
          answer: "شهادات أكثر شفافية",
        },
        {
          question: "ما المشكلة المذكورة؟",
          english: "What problem is mentioned?",
          options: [
            "نقص السياح",
            "استخدام «مستدام» للتسويق",
            "إغلاق المتاحف",
            "أسعار منخفضة جداً",
          ],
          answer: "استخدام «مستدام» للتسويق",
        },
      ],
    },
    {
      level: "B2",
      title: "التعليم الرقمي",
      source: "ALPT B2 · القراءة",
      passage:
        "يغيّر التحول الرقمي الصفوف الدراسية. تتيح المنصات تعلماً أكثر فردية، لكن هناك أيضاً مشكلات في التركيز وفجوة رقمية. يناقش المسؤولون برامج دعم.",
      questions: [
        {
          question: "ما المشكلات المذكورة؟",
          english: "Which problems are mentioned?",
          options: [
            "نقص المعلمين فقط",
            "التركيز والفجوة الرقمية",
            "وجبات غالية",
            "عطلات قصيرة",
          ],
          answer: "التركيز والفجوة الرقمية",
        },
        {
          question: "عمّ يُناقش؟",
          english: "What is being discussed?",
          options: ["الزي المدرسي", "برامج الدعم", "درجات أشد", "إغلاق المدارس"],
          answer: "برامج الدعم",
        },
      ],
    },
    {
      level: "C1",
      title: "تنقل المدن",
      source: "ALPT C1 · القراءة",
      passage:
        "أمام ازدحام المرور، تعتمد المدن حلولاً متعددة الأنماط: مشاركة السيارات ومسارات الدراجات ونقل عام ميسور. تشير الدراسات إلى أن البنية التحتية والحوافز معاً أنجع من الحظر وحده. تواجه الإصلاحات مقاومة عندما تُمسّ الامتيازات.",
      questions: [
        {
          question: "ما الأكثر فعالية حسب الدراسات؟",
          english: "What is most effective according to studies?",
          options: [
            "الحظر وحده",
            "البنية التحتية والحوافز معاً",
            "المزيد من الإعلان",
            "رفع سعر الوقود وحده",
          ],
          answer: "البنية التحتية والحوافز معاً",
        },
        {
          question: "لماذا توجد مقاومة؟",
          english: "Why is there resistance?",
          options: [
            "تكلفة منخفضة",
            "لأن الامتيازات تُمسّ",
            "غياب الدراسات",
            "كثرة الدراجات",
          ],
          answer: "لأن الامتيازات تُمسّ",
        },
      ],
    },
    {
      level: "C1",
      title: "العلم والإعلام",
      source: "ALPT C1 · القراءة",
      passage:
        "توضيح نتائج البحث بوضوح مهارة أساسية. تسرّع الشبكات الانتشار لكنها قد تبسّط المعلومات وتنشر الخطأ. تطالب الجمعيات العلمية بمعايير جودة والتعاون مع الصحفيين دون التخلي عن الدقة.",
      questions: [
        {
          question: "ما خطر الشبكات؟",
          english: "What risk do networks pose?",
          options: [
            "انتشار بطيء",
            "التبسيط والمعلومات الخاطئة",
            "تكاليف الطباعة",
            "قلة القراء",
          ],
          answer: "التبسيط والمعلومات الخاطئة",
        },
        {
          question: "ماذا تطلب الجمعيات العلمية؟",
          english: "What do scientific societies ask for?",
          options: [
            "منشورات أقل",
            "معايير والتعاون مع الصحفيين",
            "حظر الشبكات",
            "تقارير داخلية فقط",
          ],
          answer: "معايير والتعاون مع الصحفيين",
        },
      ],
    },
    {
      level: "C2",
      title: "ثقافة الشك",
      source: "ALPT C2 · القراءة",
      passage:
        "في الديمقراطيات يحمي الشك من الجزم. لكن النسبية المفرطة قد تضعف القدرة على القرار. يدعو النص إلى أخذ الدليل بجدية دون ادعاء حقائق نهائية.",
      questions: [
        {
          question: "ماذا قد تسبب النسبية المفرطة؟",
          english: "What can excessive relativism cause?",
          options: [
            "مزيد من الجزم",
            "إضعاف القدرة على القرار",
            "مزيد من البحث",
            "إجماعاً قسرياً",
          ],
          answer: "إضعاف القدرة على القرار",
        },
        {
          question: "ما الموقف الموصى به؟",
          english: "Which attitude is recommended?",
          options: [
            "يقين مطلق",
            "نسبية تامة",
            "أخذ الدليل بجدية دون حقائق نهائية",
            "تجنب الشك",
          ],
          answer: "أخذ الدليل بجدية دون حقائق نهائية",
        },
      ],
    },
    {
      level: "C2",
      title: "العمل والأتمتة",
      source: "ALPT C2 · القراءة",
      passage:
        "تغير الأتمتة أيضاً المهن المعرفية. يتوقع المتفائلون إنتاجية أعلى، بينما يؤكد المتشككون على عدم المساواة والاستقطاب. الأمر الحاسم هو تكييف منظومة التدريب المستمر بسرعة كافية.",
      questions: [
        {
          question: "ما الأمر الحاسم؟",
          english: "What is decisive?",
          options: [
            "خفض الضرائب",
            "تكييف التدريب المستمر",
            "حظر الأتمتة",
            "إطالة ساعات العمل",
          ],
          answer: "تكييف التدريب المستمر",
        },
        {
          question: "علامَ يؤكد المتشككون؟",
          english: "What do skeptics emphasize?",
          options: [
            "الإنتاجية فقط",
            "عدم المساواة والاستقطاب",
            "مزيد من الفراغ",
            "تكنولوجيا أقل",
          ],
          answer: "عدم المساواة والاستقطاب",
        },
      ],
    },
  ],
  la: [
    {
      level: "A1",
      title: "Dies meus",
      source: "LatinCert A1 · Lectio",
      passage:
        "Salve! Nomen mihi est Marcus. Septima hora surgo. Panem et aquam sumo. Ad scholam ambulo. Vespere librum lego et undecima hora dormio.",
      questions: [
        {
          question: "Quomodo Marcus ad scholam it?",
          english: "How does Marcus go to school?",
          options: ["Curru", "Pedibus", "Nave", "Equo"],
          answer: "Pedibus",
        },
        {
          question: "Quid vespere facit?",
          english: "What does he do in the evening?",
          options: ["Coquit", "Librum legit", "Ludit", "Laborat"],
          answer: "Librum legit",
        },
      ],
    },
    {
      level: "A1",
      title: "In foro",
      source: "LatinCert A1 · Lectio",
      passage:
        "Hodie Lucius ad forum it. Lac, panem et mala emit. Pecunia numerata solvit. Deinde domum redit.",
      questions: [
        {
          question: "Quid Lucius non emit?",
          english: "What does Lucius not buy?",
          options: ["Lac", "Panem", "Mala", "Caseum"],
          answer: "Caseum",
        },
        {
          question: "Quomodo solvit?",
          english: "How does he pay?",
          options: ["Pecunia numerata", "Charta", "Cheque", "Per retia"],
          answer: "Pecunia numerata",
        },
      ],
    },
    {
      level: "A2",
      title: "Romae",
      source: "LatinCert A2 · Lectio",
      passage:
        "Priore hebdomade cum sorore Romae fui. Sabbato museum visitavimus. Die Solis pluit; itaque ad theatrum ivimus. Vespere trenó domum rediimus.",
      questions: [
        {
          question: "Cur die Solis ad theatrum iverunt?",
          english: "Why did they go to the theatre on Sunday?",
          options: [
            "Quia tesserae baratae erant",
            "Quia pluit",
            "Quia amicos convenire volebant",
            "Quia museum clausum erat",
          ],
          answer: "Quia pluit",
        },
        {
          question: "Quomodo domum redierunt?",
          english: "How did they return home?",
          options: ["Autobusi", "Curru", "Trenó", "Pedibus"],
          answer: "Trenó",
        },
      ],
    },
    {
      level: "A2",
      title: "Exercitatio",
      source: "LatinCert A2 · Lectio",
      passage:
        "Ab Ianuario bis in hebdomada gymnasium frequento. Primis diebus fessus eram, nunc melius me habeo. Proxima hebdomada yoga temptare volo.",
      questions: [
        {
          question: "Quotiens gymnasium frequentat?",
          english: "How often does he go to the gym?",
          options: ["Semel", "Bis in hebdomada", "Cotidie", "Tantum sabbato"],
          answer: "Bis in hebdomada",
        },
        {
          question: "Quid temptare vult?",
          english: "What does he want to try?",
          options: ["Natationem", "Yoga", "Pediludium", "Saltationem"],
          answer: "Yoga",
        },
      ],
    },
    {
      level: "B1",
      title: "Labor domi",
      source: "LatinCert B1 · Lectio",
      passage:
        "Plures societates laborare domi permittunt. Iter minus onerosum est, sed nonnulli colloquia cum collegis desiderant. Periti rationem mixtam suadent.",
      questions: [
        {
          question: "Quod incommodum memoratur?",
          english: "Which drawback is mentioned?",
          options: [
            "Minores mercedes",
            "Minus colloquiorum cum collegis",
            "Longiores horae",
            "Tardum interrete",
          ],
          answer: "Minus colloquiorum cum collegis",
        },
        {
          question: "Quid periti suadent?",
          english: "What do experts recommend?",
          options: ["Tantum officium", "Tantum domum", "Rationem mixtam", "Pauciora colloquia"],
          answer: "Rationem mixtam",
        },
      ],
    },
    {
      level: "B1",
      title: "Bibliotheca",
      source: "LatinCert B1 · Lectio",
      passage:
        "Bibliotheca a Lunae die ad Veneris diem ab hora nona ad undevicesimam patet, Sabbato ab decima ad quartam decimam. Socii usque ad decem libros per tres hebdomadas mutuari possunt. Proximo mense circulus lectionum iuvenibus incipiet.",
      questions: [
        {
          question: "Quae horae Sabbato?",
          english: "Saturday hours?",
          options: ["9–19", "10–14", "Clausa", "14–18"],
          answer: "10–14",
        },
        {
          question: "Quid proximo mense incipit?",
          english: "What starts next month?",
          options: [
            "Refectio",
            "Circulus lectionum iuvenibus",
            "Cursus computatorius",
            "Nundinae",
          ],
          answer: "Circulus lectionum iuvenibus",
        },
      ],
    },
    {
      level: "B2",
      title: "Peregrinatio sustinibilis",
      source: "LatinCert B2 · Lectio",
      passage:
        "Peregrinatio sustinibilis crescit. Viatores negotia localia sustentare et naturam servare cupiunt. Attamen vocabulum «sustinibile» interdum solum ad mercaturam adhibetur. Certificationes apertiores poscuntur.",
      questions: [
        {
          question: "Quid poscitur?",
          english: "What is requested?",
          options: [
            "Plus advertisementi",
            "Certificationes apertiores",
            "Volatus gratuiti",
            "Pauciora deversoria",
          ],
          answer: "Certificationes apertiores",
        },
        {
          question: "Quod problema notatur?",
          english: "What problem is noted?",
          options: [
            "Inopia viatorum",
            "Usus verbi «sustinibile» ad mercaturam",
            "Musea clausa",
            "Pretia nimis parva",
          ],
          answer: "Usus verbi «sustinibile» ad mercaturam",
        },
      ],
    },
    {
      level: "B2",
      title: "Educatio digitalis",
      source: "LatinCert B2 · Lectio",
      passage:
        "Digitalis conversio scholas mutat. Platformae discendi personalem rationem dant, sed difficultates attentionis et inaequalitas instrumentorum quoque memorantur. De subsidiis disputatur.",
      questions: [
        {
          question: "Quae difficultates memorantur?",
          english: "Which difficulties are mentioned?",
          options: [
            "Inopia magistrorum sola",
            "Attentio et inaequalitas instrumentorum",
            "Cenae cara",
            "Feriae breves",
          ],
          answer: "Attentio et inaequalitas instrumentorum",
        },
        {
          question: "De quo disputatur?",
          english: "What is being discussed?",
          options: ["Vestes", "Subsidia", "Notae severiores", "Clausura scholarum"],
          answer: "Subsidia",
        },
      ],
    },
    {
      level: "C1",
      title: "Mobilitas urbana",
      source: "LatinCert C1 · Lectio",
      passage:
        "Crescenti frequentia vehiculorum, urbes rationes multimodales promovent: communionem curruum, vias birotariorum, publicum vecturam. Investigationes monstrant infrastructuram et incentiva coniuncta efficaciora esse quam sola interdicta. Reformationes resistunt ubi privilegia in discrimen vocantur.",
      questions: [
        {
          question: "Quid efficacius est secundum investigationes?",
          english: "What is more effective according to studies?",
          options: [
            "Sola interdicta",
            "Infrastructura et incentiva coniuncta",
            "Plus advertisementi",
            "Sola pretia carburantis aucta",
          ],
          answer: "Infrastructura et incentiva coniuncta",
        },
        {
          question: "Cur est resistentia?",
          english: "Why is there resistance?",
          options: [
            "Pretium humile",
            "Privilegia in discrimen vocantur",
            "Desunt investigationes",
            "Nimiae birotae",
          ],
          answer: "Privilegia in discrimen vocantur",
        },
      ],
    },
    {
      level: "C1",
      title: "Scientia et media",
      source: "LatinCert C1 · Lectio",
      passage:
        "Clare enuntiare inventa scientifica ars necessaria est. Retia socialia diffusionem accelerant, sed etiam simplicationem et errorem ferunt. Societates scientificae normas qualitatis et cooperationem cum diurnariis poscunt, rigorositate servata.",
      questions: [
        {
          question: "Quod periculum retibus adhaeret?",
          english: "What risk accompanies networks?",
          options: [
            "Diffusio tarda",
            "Simplicatio et error",
            "Sumptus typographici",
            "Pauciores lectores",
          ],
          answer: "Simplicatio et error",
        },
        {
          question: "Quid societates poscunt?",
          english: "What do societies demand?",
          options: [
            "Pauciora scripta",
            "Normas et cooperationem cum diurnariis",
            "Interdictum retium",
            "Tantum relationes internas",
          ],
          answer: "Normas et cooperationem cum diurnariis",
        },
      ],
    },
    {
      level: "C2",
      title: "Cultura dubitationis",
      source: "LatinCert C2 · Lectio",
      passage:
        "In civitatibus democraticis dubitatio a dogmatismo tuetur. Nimis relativismus tamen facultatem decidendi debilitare potest. Textus suadet evidentiam serio accipi sine veritatibus absolutis exigendis.",
      questions: [
        {
          question: "Quid nimis relativismus efficere potest?",
          english: "What can excessive relativism cause?",
          options: [
            "Plus dogmatismi",
            "Facultatem decidendi debilitare",
            "Plus investigationis",
            "Consensus coactus",
          ],
          answer: "Facultatem decidendi debilitare",
        },
        {
          question: "Quae habitudo suadetur?",
          english: "Which attitude is recommended?",
          options: [
            "Certitudo absoluta",
            "Relativismus totalis",
            "Evidentiam serio accipere sine veritatibus absolutis",
            "Dubitationem vitare",
          ],
          answer: "Evidentiam serio accipere sine veritatibus absolutis",
        },
      ],
    },
    {
      level: "C2",
      title: "Labor et automatio",
      source: "LatinCert C2 · Lectio",
      passage:
        "Automatio etiam professiones scientiae mutat. Optimistae productivitatem exspectant; sceptici inaequalitatem et polarizationem exaggerant. Caput erit institutionem continuam tempestive adaptare.",
      questions: [
        {
          question: "Quid erit caput?",
          english: "What will be decisive?",
          options: [
            "Vectigalia minuere",
            "Institutionem continuam adaptare",
            "Automationem interdicere",
            "Horas laboris extendere",
          ],
          answer: "Institutionem continuam adaptare",
        },
        {
          question: "Quid sceptici exaggerant?",
          english: "What do skeptics emphasize?",
          options: [
            "Solam productivitatem",
            "Inaequalitatem et polarizationem",
            "Plus otii",
            "Minus technologiae",
          ],
          answer: "Inaequalitatem et polarizationem",
        },
      ],
    },
  ],
  ru: [
    {
      level: "A1",
      title: "Мой день",
      source: "ТРКИ A1 · Чтение",
      passage:
        "Здравствуйте, меня зовут Анна. Я встаю в семь часов. Завтракаю и еду на работу на автобусе. Вечером читаю книгу и ложусь спать в одиннадцать.",
      questions: [
        {
          question: "Как Анна едет на работу?",
          english: "How does Anna go to work?",
          options: ["На машине", "На автобусе", "Пешком", "На поезде"],
          answer: "На автобусе",
        },
        {
          question: "Что она делает вечером?",
          english: "What does she do in the evening?",
          options: ["Готовит", "Читает книгу", "Играет в футбол", "Работает"],
          answer: "Читает книгу",
        },
      ],
    },
    {
      level: "A1",
      title: "В супермаркете",
      source: "ТРКИ A1 · Чтение",
      passage:
        "Сегодня Иван идёт в супермаркет. Ему нужны молоко, хлеб и яблоки. Он платит картой и несёт пакет домой.",
      questions: [
        {
          question: "Что Ивану не нужно?",
          english: "What does Ivan not need?",
          options: ["Молоко", "Хлеб", "Яблоки", "Сыр"],
          answer: "Сыр",
        },
        {
          question: "Как он платит?",
          english: "How does he pay?",
          options: ["Наличными", "Картой", "Чеком", "Онлайн"],
          answer: "Картой",
        },
      ],
    },
    {
      level: "A2",
      title: "Выходные в Москве",
      source: "ТРКИ A2 · Чтение",
      passage:
        "В прошлые выходные я был в Москве с сестрой. В субботу мы посетили музей. В воскресенье шёл дождь, поэтому мы пошли в кино. Вечером вернулись домой на поезде.",
      questions: [
        {
          question: "Почему они пошли в кино в воскресенье?",
          english: "Why did they go to the cinema on Sunday?",
          options: [
            "Потому что билеты были дешёвые",
            "Потому что шёл дождь",
            "Потому что была встреча",
            "Потому что музей был закрыт",
          ],
          answer: "Потому что шёл дождь",
        },
        {
          question: "Как они вернулись домой?",
          english: "How did they return home?",
          options: ["На автобусе", "На машине", "На поезде", "Пешком"],
          answer: "На поезде",
        },
      ],
    },
    {
      level: "A2",
      title: "Спортивный клуб",
      source: "ТРКИ A2 · Чтение",
      passage:
        "С января я хожу в спортзал два раза в неделю. Сначала было трудно, но сейчас я чувствую себя лучше. На следующей неделе хочу попробовать йогу.",
      questions: [
        {
          question: "Как часто он ходит в спортзал?",
          english: "How often does he go to the gym?",
          options: ["Раз в неделю", "Два раза в неделю", "Каждый день", "Только в субботу"],
          answer: "Два раза в неделю",
        },
        {
          question: "Что он хочет попробовать?",
          english: "What does he want to try?",
          options: ["Плавание", "Йогу", "Футбол", "Танцы"],
          answer: "Йогу",
        },
      ],
    },
    {
      level: "B1",
      title: "Удалённая работа",
      source: "ТРКИ B1 · Чтение",
      passage:
        "Всё больше компаний разрешают работать из дома. Это снижает стресс от дороги, но некоторым не хватает общения с коллегами. Эксперты рекомендуют смешанную модель.",
      questions: [
        {
          question: "Какой недостаток упоминается?",
          english: "Which drawback is mentioned?",
          options: [
            "Меньшая зарплата",
            "Меньше общения с коллегами",
            "Более длинный день",
            "Медленный интернет",
          ],
          answer: "Меньше общения с коллегами",
        },
        {
          question: "Что рекомендуют эксперты?",
          english: "What do experts recommend?",
          options: ["Только офис", "Только дом", "Смешанную модель", "Меньше встреч"],
          answer: "Смешанную модель",
        },
      ],
    },
    {
      level: "B1",
      title: "Городская библиотека",
      source: "ТРКИ B1 · Чтение",
      passage:
        "Библиотека открыта с понедельника по пятницу с 9 до 19, в субботу с 10 до 14. Читатели могут взять до десяти книг на три недели. В следующем месяце начинается цикл чтений для подростков.",
      questions: [
        {
          question: "Часы работы в субботу?",
          english: "Saturday hours?",
          options: ["9–19", "10–14", "Закрыто", "14–18"],
          answer: "10–14",
        },
        {
          question: "Что начинается в следующем месяце?",
          english: "What starts next month?",
          options: [
            "Ремонт",
            "Цикл чтений для подростков",
            "Компьютерный курс",
            "Ярмарка",
          ],
          answer: "Цикл чтений для подростков",
        },
      ],
    },
    {
      level: "B2",
      title: "Устойчивый туризм",
      source: "ТРКИ B2 · Чтение",
      passage:
        "Устойчивый туризм растёт по всему миру. Путешественники хотят поддерживать местный бизнес и беречь природу. Однако слово «устойчивый» иногда используют только для рекламы. Требуют более прозрачных сертификаций.",
      questions: [
        {
          question: "Чего требуют?",
          english: "What is requested?",
          options: [
            "Больше рекламы",
            "Более прозрачных сертификаций",
            "Бесплатных авиабилетов",
            "Меньше отелей",
          ],
          answer: "Более прозрачных сертификаций",
        },
        {
          question: "Какая проблема отмечена?",
          english: "What problem is noted?",
          options: [
            "Нехватка туристов",
            "Использование «устойчивый» для рекламы",
            "Закрытые музеи",
            "Слишком низкие цены",
          ],
          answer: "Использование «устойчивый» для рекламы",
        },
      ],
    },
    {
      level: "B2",
      title: "Цифровое образование",
      source: "ТРКИ B2 · Чтение",
      passage:
        "Цифровизация меняет школы. Платформы дают более индивидуальное обучение, но отмечают проблемы концентрации и цифровой разрыв. Обсуждают программы поддержки.",
      questions: [
        {
          question: "Какие проблемы названы?",
          english: "Which problems are named?",
          options: [
            "Только нехватка учителей",
            "Концентрация и цифровой разрыв",
            "Дорогие обеды",
            "Короткие каникулы",
          ],
          answer: "Концентрация и цифровой разрыв",
        },
        {
          question: "О чём идёт речь?",
          english: "What is being discussed?",
          options: ["Форма", "Программы поддержки", "Более строгие оценки", "Закрытие школ"],
          answer: "Программы поддержки",
        },
      ],
    },
    {
      level: "C1",
      title: "Городская мобильность",
      source: "ТРКИ C1 · Чтение",
      passage:
        "Из-за пробок города развивают мультимодальную мобильность: каршеринг, велодорожки и доступный транспорт. Исследования показывают: инфраструктура плюс стимулы эффективнее одних запретов. Реформы встречают сопротивление, когда затрагивают привилегии.",
      questions: [
        {
          question: "Что эффективнее по исследованиям?",
          english: "What is more effective according to research?",
          options: [
            "Только запреты",
            "Инфраструктура и стимулы вместе",
            "Больше рекламы",
            "Только рост цен на топливо",
          ],
          answer: "Инфраструктура и стимулы вместе",
        },
        {
          question: "Почему есть сопротивление?",
          english: "Why is there resistance?",
          options: [
            "Низкая стоимость",
            "Затрагиваются привилегии",
            "Нет исследований",
            "Слишком много велосипедов",
          ],
          answer: "Затрагиваются привилегии",
        },
      ],
    },
    {
      level: "C1",
      title: "Наука и медиа",
      source: "ТРКИ C1 · Чтение",
      passage:
        "Ясно объяснять результаты исследований — важный навык. Соцсети ускоряют распространение, но несут упрощение и дезинформацию. Научные общества просят стандарты качества и сотрудничество с журналистами без потери строгости.",
      questions: [
        {
          question: "Какой риск связан с соцсетями?",
          english: "What risk is linked to social media?",
          options: [
            "Медленное распространение",
            "Упрощение и дезинформация",
            "Стоимость печати",
            "Меньше читателей",
          ],
          answer: "Упрощение и дезинформация",
        },
        {
          question: "Чего просят научные общества?",
          english: "What do scientific societies ask for?",
          options: [
            "Меньше публикаций",
            "Стандарты и сотрудничество с журналистами",
            "Запрет соцсетей",
            "Только внутренние отчёты",
          ],
          answer: "Стандарты и сотрудничество с журналистами",
        },
      ],
    },
    {
      level: "C2",
      title: "Культура сомнения",
      source: "ТРКИ C2 · Чтение",
      passage:
        "В демократиях сомнение защищает от догматизма. Чрезмерный релятивизм, однако, может ослабить способность решать. Текст призывает серьёзно относиться к доказательствам, не требуя окончательных истин.",
      questions: [
        {
          question: "К чему может привести чрезмерный релятивизм?",
          english: "What can excessive relativism lead to?",
          options: [
            "К большему догматизму",
            "К ослаблению способности решать",
            "К росту исследований",
            "К принудительному консенсусу",
          ],
          answer: "К ослаблению способности решать",
        },
        {
          question: "Какая позиция рекомендуется?",
          english: "Which stance is recommended?",
          options: [
            "Абсолютная уверенность",
            "Полный релятивизм",
            "Серьёзно относиться к доказательствам без окончательных истин",
            "Избегать сомнения",
          ],
          answer: "Серьёзно относиться к доказательствам без окончательных истин",
        },
      ],
    },
    {
      level: "C2",
      title: "Труд и автоматизация",
      source: "ТРКИ C2 · Чтение",
      passage:
        "Автоматизация меняет и интеллектуальные профессии. Оптимисты ждут роста производительности; скептики подчёркивают неравенство и поляризацию. Решающим станет своевременная адаптация системы переобучения.",
      questions: [
        {
          question: "Что будет решающим?",
          english: "What will be decisive?",
          options: [
            "Снижение налогов",
            "Адаптация переобучения",
            "Запрет автоматизации",
            "Удлинение рабочего дня",
          ],
          answer: "Адаптация переобучения",
        },
        {
          question: "Что подчёркивают скептики?",
          english: "What do skeptics emphasize?",
          options: [
            "Только производительность",
            "Неравенство и поляризацию",
            "Больше досуга",
            "Меньше технологий",
          ],
          answer: "Неравенство и поляризацию",
        },
      ],
    },
  ],
};
