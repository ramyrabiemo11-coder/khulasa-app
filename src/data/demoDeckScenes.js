export const DEMO_SCENES = [
  {
    id: 's1',
    order: 1,
    title: 'الدورة الدموية المزدوجة وحجرات القلب',
    enSubtitle: 'Double Circulation & Heart Chambers',
    layout: 'flow',
    citation: 'ص. 1–2',
    highYield: true,
    narration:
      'يعمل القلب كمضختين متزامنتين على التوالي: الجانب الأيمن يستقبل الدم غير المؤكسج من الوريدين الأجوفين العلوي والسفلي ويضخه عبر الصمام الرئوي إلى الرئتين، بينما يستقبل الجانب الأيسر الدم المؤكسج من الأوردة الرئوية الأربعة ويضخه عبر الصمام الأورطي إلى كامل الجسم. يتميز البطين الأيسر بجدار عضلي أكثر سمكاً بنحو 3 أضعاف مقارنةً بالبطين الأيمن لتوليد ضغط يكفي لتجاوز المقاومة الوعائية الجهازية.',
    nodes: [
      {
        label: 'الوريدان الأجوفان → الأذين الأيمن',
        enLabel: 'SVC / IVC → Right Atrium',
        detail: 'دم غير مؤكسج منخفض الضغط عائد من الجسم',
        value: '2–6 mmHg',
        icon: 'arrow'
      },
      {
        label: 'البطين الأيمن → الشريان الرئوي',
        enLabel: 'RV → Pulmonary Artery',
        detail: 'يمر عبر الصمام ثلاثي الشرفات ثم الصمام الرئوي للرئتين',
        value: '25/10 mmHg',
        icon: 'activity'
      },
      {
        label: 'الأوردة الرئوية → الأذين الأيسر',
        enLabel: '4 Pulmonary Veins → LA',
        detail: 'دم مؤكسج يعود من الرئتين إلى الجانب الأيسر',
        value: '8–12 mmHg',
        icon: 'check'
      },
      {
        label: 'البطين الأيسر → الأبهر (Aorta)',
        enLabel: 'LV → Aorta',
        detail: 'جدار أسمك بـ 3 مرات لتوليد الضغط الجهازي المرتفع',
        value: '120/80 mmHg',
        icon: 'heart'
      }
    ],
    callout:
      'تنبيه امتحاني (ص. 2): يتدفق نفس حجم الدم عبر الدورتين الرئوية والجهازية في الدقيقة الواحدة، لكن ضغط الدورة الجهازية أعلى بنحو 5 أضعاف بسبب المقاومة الوعائية.',
    keyFacts: [
      {
        text: 'يمر الدم من الأذين الأيمن إلى البطين الأيمن عبر الصمام ثلاثي الشرفات (Tricuspid Valve).',
        citation: 'ص. 1',
        highYield: true
      },
      {
        text: 'يمر الدم من الأذين الأيسر إلى البطين الأيسر عبر الصمام التاجي ثنائي الشرفات (Mitral / Bicuspid Valve).',
        citation: 'ص. 1',
        highYield: true
      },
      {
        text: 'سمك جدار البطين الأيسر يساوي نحو 3 أضعاف سمك البطين الأيمن (≈ 10–12 mm مقابل 3–4 mm).',
        citation: 'ص. 2',
        highYield: true
      },
      {
        text: 'الشرايين الرئوية هي الشرايين الوحيدة في البالغين التي تحمل دماً غير مؤكسج، والأوردة الرئوية تحمل دماً مؤكسجاً.',
        citation: 'ص. 2',
        highYield: false
      }
    ]
  },
  {
    id: 's2',
    order: 2,
    title: 'نظام التوصيل الكهربائي للقلب',
    enSubtitle: 'Cardiac Conduction System',
    layout: 'mindmap',
    citation: 'ص. 3–4',
    highYield: true,
    narration:
      'تبدأ النبضة الكهربائية تلقائياً من العقدة الجيبية الأذينية (SA Node) باعتبارها المنظّم الطبيعي للقلب بمعدل 60–100 نبضة/دقيقة. تنتقل الإشارة إلى العقدة الأذينية البطينية (AV Node) حيث يحدث تأخير فسيولوجي قدره 0.1 ثانية للسماح بامتلاء البطينين بالكامل. بعد ذلك تهبط عبر حزمة هيس (Bundle of His) وفرعيها الأيمن والأيسر، ثم تنتشر بسرعة فائقة عبر ألياف بركنجي (Purkinje Fibers) لتحفيز انقباض البطينين من القمة إلى القاعدة.',
    nodes: [
      {
        label: 'العقدة الجيبية الأذينية',
        enLabel: 'SA Node (Pacemaker)',
        detail: 'توليد تلقائي للنبض في أعلى الأذين الأيمن',
        value: '60–100 bpm',
        icon: 'zap'
      },
      {
        label: 'العقدة الأذينية البطينية',
        enLabel: 'AV Node',
        detail: 'تأخير 0.1 ثانية لضمان امتلاء البطينين قبل الانقباض',
        value: '40–60 bpm',
        icon: 'clock'
      },
      {
        label: 'حزمة هيس وفرعاها',
        enLabel: 'Bundle of His',
        detail: 'الممر الكهربائي الوحيد بين الأذينين والبطينين',
        value: '1–2 m/s',
        icon: 'layers'
      },
      {
        label: 'ألياف بركنجي',
        enLabel: 'Purkinje Fibers',
        detail: 'أسرع توصيل كهربائي لتزامن انقباض البطينين',
        value: '4 m/s',
        icon: 'activity'
      }
    ],
    callout:
      'تذكّر (ص. 4): أبطأ سرعة توصيل توجد في AV Node (0.05 m/s) لتأمين التأخير، بينما أسرع توصيل يوجد في Purkinje Fibers (4 m/s).',
    keyFacts: [
      {
        text: 'تُعد العقدة الجيبية الأذينية (SA Node) المنظّم الطبيعي لأن معدل تفريغها التلقائي هو الأعلى (60–100/دقيقة).',
        citation: 'ص. 3',
        highYield: true
      },
      {
        text: 'التأخير الفسيولوجي في AV Node (≈ 0.1 ثانية) يمنع انقباض الأذينين والبطينين معاً ويحمي البطينين من الرفرفة الأذينية السريعة.',
        citation: 'ص. 3',
        highYield: true
      },
      {
        text: 'معدل التفريغ الاحتياطي لألياف بركنجي والبطينين يبلغ 20–40 نبضة/دقيقة فقط.',
        citation: 'ص. 4',
        highYield: false
      },
      {
        text: 'تغطي حزمة هيس الحاجز بين البطينين وتنقسم إلى فرع أيمن وفرع أيسر.',
        citation: 'ص. 4',
        highYield: false
      }
    ]
  },
  {
    id: 's3',
    order: 3,
    title: 'مراحل جهد الفعل القلبي السريع (0 إلى 4)',
    enSubtitle: 'Ventricular Action Potential Phases',
    layout: 'flow',
    citation: 'ص. 5–6',
    highYield: true,
    narration:
      'يختلف جهد الفعل في عضلة البطين (Fast Response) بوجود مرحلة الهضبة (Phase 2) الطويلة التي تمنع التشنج التيتاني (Tetanus) وتتيح فترة ارتخاء للامتلاء بالدم. تبدأ المرحلة 0 بدخول سريع لأيونات الصوديوم (Na+)، تليها المرحلة 1 بخروج عابر للبوتاسيوم (K+)، ثم المرحلة 2 الهضبة بتوازن دخول الكالسيوم (Ca2+) وخروج البوتاسيوم، ثم المرحلة 3 بإعادة الاستقطاب عبر خروج K+، وأخيراً المرحلة 4 جهد الراحة عند -90 mV.',
    nodes: [
      {
        label: 'Phase 0: إزالة الاستقطاب',
        enLabel: 'Rapid Na+ Influx',
        detail: 'فتح قنوات الصوديوم السريعة وارتفاع الجهد من -90 إلى +20 mV',
        value: 'Na+ ↑ IN',
        icon: 'zap'
      },
      {
        label: 'Phase 1: إعادة استقطاب أولية',
        enLabel: 'Transient K+ Efflux',
        detail: 'إغلاق قنوات Na+ وخروج سريع ومؤقت لأيونات K+',
        value: 'K+ ↓ OUT',
        icon: 'arrow'
      },
      {
        label: 'Phase 2: مرحلة الهضبة',
        enLabel: 'Plateau (Ca2+ IN = K+ OUT)',
        detail: 'دخول الكالسيوم عبر قنوات L-type يمنع التكزز ويطيل الانقباض',
        value: 'Ca2+ ≈ K+',
        icon: 'scale'
      },
      {
        label: 'Phase 3: إعادة الاستقطاب',
        enLabel: 'K+ Efflux',
        detail: 'إغلاق قنوات الكالسيوم واستمرار خروج البوتاسيوم للعودة للسالب',
        value: 'K+ OUT',
        icon: 'activity'
      },
      {
        label: 'Phase 4: جهد الراحة',
        enLabel: 'Resting Potential',
        detail: 'حفاظ مضخة Na+/K+ ATPase على جهد مستقر يساوي -90 mV',
        value: '-90 mV',
        icon: 'check'
      }
    ],
    callout:
      'نقطة امتحانية متكررة (ص. 6): فترة الحران المطلقة (ARP) الطويلة تحمي القلب من حدوث التكزز (Tetanus) وتضمن عمله كمضخة متقطعة فعّالة.',
    keyFacts: [
      {
        text: 'دخول الصوديوم السريع (Fast Na+ channels) هو المسؤول المباشر عن الطور الصاعد الحاد Phase 0 في عضلة البطين.',
        citation: 'ص. 5',
        highYield: true
      },
      {
        text: 'في خلايا العقدة SA Node يعتمد الطور 0 على دخول الكالسيوم (Ca2+) البطيء وليس الصوديوم.',
        citation: 'ص. 5',
        highYield: true
      },
      {
        text: 'تحافظ المرحلة 2 (Plateau) على انقباض القلب ومنع Tetanus عبر توازن دخول Ca2+ وخروج K+.',
        citation: 'ص. 6',
        highYield: true
      },
      {
        text: 'فترة الحران النسبية (RRP) تسمح باستثارة الخلية فقط بمحفّز أقوى من الطبيعي.',
        citation: 'ص. 6',
        highYield: false
      }
    ]
  },
  {
    id: 's4',
    order: 4,
    title: 'الدورة القلبية وأصوات القلب (S1 & S2)',
    enSubtitle: 'Cardiac Cycle & Heart Sounds',
    layout: 'chain',
    citation: 'ص. 7–8',
    highYield: true,
    narration:
      'تستغرق الدورة القلبية نحو 0.8 ثانية عند معدل 75 نبضة/دقيقة (0.3 ثانية انقباض بطيني و0.5 ثانية انبساط). عند بدء الانقباض يرتفع الضغط داخل البطين فتُغلق الصمامات الأذينية البطينية (T/M) مُصدِرة الصوت الأول S1 (Lub)، يتبعه انقباض متساوي الحجم ثم قذف الدم. وعند بدء الارتخاء يُغلق الصمامان الأورطي والرئوي مُصدِرَين الصوت الثاني S2 (Dub) الذي يوافق بداية الانبساط.',
    nodes: [
      {
        label: 'انغلاق الصمامين T & M',
        enLabel: 'First Heart Sound (S1)',
        detail: 'يحدث مع بداية انقباض البطينين (Lub) ويرتفع ضغطهما بسرعة',
        value: 'S1 • Lub',
        icon: 'heart'
      },
      {
        label: 'الانقباض متساوي الحجم والقذف',
        enLabel: 'Isovolumetric & Ejection',
        detail: 'تبقى الصمامات مغلقة لحظياً ثم يُفتح الأورطي والرئوي لقذف الدم',
        value: '0.3 sec',
        icon: 'activity'
      },
      {
        label: 'انغلاق الأورطي والرئوي',
        enLabel: 'Second Heart Sound (S2)',
        detail: 'يحدث مع بداية ارتخاء البطينين (Dub) وبداية الانبساط',
        value: 'S2 • Dub',
        icon: 'clock'
      },
      {
        label: 'الامتلاء البطيني السلبي والانقباض الأذيني',
        enLabel: 'Passive Filling + Atrial Kick',
        detail: '80% من الامتلاء سلبي والانقباض الأذيني يضيف 20% المتبقية',
        value: '0.5 sec',
        icon: 'arrow'
      }
    ],
    callout:
      'دقة رقمية من الملف (ص. 8): عند زيادة معدل نبض القلب (Tachycardia) ينخفض زمن الانبساط بدرجة أكبر بكثير من زمن الانقباض، مما قد يقلل تروية الشرايين التاجية.',
    keyFacts: [
      {
        text: 'مدة الدورة القلبية الكلية ≈ 0.8 ثانية عند HR = 75 bpm (Systole ≈ 0.3s و Diastole ≈ 0.5s).',
        citation: 'ص. 7',
        highYield: true
      },
      {
        text: 'نسبة الامتلاء السلبي للبطين ≈ 80%، بينما يسهم انقباض الأذينين (Atrial Kick) بنحو 20% فقط.',
        citation: 'ص. 8',
        highYield: true
      },
      {
        text: 'يمثل حجم الدم في نهاية الانبساط EDV ≈ 120 mL، وفي نهاية الانقباض ESV ≈ 50 mL.',
        citation: 'ص. 8',
        highYield: true
      },
      {
        text: 'الصوت الثالث S3 ينتج عن الامتلاء السريع في الشباب أو فشل القلب، والرابع S4 عن انقباض الأذين ضد بطين متيبّس.',
        citation: 'ص. 8',
        highYield: false
      }
    ]
  },
  {
    id: 's5',
    order: 5,
    title: 'معادلات النتاج القلبي والضغط الشرياني',
    enSubtitle: 'Cardiac Output & Blood Pressure Equations',
    layout: 'numbers',
    citation: 'ص. 9–10',
    highYield: true,
    narration:
      'النتاج القلبي (CO) هو حجم الدم الذي يضخه كل بطين في الدقيقة، ويساوي معدل النبض مضروباً في حجم الضربة (CO = HR × SV). حجم الضربة (SV) يساوي الفرق بين EDV و ESV (≈ 70 mL). أما نسبة القذف (EF) فتقيس كفاءة البطين الأيسر وتساوي SV مقسوماً على EDV (الطبيعي 55–70%). ويرتبط الضغط الشرياني المتوسط (MAP) بالنتاج القلبي والمقاومة الوعائية الجهازية: MAP = CO × TPR.',
    nodes: [
      {
        label: 'النتاج القلبي',
        enLabel: 'CO = HR × SV',
        detail: 'مثال قياسي: \u206675 × 70 mL ≈ 5.25 L/min\u2069',
        value: '≈ 5 L/min',
        icon: 'heart'
      },
      {
        label: 'حجم الضربة',
        enLabel: 'SV = EDV − ESV',
        detail: 'الطبيعي: \u2066120 mL − 50 mL = 70 mL\u2069 لكل نبضة',
        value: '70 mL',
        icon: 'activity'
      },
      {
        label: 'نسبة القذف',
        enLabel: 'EF = SV / EDV × 100',
        detail: 'المؤشر الأهم لكفاءة انقباض البطين الأيسر',
        value: '55–70%',
        icon: 'check'
      },
      {
        label: 'متوسط الضغط الشرياني',
        enLabel: 'MAP = DBP + ⅓(PP)',
        detail: 'حيث ضغط النبض \u2066PP = SBP − DBP\u2069 و \u2066MAP = CO × TPR\u2069',
        value: '≈ 93 mmHg',
        icon: 'scale'
      }
    ],
    callout:
      'مثال حسابي من الملف (ص. 10): لمريض ضغطه \u2066120/80 mmHg\u2069 يكون \u2066Pulse Pressure = 40 mmHg\u2069، ويكون \u2066MAP = 80 + 40/3 ≈ 93.3 mmHg\u2069.',
    keyFacts: [
      {
        text: 'المعادلة الأساسية للضغط هي MAP = CO × TPR (المقاومة الطرفية الكلية).',
        citation: 'ص. 9',
        highYield: true
      },
      {
        text: 'يُعطى متوسط الضغط الشرياني وزنياً للانبساطي (⅔ DBP + ⅓ SBP) لأن القلب يقضي وقتاً أطول في الانبساط.',
        citation: 'ص. 10',
        highYield: true
      },
      {
        text: 'انخفاض EF تحت 50% يشير غالباً إلى ضعف في الانقباض البطيني (Systolic Dysfunction).',
        citation: 'ص. 9',
        highYield: false
      },
      {
        text: 'ضغط النبض (Pulse Pressure) يزداد مع تصلّب الشرايين وانخفاض مطاوعة الأبهر (Compliance).',
        citation: 'ص. 10',
        highYield: false
      }
    ]
  },
  {
    id: 's6',
    order: 6,
    title: 'الحمل القبلي والبعدي وقانون فرانك-ستارلنغ',
    enSubtitle: 'Preload vs Afterload & Frank-Starling Law',
    layout: 'compare',
    citation: 'ص. 11–12',
    highYield: true,
    narration:
      'يرتكز فهم تنظيم حجم الضربة (SV) على التفريق بين الحمل القبلي (Preload) والحمل البعدي (Afterload). الحمل القبلي يعبر عن مقدار تمدد الألياف العضلية قبل الانقباض ويمثله EDV؛ وبموجب قانون فرانك-ستارلنغ تؤدي زيادته (ضمن الحد الفسيولوجي) إلى زيادة قوة الانقباض وحجم الضربة. أما الحمل البعدي فهو المقاومة التي يضخ البطين ضدها (ويعكسه ضغط الأبهر)، وزيادته تصعّب القذف وتقلل SV وتزيد ESV.',
    nodes: [
      {
        label: 'قانون فرانك-ستارلنغ',
        enLabel: 'Frank-Starling Law',
        detail: 'كلما زاد العائد الوريدي (EDV) زاد طول الليفة العضلية وزادت قوة الانقباض',
        value: 'EDV ↑ ⇒ SV ↑',
        icon: 'scale'
      },
      {
        label: 'تأثير الودي (Sympathetic)',
        enLabel: 'Positive Inotropy',
        detail: 'يزيد Ca2+ داخل الخلية فيرفع HR وقوة الانقباض (SV) معاً',
        value: 'Ca2+ ↑',
        icon: 'zap'
      },
      {
        label: 'تأثير الحائر (Vagus / Parasympathetic)',
        enLabel: 'Negative Chronotropy',
        detail: 'يؤثر أساساً على SA و AV Nodes ليخفض معدل النبض ولا يضعف البطين مباشرة',
        value: 'HR ↓',
        icon: 'clock'
      }
    ],
    compareLeft: {
      title: 'الحمل القبلي (Preload)',
      items: [
        'شدّ العضلة البطينية قبل الانقباض (EDV).',
        'يرتبط مباشرة بالعائد الوريدي (Venous Return).',
        'زيادته ترفع حجم الضربة SV حسب فرانك-ستارلنغ.',
        'ينخفض في النزيف والجفاف ويزداد مع السوائل الوريدية.'
      ]
    },
    compareRight: {
      title: 'الحمل البعدي (Afterload)',
      items: [
        'المقاومة التي يواجهها البطين لفتح الصمام وقذف الدم.',
        'يعكسه ضغط الشريان الأورطي والمقاومة الوعائية (TPR).',
        'زيادته تقلّل حجم الضربة SV وترفع المتبقي ESV.',
        'يرتفع في ارتفاع ضغط الدم المزمن وتضيّق الصمام الأورطي.'
      ]
    },
    callout:
      'الخلاصة الذهبية (ص. 12): يرفع التحفيز الودي (β1 receptors) كلاً من معدل النبض (Chronotropy) وقوة الانقباض (Inotropy) وسرعة التوصيل (Dromotropy).',
    keyFacts: [
      {
        text: 'يزيد العائد الوريدي بفضل مضخة العضلات الهيكلية ومضخة التنفس والانقباض الوريدي.',
        citation: 'ص. 11',
        highYield: false
      },
      {
        text: 'الفرق الأساسي: Preload يزيد SV، بينما Afterload يقلل SV ويرفع ESV.',
        citation: 'ص. 11',
        highYield: true
      },
      {
        text: 'مستقبلات β1 في القلب تتوسط تأثير النورأدرينالين والأدرينالين عبر رفع cAMP والكالسيوم.',
        citation: 'ص. 12',
        highYield: true
      },
      {
        text: 'يعمل العصب المبهم (Vagus Nerve) عبر مستقبلات M2 على تقليل معدل تفريغ SA Node وإبطاء توصيل AV Node.',
        citation: 'ص. 12',
        highYield: true
      }
    ]
  }
];

export const DEMO_COVERAGE_ITEMS = DEMO_SCENES.flatMap((scene) =>
  scene.keyFacts.map((fact, idx) => ({
    id: `${scene.id}-c${idx + 1}`,
    text: fact.text,
    citation: fact.citation,
    sceneId: scene.id,
    sceneTitle: scene.title,
    highYield: fact.highYield
  }))
);

export const DEMO_PRACTICE_MCQS = [
  {
    id: 'pm1',
    stem: 'ما السبب الرئيسي في كون جدار البطين الأيسر أسمك بنحو 3 أضعاف من البطين الأيمن؟',
    options: [
      'لأنه يضخ حجماً أكبر من الدم في كل دقيقة',
      'لأنه يحتاج لتوليد ضغط مرتفع لتجاوز المقاومة الوعائية الجهازية',
      'لأنه يستقبل الدم من الوريدين الأجوفين العلوي والسفلي',
      'لأنه يحتوي على ألياف بركنجي أبطأ توصيلاً'
    ],
    correctIndex: 1,
    explanation:
      'يضخ البطينان نفس حجم الدم، لكن البطين الأيسر يواجه مقاومة جهازية عالية فيحتاج لتوليد ضغط ~120 mmHg مقابل ~25 mmHg فقط للبطين الأيمن.',
    evidenceQuote: 'سمك جدار البطين الأيسر ≈ 3 أضعاف الأيمن لتوليد ضغط يكفي لتجاوز المقاومة الوعائية الجهازية.',
    citation: 'ص. 2',
    sceneId: 's1',
    topic: 'الدورة الدموية وحجرات القلب',
    highYield: true
  },
  {
    id: 'pm2',
    stem: 'كم يبلغ التأخير الفسيولوجي داخل العقدة الأذينية البطينية (AV Node) وما فائدته؟',
    options: [
      '0.5 ثانية لتثبيط العقدة الجيبية SA Node',
      '0.1 ثانية للسماح بامتلاء البطينين قبل الانقباض',
      '1.0 ثانية لتقليل الضغط الشرياني المتوسط',
      'لا يوجد تأخير في الحالة الطبيعية'
    ],
    correctIndex: 1,
    explanation:
      'يمنح التأخير البالغ 0.1 ثانية الأذينين وقتاً كافياً لإفراغ الدم في البطينين قبل أن يبدأ انقباض البطينين.',
    evidenceQuote: 'التأخير الفسيولوجي في AV Node (≈ 0.1 ثانية) يمنع انقباض الأذينين والبطينين معاً.',
    citation: 'ص. 3',
    sceneId: 's2',
    topic: 'نظام التوصيل الكهربائي',
    highYield: true
  },
  {
    id: 'pm3',
    stem: 'أي أيون يكون مسؤولاً بشكل أساسي عن المرحلة 0 (Phase 0) من جهد الفعل في عضلة البطين؟',
    options: [
      'خروج البوتاسيوم (K+)',
      'دخول الكالسيوم البطيء فقط',
      'دخول الصوديوم السريع (Na+)',
      'دخول الكلور (Cl−)'
    ],
    correctIndex: 2,
    explanation:
      'يفتح جهد الإثارة قنوات الصوديوم السريعة (Fast Na+ channels) في عضلة البطين، بينما يعتمد الطور 0 في SA Node على الكالسيوم.',
    evidenceQuote: 'دخول الصوديوم السريع (Fast Na+ channels) هو المسؤول المباشر عن الطور الصاعد الحاد Phase 0.',
    citation: 'ص. 5',
    sceneId: 's3',
    topic: 'جهد الفعل القلبي',
    highYield: true
  },
  {
    id: 'pm4',
    stem: 'ما الذي يُسبّب ظهور الصوت القلبي الأول (S1 / Lub)؟',
    options: [
      'انغلاق الصمامين الأورطي والرئوي',
      'انغلاق الصمامين ثلاثي الشرفات والتاجي عند بدء انقباض البطينين',
      'امتلاء البطين السلبي في نهاية الانبساط',
      'تدفق الدم داخل الوريد الأجوف العلوي'
    ],
    correctIndex: 1,
    explanation:
      'يرتفع ضغط البطينين عند بدء الانقباض فيُغلق الصمامان الأذينيان البطينيان (Tricuspid & Mitral) مما يُصدر الصوت S1.',
    evidenceQuote: 'انغلاق الصمامات الأذينية البطينية (T/M) يُصدر الصوت الأول S1 (Lub).',
    citation: 'ص. 7',
    sceneId: 's4',
    topic: 'الدورة القلبية وأصوات القلب',
    highYield: true
  },
  {
    id: 'pm5',
    stem: 'إذا كان ضغط دم مريض 120/80 mmHg، فكم يبلغ متوسط الضغط الشرياني (MAP) التقريبي؟',
    options: ['100 mmHg', '93.3 mmHg', '85 mmHg', '40 mmHg'],
    correctIndex: 1,
    explanation:
      'بحسب معادلة MAP = DBP + ⅓(SBP − DBP)، يكون 80 + (40/3) ≈ 93.3 mmHg.',
    evidenceQuote: 'لمريض ضغطه 120/80 mmHg يكون Pulse Pressure = 40 mmHg، ويكون MAP ≈ 93.3 mmHg.',
    citation: 'ص. 10',
    sceneId: 's5',
    topic: 'النتاج القلبي والضغط',
    highYield: true
  },
  {
    id: 'pm6',
    stem: 'ماذا يحدث لحجم الضربة (SV) وحجم نهاية الانقباض (ESV) عند ارتفاع الحمل البعدي (Afterload)؟',
    options: [
      'يزداد SV وينخفض ESV',
      'ينخفض SV ويزداد ESV',
      'يزداد الاثنان معاً',
      'لا يتأثر أي منهما'
    ],
    correctIndex: 1,
    explanation:
      'ارتفاع المقاومة أمام القذف يصعّب تفريغ البطين، فيقل حجم الدم المقذوف (SV) ويبقى دم أكثر داخل البطين (ESV).',
    evidenceQuote: 'زيادته تقلّل حجم الضربة SV وترفع المتبقي ESV.',
    citation: 'ص. 11',
    sceneId: 's6',
    topic: 'Preload و Afterload',
    highYield: true
  }
];

export const DEMO_PRACTICE_SHORT_NOTES = [
  {
    id: 'ps1',
    prompt: 'اشرح باختصار دور مرحلة الهضبة (Phase 2 - Plateau) في جهد الفعل القلبي ولماذا هي ضرورية لعمل القلب.',
    modelAnswer:
      'تحدث مرحلة الهضبة نتيجة توازن دخول أيونات الكالسيوم (Ca2+) عبر قنوات L-type مع خروج أيونات البوتاسيوم (K+). تطيل هذه المرحلة جهد الفعل وفترة الحران المطلقة (ARP)، مما يمنع حدوث التشنج التيتاني (Tetanus) ويضمن للقلب وقتاً للارتخاء والامتلاء بالدم قبل النبضة التالية.',
    rubricPoints: [
      'ذكر توازن دخول Ca2+ وخروج K+',
      'إطالة فترة الحران المطلقة (ARP)',
      'منع التشنج التيتاني (Tetanus) والسماح بالامتلاء بالدم'
    ],
    citation: 'ص. 6',
    sceneId: 's3',
    topic: 'جهد الفعل القلبي',
    highYield: true
  },
  {
    id: 'ps2',
    prompt: 'اذكر العوامل التي تؤثر على النتاج القلبي (CO) مع كتابة المعادلة الأساسية والقيم الطبيعية القياسية.',
    modelAnswer:
      'المعادلة: CO = HR × SV. القيمة القياسية نحو 5–5.25 L/min (حيث HR ≈ 75 bpm و SV = EDV − ESV ≈ 120 − 50 = 70 mL). يتأثر معدل النبض بالجهاز العصبي الذاتي (الودي يرفعه والحائر يخفضه)، بينما يتأثر حجم الضربة بالـ Preload والـ Afterload وقوة الانقباض (Contractility).',
    rubricPoints: [
      'كتابة معادلة CO = HR × SV والقيمة ≈ 5 L/min',
      'تعريف SV = EDV − ESV (≈ 70 mL)',
      'ذكر عوامل تنظيم SV الثلاثة: Preload و Afterload و Contractility'
    ],
    citation: 'ص. 9',
    sceneId: 's5',
    topic: 'النتاج القلبي والضغط',
    highYield: true
  },
  {
    id: 'ps3',
    prompt: 'قارن بإيجاز بين الحمل القبلي (Preload) والحمل البعدي (Afterload) من حيث التعريف والتأثير على حجم الضربة (SV).',
    modelAnswer:
      'الحمل القبلي (Preload) هو شد الألياف العضلية قبل الانقباض ويمثله EDV ويرتبط بالعائد الوريدي؛ زيادته ترفع SV وفق قانون فرانك-ستارلنغ. الحمل البعدي (Afterload) هو المقاومة التي يضخ البطين ضدها ويعكسه ضغط الأبهر والمقاومة الوعائية TPR؛ زيادته تقلل SV وترفع ESV.',
    rubricPoints: [
      'تعريف Preload (EDV / العائد الوريدي)',
      'تعريف Afterload (ضغط الأبهر / TPR)',
      'مقارنة التأثير المعاكس على SV'
    ],
    citation: 'ص. 11',
    sceneId: 's6',
    topic: 'Preload و Afterload',
    highYield: true
  }
];
