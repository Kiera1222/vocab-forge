/** @typedef {{ title: string, source: string, level: string, passage: string, questions: Array<{ question: string, english?: string, options: string[], answer: string }> }} Passage */

/** @type {Record<string, Passage[]>} */
export const ASIA_CLASSICS = {
  ja: [
    {
      level: "N5",
      title: "わたしの一日",
      source: "JLPT N5 · 読解",
      passage:
        "わたしはたなかです。あさ七じにおきます。ごはんをたべて、バスでかいしゃへいきます。よるは本をよんで、十一じにねます。",
      questions: [
        {
          question: "たなかさんはどうやってかいしゃへいきますか。",
          english: "How does Tanaka go to the office?",
          options: ["くるまで", "バスで", "あるいて", "でんしゃで"],
          answer: "バスで",
        },
        {
          question: "よる、何をしますか。",
          english: "What does he/she do at night?",
          options: ["りょうりをします", "本をよみます", "サッカーをします", "しごとをします"],
          answer: "本をよみます",
        },
      ],
    },
    {
      level: "N5",
      title: "スーパーで",
      source: "JLPT N5 · 読解",
      passage:
        "きょう、わたしはスーパーへいきます。ぎゅうにゅうとパンとりんごをかいます。カードではらいます。それからうちへかえります。",
      questions: [
        {
          question: "何をかいませんか。",
          english: "What is not bought?",
          options: ["ぎゅうにゅう", "パン", "りんご", "チーズ"],
          answer: "チーズ",
        },
        {
          question: "どうやってはらいますか。",
          english: "How does he/she pay?",
          options: ["げんきんで", "カードで", "小切手で", "オンラインで"],
          answer: "カードで",
        },
      ],
    },
    {
      level: "N4",
      title: "週末の東京",
      source: "JLPT N4 · 読解",
      passage:
        "先週末、姉と東京へ行きました。土曜日は博物館を見学して、カフェでケーキを食べました。日曜日は雨だったので、映画館へ行きました。夜は電車で帰りました。",
      questions: [
        {
          question: "日曜日に映画館へ行った理由は何ですか。",
          english: "Why did they go to the cinema on Sunday?",
          options: [
            "チケットが安かったから",
            "雨だったから",
            "友達と会う約束があったから",
            "博物館が休みだったから",
          ],
          answer: "雨だったから",
        },
        {
          question: "どうやって帰りましたか。",
          english: "How did they go home?",
          options: ["バスで", "車で", "電車で", "歩いて"],
          answer: "電車で",
        },
      ],
    },
    {
      level: "N4",
      title: "スポーツ教室",
      source: "JLPT N4 · 読解",
      passage:
        "一月から週に二回、スポーツ教室に通っています。最初はとても疲れましたが、今は体が軽く感じます。来週はヨガも試してみたいです。",
      questions: [
        {
          question: "どのくらいの頻度で通っていますか。",
          english: "How often does the person go?",
          options: ["週一回", "週二回", "毎日", "週末だけ"],
          answer: "週二回",
        },
        {
          question: "来週何を試したいですか。",
          english: "What does the person want to try next week?",
          options: ["水泳", "ヨガ", "サッカー", "ダンス"],
          answer: "ヨガ",
        },
      ],
    },
    {
      level: "N3",
      title: "在宅勤務",
      source: "JLPT N3 · 読解",
      passage:
        "最近、在宅勤務を認める会社が増えている。通勤のストレスが減り、時間の使い方が自由になる一方で、同僚との直接の交流が減ると感じる人もいる。専門家は、在宅と出社を組み合わせる働き方を勧めている。",
      questions: [
        {
          question: "在宅勤務の欠点として挙げられているのはどれですか。",
          english: "Which is mentioned as a drawback of remote work?",
          options: [
            "給料が下がる",
            "同僚との交流が減る",
            "労働時間が長くなる",
            "インターネットが遅い",
          ],
          answer: "同僚との交流が減る",
        },
        {
          question: "専門家は何を勧めていますか。",
          english: "What do experts recommend?",
          options: [
            "出社だけ",
            "在宅だけ",
            "在宅と出社の組み合わせ",
            "会議を減らすこと",
          ],
          answer: "在宅と出社の組み合わせ",
        },
      ],
    },
    {
      level: "N3",
      title: "市立図書館",
      source: "JLPT N3 · 読解",
      passage:
        "市立図書館は月曜から金曜の九時から十九時、土曜は十時から十四時まで開館しています。会員は本を十冊まで三週間借りられます。来月からは若者向けの読書会が始まります。",
      questions: [
        {
          question: "土曜の開館時間は？",
          english: "Saturday opening hours?",
          options: ["9–19時", "10–14時", "休館", "14–18時"],
          answer: "10–14時",
        },
        {
          question: "来月始まるのは何ですか。",
          english: "What starts next month?",
          options: [
            "改修工事",
            "若者向けの読書会",
            "パソコン講座",
            "フリーマーケット",
          ],
          answer: "若者向けの読書会",
        },
      ],
    },
    {
      level: "N2",
      title: "持続可能な観光",
      source: "JLPT N2 · 読解",
      passage:
        "持続可能な観光への関心が高まっている。旅行者は地元の事業者を支え、環境負荷を抑えようとする。しかし「持続可能」という言葉が宣伝文句として使われる例もあり、より透明な認証を求める声が出ている。",
      questions: [
        {
          question: "何が求められていますか。",
          english: "What is being demanded?",
          options: [
            "より多くの広告",
            "より透明な認証",
            "無料の航空券",
            "ホテルの削減",
          ],
          answer: "より透明な認証",
        },
        {
          question: "指摘されている問題は何ですか。",
          english: "What problem is pointed out?",
          options: [
            "旅行者不足",
            "「持続可能」の宣伝目的の使用",
            "博物館の休館",
            "料金の安さ",
          ],
          answer: "「持続可能」の宣伝目的の使用",
        },
      ],
    },
    {
      level: "N2",
      title: "デジタル教育",
      source: "JLPT N2 · 読解",
      passage:
        "教育のデジタル化が進む一方で、集中力の低下や機器格差といった課題も報告されている。教育関係者は、支援策のあり方を議論している。",
      questions: [
        {
          question: "どのような課題が挙げられていますか。",
          english: "Which challenges are mentioned?",
          options: [
            "教員不足のみ",
            "集中力の低下と機器格差",
            "給食費の高さ",
            "休暇の短さ",
          ],
          answer: "集中力の低下と機器格差",
        },
        {
          question: "何について議論されていますか。",
          english: "What is being discussed?",
          options: ["制服", "支援策", "より厳しい採点", "学校の閉鎖"],
          answer: "支援策",
        },
      ],
    },
    {
      level: "N1",
      title: "都市の移動",
      source: "JLPT N1 · 読解",
      passage:
        "交通渋滞を背景に、大都市はシェアリングや自転車道整備、低廉な公共交通など複合的な施策を推進している。調査によれば、規制単独よりもインフラ整備とインセンティブの併用が効果的だという。既得権が揺らぐ局面では改革への抵抗も強い。",
      questions: [
        {
          question: "調査によると何が効果的ですか。",
          english: "According to research, what is effective?",
          options: [
            "規制のみ",
            "インフラとインセンティブの併用",
            "宣伝の強化",
            "燃料価格の上昇のみ",
          ],
          answer: "インフラとインセンティブの併用",
        },
        {
          question: "改革への抵抗が強まるのはどのような時ですか。",
          english: "When does resistance to reform intensify?",
          options: [
            "費用が低い時",
            "既得権が揺らぐ時",
            "調査がない時",
            "自転車が多い時",
          ],
          answer: "既得権が揺らぐ時",
        },
      ],
    },
    {
      level: "N1",
      title: "科学コミュニケーション",
      source: "JLPT N1 · 読解",
      passage:
        "研究成果を分かりやすく伝える力は、今日の研究者に欠かせない。SNSは拡散を加速させるが、単純化や誤情報のリスクも伴う。学会は質の基準を示し、厳密さを損なわない形で報道との連携を求めている。",
      questions: [
        {
          question: "SNSに伴うリスクは何ですか。",
          english: "What risk accompanies SNS?",
          options: [
            "拡散の遅さ",
            "単純化と誤情報",
            "印刷コスト",
            "読者の減少",
          ],
          answer: "単純化と誤情報",
        },
        {
          question: "学会は何を求めていますか。",
          english: "What do academic societies seek?",
          options: [
            "発表の削減",
            "質の基準と報道との連携",
            "SNSの禁止",
            "内部報告のみ",
          ],
          answer: "質の基準と報道との連携",
        },
      ],
    },
  ],
  /*
  ko: [
    {
      level: "1",
      title: "나의 하루",
      source: "TOPIK I · 읽기",
      passage:
        "안녕하세요. 저는 민수입니다. 아침 일곱 시에 일어납니다. 밥을 먹고 버스로 회사에 갑니다. 저녁에는 책을 읽고 열한 시에 잡니다.",
      questions: [
        {
          question: "민수는 어떻게 회사에 갑니까?",
          english: "How does Minsu go to work?",
          options: ["차로", "버스로", "걸어서", "기차로"],
          answer: "버스로",
        },
        {
          question: "저녁에 무엇을 합니까?",
          english: "What does he do in the evening?",
          options: ["요리합니다", "책을 읽습니다", "축구를 합니다", "일을 합니다"],
          answer: "책을 읽습니다",
        },
      ],
    },
    {
      level: "1",
      title: "슈퍼마켓에서",
      source: "TOPIK I · 읽기",
      passage:
        "오늘 저는 슈퍼마켓에 갑니다. 우유와 빵과 사과를 삽니다. 카드로 계산합니다. 그리고 집에 갑니다.",
      questions: [
        {
          question: "무엇을 사지 않습니까?",
          english: "What is not bought?",
          options: ["우유", "빵", "사과", "치즈"],
          answer: "치즈",
        },
        {
          question: "어떻게 계산합니까?",
          english: "How does he/she pay?",
          options: ["현금으로", "카드로", "수표로", "온라인으로"],
          answer: "카드로",
        },
      ],
    },
    {
      level: "2",
      title: "주말의 서울",
      source: "TOPIK I · 읽기",
      passage:
        "지난 주말에 언니와 서울에 갔습니다. 토요일에는 박물관을 구경했습니다. 일요일에는 비가 와서 영화관에 갔습니다. 저녁에 기차로 집에 돌아왔습니다.",
      questions: [
        {
          question: "일요일에 영화관에 간 이유는?",
          english: "Why did they go to the cinema on Sunday?",
          options: [
            "표가 싸서",
            "비가 와서",
            "친구를 만나려고",
            "박물관이 닫아서",
          ],
          answer: "비가 와서",
        },
        {
          question: "어떻게 집에 왔습니까?",
          english: "How did they return home?",
          options: ["버스로", "차로", "기차로", "걸어서"],
          answer: "기차로",
        },
      ],
    },
    {
      level: "2",
      title: "운동 교실",
      source: "TOPIK I · 읽기",
      passage:
        "1월부터 일주일에 두 번 운동 교실에 다닙니다. 처음에는 힘들었지만 지금은 몸이 가볍습니다. 다음 주에는 요가도 해 보고 싶습니다.",
      questions: [
        {
          question: "얼마나 자주 다닙니까?",
          english: "How often does the person go?",
          options: ["일주일에 한 번", "일주일에 두 번", "매일", "주말에만"],
          answer: "일주일에 두 번",
        },
        {
          question: "다음 주에 무엇을 해 보고 싶습니까?",
          english: "What does the person want to try next week?",
          options: ["수영", "요가", "축구", "댄스"],
          answer: "요가",
        },
      ],
    },
    {
      level: "3",
      title: "재택근무",
      source: "TOPIK II · 읽기",
      passage:
        "요즘 재택근무를 허용하는 회사가 늘고 있다. 출퇴근 스트레스는 줄지만 동료와의 직접적인 교류가 줄어든다고 느끼는 사람도 있다. 전문가들은 재택과 출근을 섞는 방식을 권한다.",
      questions: [
        {
          question: "재택근무의 단점으로 나온 것은?",
          english: "Which drawback of remote work is mentioned?",
          options: [
            "월급 감소",
            "동료와의 교류 감소",
            "근무 시간 증가",
            "인터넷 느림",
          ],
          answer: "동료와의 교류 감소",
        },
        {
          question: "전문가들은 무엇을 권합니까?",
          english: "What do experts recommend?",
          options: ["출근만", "재택만", "재택과 출근의 혼합", "회의 줄이기"],
          answer: "재택과 출근의 혼합",
        },
      ],
    },
    {
      level: "3",
      title: "시립 도서관",
      source: "TOPIK II · 읽기",
      passage:
        "시립 도서관은 월요일부터 금요일까지 오전 9시부터 오후 7시, 토요일은 오전 10시부터 오후 2시까지 연다. 회원은 책을 열 권까지 삼 주 동안 빌릴 수 있다. 다음 달부터 청소년 독서회가 시작된다.",
      questions: [
        {
          question: "토요일 운영 시간은?",
          english: "Saturday hours?",
          options: ["9–19시", "10–14시", "휴관", "14–18시"],
          answer: "10–14시",
        },
        {
          question: "다음 달에 시작되는 것은?",
          english: "What starts next month?",
          options: ["공사", "청소년 독서회", "컴퓨터 강좌", "벼룩시장"],
          answer: "청소년 독서회",
        },
      ],
    },
    {
      level: "4",
      title: "지속 가능한 관광",
      source: "TOPIK II · 읽기",
      passage:
        "지속 가능한 관광에 대한 관심이 커지고 있다. 여행객들은 지역 업체를 돕고 환경 부담을 줄이려 한다. 그러나 ‘지속 가능’이라는 말이 마케팅에만 쓰이는 경우도 있어, 더 투명한 인증을 요구하는 목소리가 있다.",
      questions: [
        {
          question: "무엇을 요구하고 있습니까?",
          english: "What is being demanded?",
          options: [
            "더 많은 광고",
            "더 투명한 인증",
            "무료 항공권",
            "호텔 감축",
          ],
          answer: "더 투명한 인증",
        },
        {
          question: "지적된 문제는?",
          english: "What problem is pointed out?",
          options: [
            "관광객 부족",
            "‘지속 가능’의 마케팅 사용",
            "박물관 휴관",
            "요금이 너무 쌈",
          ],
          answer: "‘지속 가능’의 마케팅 사용",
        },
      ],
    },
    {
      level: "4",
      title: "디지털 교육",
      source: "TOPIK II · 읽기",
      passage:
        "교육의 디지털화가 진행되는 한편, 집중력 저하와 기기 격차 문제도 보고되고 있다. 교육 관계자들은 지원 방안을 논의하고 있다.",
      questions: [
        {
          question: "어떤 과제가 언급되었습니까?",
          english: "Which challenges are mentioned?",
          options: [
            "교사 부족만",
            "집중력 저하와 기기 격차",
            "급식비",
            "방학이 짧음",
          ],
          answer: "집중력 저하와 기기 격차",
        },
        {
          question: "무엇에 대해 논의합니까?",
          english: "What is being discussed?",
          options: ["교복", "지원 방안", "더 엄격한 채점", "학교 폐쇄"],
          answer: "지원 방안",
        },
      ],
    },
    {
      level: "5",
      title: "도시의 이동",
      source: "TOPIK II · 읽기",
      passage:
        "교통 체증이 심해지면서 대도시는 공유 교통, 자전거 도로, 저렴한 대중교통 등 복합 정책을 추진한다. 연구에 따르면 규제만으로는 부족하고 인프라와 인센티브를 함께 쓰는 편이 효과적이다. 기득권이 흔들릴 때 개혁에 대한 저항도 커진다.",
      questions: [
        {
          question: "연구에 따르면 무엇이 효과적입니까?",
          english: "According to research, what is effective?",
          options: [
            "규제만",
            "인프라와 인센티브의 병행",
            "광고 강화",
            "연료비 인상만",
          ],
          answer: "인프라와 인센티브의 병행",
        },
        {
          question: "언제 저항이 커집니까?",
          english: "When does resistance grow?",
          options: [
            "비용이 낮을 때",
            "기득권이 흔들릴 때",
            "연구가 없을 때",
            "자전거가 많을 때",
          ],
          answer: "기득권이 흔들릴 때",
        },
      ],
    },
    {
      level: "5",
      title: "과학 커뮤니케이션",
      source: "TOPIK II · 읽기",
      passage:
        "연구 성과를 쉽게 전달하는 능력은 오늘날 연구자에게 중요하다. SNS는 확산을 빠르게 하지만 단순화와 오정보 위험도 있다. 학회는 질적 기준과 언론과의 협력을, 엄밀함을 지키며 요구하고 있다.",
      questions: [
        {
          question: "SNS의 위험은?",
          english: "What is the risk of SNS?",
          options: [
            "확산이 느림",
            "단순화와 오정보",
            "인쇄 비용",
            "독자 감소",
          ],
          answer: "단순화와 오정보",
        },
        {
          question: "학회는 무엇을 요구합니까?",
          english: "What do societies demand?",
          options: [
            "발표 축소",
            "질적 기준과 언론과의 협력",
            "SNS 금지",
            "내부 보고만",
          ],
          answer: "질적 기준과 언론과의 협력",
        },
      ],
    },
    {
      level: "6",
      title: "회의 문화",
      source: "TOPIK II · 읽기",
      passage:
        "민주주의에서 회의는 독단을 막는 지적 미덕이다. 그러나 지나친 상대주의는 결정 능력을 약화시킬 수 있다. 글은 증거를 진지하게 받아들이되 최종적 진리를 강요하지 않는 태도를 권한다.",
      questions: [
        {
          question: "지나친 상대주의의 결과는?",
          english: "What can excessive relativism cause?",
          options: [
            "독단 증가",
            "결정 능력 약화",
            "연구 증가",
            "강제 합의",
          ],
          answer: "결정 능력 약화",
        },
        {
          question: "권장하는 태도는?",
          english: "Which attitude is recommended?",
          options: [
            "절대적 확신",
            "완전한 상대주의",
            "증거를 진지하게 받아들이되 최종 진리를 강요하지 않기",
            "회의 피하기",
          ],
          answer: "증거를 진지하게 받아들이되 최종 진리를 강요하지 않기",
        },
      ],
    },
    {
      level: "6",
      title: "일과 자동화",
      source: "TOPIK II · 읽기",
      passage:
        "자동화는 지식 직종에도 변화를 가져온다. 낙관론자는 생산성 향상을, 회의론자는 불평등과 양극화를 강조한다. 관건은 재교육 체계를 얼마나 빠르게 맞추느냐이다.",
      questions: [
        {
          question: "관건은 무엇입니까?",
          english: "What is the key issue?",
          options: [
            "세금 인하",
            "재교육 체계의 적응",
            "자동화 금지",
            "근무 시간 연장",
          ],
          answer: "재교육 체계의 적응",
        },
        {
          question: "회의론자는 무엇을 강조합니까?",
          english: "What do skeptics emphasize?",
          options: [
            "생산성만",
            "불평등과 양극화",
            "여가 증가",
            "기술 감소",
          ],
          answer: "불평등과 양극화",
        },
      ],
    },
  ], */
};
