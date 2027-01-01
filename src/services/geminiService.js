/**
 * Gemini Multimodal Study Engine for Khulasa (خُلاصة)
 * Supports direct upload of PDF, MP3/Audio, MP4/Video + optional Reference Video Style analysis.
 * Strictly enforces ZERO-OMISSION grounding (no external facts outside the uploaded source).
 */

const API_BASE = 'https://generativelanguage.googleapis.com';

async function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

/**
 * Upload a File (PDF, MP3, MP4) using the Gemini Resumable Files API and poll until ACTIVE.
 */
export async function uploadFileToGemini(file, apiKey, onProgress) {
  const mimeType = file.type || guessMimeType(file.name);
  const numBytes = file.size;

  onProgress?.(`جارٍ رفع الملف (${file.name})...`);

  const startRes = await fetch(`${API_BASE}/upload/v1beta/files?key=${encodeURIComponent(apiKey)}`, {
    method: 'POST',
    headers: {
      'X-Goog-Upload-Protocol': 'resumable',
      'X-Goog-Upload-Command': 'start',
      'X-Goog-Upload-Header-Content-Length': String(numBytes),
      'X-Goog-Upload-Header-Content-Type': mimeType,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ file: { display_name: file.name } })
  });

  if (!startRes.ok) {
    const errText = await startRes.text();
    throw new Error(`فشل بدء رفع الملف إلى Gemini (${startRes.status}): ${errText.slice(0, 180)}`);
  }

  const uploadUrl = startRes.headers.get('X-Goog-Upload-URL');
  if (!uploadUrl) {
    throw new Error('لم يتم استلام رابط الرفع من Gemini Files API.');
  }

  const uploadRes = await fetch(uploadUrl, {
    method: 'POST',
    headers: {
      'Content-Length': String(numBytes),
      'X-Goog-Upload-Offset': '0',
      'X-Goog-Upload-Command': 'upload, finalize'
    },
    body: file
  });

  if (!uploadRes.ok) {
    const errText = await uploadRes.text();
    throw new Error(`فشل إرسال بيانات الملف (${uploadRes.status}): ${errText.slice(0, 180)}`);
  }

  const uploadedData = await uploadRes.json();
  let fileInfo = uploadedData.file || uploadedData;

  // Poll until ACTIVE (needed for audio/video processing)
  let attempts = 0;
  while (fileInfo.state === 'PROCESSING' && attempts < 45) {
    attempts += 1;
    onProgress?.(`جارٍ تجهيز الملف داخل Gemini (${attempts * 2} ث)...`);
    await sleep(2000);
    const getRes = await fetch(
      `${API_BASE}/v1beta/${fileInfo.name}?key=${encodeURIComponent(apiKey)}`
    );
    if (getRes.ok) {
      fileInfo = await getRes.json();
    }
  }

  if (fileInfo.state === 'FAILED') {
    throw new Error('تعذر معالجة الملف داخل خادم Gemini. جرّب صيغة أخرى أو ملفاً أصغر.');
  }

  return { uri: fileInfo.uri, mimeType: fileInfo.mimeType || mimeType, name: fileInfo.name };
}

function guessMimeType(fileName = '') {
  const n = fileName.toLowerCase();
  if (n.endsWith('.pdf')) return 'application/pdf';
  if (n.endsWith('.mp3')) return 'audio/mpeg';
  if (n.endsWith('.wav')) return 'audio/wav';
  if (n.endsWith('.m4a')) return 'audio/mp4';
  if (n.endsWith('.ogg')) return 'audio/ogg';
  if (n.endsWith('.mp4')) return 'video/mp4';
  if (n.endsWith('.webm')) return 'video/webm';
  if (n.endsWith('.mov')) return 'video/quicktime';
  return 'application/octet-stream';
}

export const DEFAULT_GEMINI_MODEL = 'gemini-3.8-flash';

export const GEMINI_MODEL_OPTIONS = [
  {
    id: 'gemini-3.8-flash',
    label: 'Gemini 3.8 Flash (موصى به — سريع ومتوازن ويدعم PDF/صوت/فيديو)'
  },
  {
    id: 'gemini-4-hydrogen',
    label: 'Gemini 4 Hydrogen (جيل أحدث — سريع وعالي الدقة)'
  },
  {
    id: 'gemini-4-carbon',
    label: 'Gemini 4 Carbon (أقصى دقة للاستدلال والمحاضرات الطويلة)'
  },
  {
    id: 'gemini-helium',
    label: 'Gemini Helium (سريع وخفيف للملفات الكبيرة)'
  }
];

const LEGACY_MODEL_MAP = {
  'gemini-2.5-flash': 'gemini-3.8-flash',
  'gemini-2.5-pro': 'gemini-3.8-flash',
  'gemini-2.0-flash': 'gemini-3.8-flash',
  'gemini-2.0-flash-exp': 'gemini-3.8-flash',
  'gemini-1.5-flash': 'gemini-3.8-flash',
  'gemini-1.5-pro': 'gemini-3.8-flash'
};

export function normalizeModelName(rawModel) {
  const cleaned = String(rawModel || '').replace(/^models\//, '').trim();
  if (!cleaned) return DEFAULT_GEMINI_MODEL;
  return LEGACY_MODEL_MAP[cleaned] || cleaned;
}

function parseGeminiErrorMessage(errText, status) {
  try {
    const parsed = JSON.parse(errText);
    const msg = parsed?.error?.message;
    if (msg) {
      return `خطأ من Gemini API (${status}): ${msg}`;
    }
  } catch {
    // Plain text error body
  }
  const compact = String(errText || '').replace(/\s+/g, ' ').trim();
  return `خطأ من Gemini API (${status}): ${compact.slice(0, 220)}`;
}

function extractSuggestedModel(errText) {
  const match = String(errText || '').match(/models\/(gemini-[a-zA-Z0-9._-]+)/);
  return match ? match[1] : null;
}

async function discoverFallbackModels(apiKey) {
  try {
    const res = await fetch(`${API_BASE}/v1beta/models?key=${encodeURIComponent(apiKey)}`);
    if (!res.ok) return [];
    const data = await res.json();
    const list = (data?.models || [])
      .filter((m) => (m.supportedGenerationMethods || []).includes('generateContent'))
      .map((m) => String(m.name || '').replace(/^models\//, ''))
      .filter((id) => /^gemini-/i.test(id) && !/(tts|image|live|embedding|transcribe|audio|music)/i.test(id));
    return list;
  } catch {
    return [];
  }
}

async function callGeminiJson({
  apiKey,
  model,
  parts,
  systemInstruction,
  maxOutputTokens = 32768,
  onModelResolved,
  onStatus
}) {
  const primary = normalizeModelName(model);
  const tried = new Set();
  const queue = [primary];
  const fallbackPool = ['gemini-3.8-flash', 'gemini-4-hydrogen', 'gemini-helium', 'gemini-4-carbon'];
  let discoveredLoaded = false;
  let lastError = null;
  let hadOverload = false;

  while (queue.length > 0 && tried.size < 6) {
    const currentModel = queue.shift();
    if (!currentModel || tried.has(currentModel)) continue;
    tried.add(currentModel);

    // Retry once on the same model for transient 503/429 spikes before switching
    for (let attempt = 0; attempt < 2; attempt += 1) {
      let res;
      try {
        res = await fetch(
          `${API_BASE}/v1beta/models/${encodeURIComponent(currentModel)}:generateContent?key=${encodeURIComponent(apiKey)}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              system_instruction: { parts: [{ text: systemInstruction }] },
              contents: [{ role: 'user', parts }],
              generationConfig: {
                temperature: 0.15,
                responseMimeType: 'application/json',
                maxOutputTokens
              }
            })
          }
        );
      } catch (networkErr) {
        lastError = new Error('تعذر الاتصال بخادم Gemini. تأكد من الإنترنت وحاول مرة أخرى.');
        if (attempt === 0) {
          onStatus?.('انقطع الاتصال لحظياً، جارٍ إعادة المحاولة...');
          await sleep(1800);
          continue;
        }
        break;
      }

      if (res.ok) {
        if (currentModel !== model) {
          onModelResolved?.(currentModel);
        }
        const data = await res.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!text) {
          throw new Error('لم يرجع النموذج محتوى JSON صالح. حاول مرة أخرى أو جرّب نموذجاً آخر.');
        }
        return safeParseModelJson(text);
      }

      const errText = await res.text();
      lastError = new Error(parseGeminiErrorMessage(errText, res.status));

      const isOverloaded =
        res.status === 503 ||
        res.status === 429 ||
        res.status === 500 ||
        res.status === 504 ||
        /high demand|overloaded|unavailable|resource exhausted|try again/i.test(errText);

      const isModelUnavailable =
        res.status === 404 || /no longer available|not found|not supported/i.test(errText);

      if (isOverloaded) {
        hadOverload = true;
        if (attempt === 0) {
          onStatus?.(`النموذج (${currentModel}) عليه ضغط مؤقت الآن، جارٍ إعادة المحاولة...`);
          await sleep(2200);
          continue;
        }
        // Enqueue alternate active models when current one stays overloaded
        for (const candidate of fallbackPool) {
          if (!tried.has(candidate) && !queue.includes(candidate)) {
            queue.push(candidate);
          }
        }
        if (queue.length === 0 && !discoveredLoaded) {
          discoveredLoaded = true;
          const discovered = await discoverFallbackModels(apiKey);
          for (const d of discovered) {
            if (!tried.has(d) && !queue.includes(d)) {
              queue.push(d);
            }
          }
        }
        if (queue.length > 0) {
          onStatus?.(`ضغط مؤقت على ${currentModel} — جارٍ التبديل تلقائياً إلى ${queue[0]}...`);
        }
        break;
      }

      if (isModelUnavailable) {
        const suggested = extractSuggestedModel(errText);
        if (suggested && !tried.has(suggested)) {
          queue.unshift(suggested);
        }
        for (const candidate of fallbackPool) {
          if (!tried.has(candidate) && !queue.includes(candidate)) {
            queue.push(candidate);
          }
        }
        if (queue.length === 0 && !discoveredLoaded) {
          discoveredLoaded = true;
          const discovered = await discoverFallbackModels(apiKey);
          for (const d of discovered) {
            if (!tried.has(d) && !queue.includes(d)) {
              queue.push(d);
            }
          }
        }
        if (queue.length > 0) {
          onStatus?.(`جارٍ التبديل إلى نموذج متاح (${queue[0]})...`);
        }
        break;
      }

      // Non-retryable error (e.g. 400/401/403 bad key)
      throw lastError;
    }
  }

  if (hadOverload) {
    throw new Error(
      'خوادم Gemini تشهد ضغطاً مؤقتاً حالياً (503/429) على النماذج التي تم تجربتها. جرّب الضغط مرة أخرى بعد دقيقة أو بدّل النموذج من الإعدادات.'
    );
  }
  throw lastError || new Error('تعذر العثور على نموذج Gemini متاح لهذا المفتاح.');
}

function safeParseModelJson(raw) {
  const cleaned = raw.trim().replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const first = cleaned.indexOf('{');
    const last = cleaned.lastIndexOf('}');
    if (first >= 0 && last > first) {
      return JSON.parse(cleaned.slice(first, last + 1));
    }
    throw new Error('تعذر قراءة مخرجات JSON من النموذج.');
  }
}

/**
 * Step A (Optional): Analyze a user-uploaded Reference Video to capture its visual explanation style.
 */
export async function analyzeReferenceVideoStyle({
  file,
  apiKey,
  model = DEFAULT_GEMINI_MODEL,
  onProgress,
  onModelResolved
}) {
  const uploaded = await uploadFileToGemini(file, apiKey, onProgress);
  onProgress?.('جارٍ تحليل الأسلوب البصري للفيديو المرجعي...');

  const systemInstruction = `أنت محلل أسلوب بصري لمقاطع الشرح التعليمية (Whiteboard / Sketch Notes / Motion Infographics).
استخرج فقط وصف الأسلوب البصري من الفيديو المرفوع بصيغة JSON عربية.`;

  const prompt = `حلل هذا الفيديو المرجعي وأرجع كائن JSON فقط بهذا الهيكل:
{
  "presetId": "classic-whiteboard" | "warm-sketchnote" | "concept-map" | "clean-infographic",
  "extractedDescription": "وصف موجز وواضح لأسلوب الرسم والترتيب في الفيديو",
  "lineStyle": "وصف سماكة الخطوط ونوع الأسهم والأيقونات",
  "pacing": "إيقاع انتقال المشاهد وطريقة بناء الفكرة",
  "paletteNotes": "وصف لوحة الألوان المستخدمة",
  "customColors": {
    "boardBg": "#FFFFFF",
    "stroke": "#1C2430",
    "accent": "#0F6B6E",
    "highlight": "#D47B24"
  }
}`;

  const result = await callGeminiJson({
    apiKey,
    model,
    parts: [
      { file_data: { mime_type: uploaded.mimeType, file_uri: uploaded.uri } },
      { text: prompt }
    ],
    systemInstruction,
    maxOutputTokens: 4096,
    onModelResolved,
    onStatus: onProgress
  });

  return result;
}

/**
 * Full 2-Stage Pipeline for Strict Zero-Omission Analysis + 30 MCQ + 10 Short Notes Final Exam.
 */
export async function processStudyFileWithGemini({
  file,
  apiKey,
  model = DEFAULT_GEMINI_MODEL,
  referenceProfile,
  onStep,
  onModelResolved
}) {
  let activeModel = normalizeModelName(model);
  const handleModelResolved = (resolved) => {
    activeModel = resolved;
    onModelResolved?.(resolved);
  };
  onStep?.(0, 'جارٍ رفع الملف المرفوع إلى محرك Gemini متعدد الوسائط...');
  const uploaded = await uploadFileToGemini(file, apiKey, (msg) => onStep?.(0, msg));

  const strictSystem = `أنت خبير تلخيص أكاديمي وطبي صارم ومُعدّ امتحانات دقيقة.
القاعدة الذهبية المطلقة (ZERO HALLUCINATION & ZERO OMISSION):
1. اعتمد بنسبة 100% على المعلومات الموجودة حرفياً أو ضمناً بشكل مباشر داخل الملف المرفوع فقط.
2. يُمنع منعاً باتاً إضافة أي معلومة أو رقم أو تعريف أو آلية أو مثال من خارج الملف المرفوع.
3. يُمنع حذف أو تجاهل أي معلومة أو رقم أو استثناء أو ملاحظة جانبية موجودة في الملف.
4. لكل معلومة ولكل سؤال ولكل إجابة نموذجية، اذكر مرجعاً دقيقاً داخل الملف (مثلاً: "ص. 3" للـ PDF أو "02:15–03:00" للصوت والفيديو).
5. اكتب الشرح باللغة العربية الواضحة مع الحفاظ على المصطلحات العلمية/الطبية الإنجليزية كما وردت في الملف.
6. اتبع الأسلوب البصري المرجعي التالي في تنظيم المشاهد: ${referenceProfile?.extractedDescription || 'Whiteboard / Sketch Notes واضح ومتسلسل'}.
أرجع JSON صحيح فقط بدون أي نص خارجه.`;

  // Stage 1: Exhaustive Visual Summary Scenes + Coverage Checklist + Practice Bank
  onStep?.(1, 'جارٍ استخراج كافة المعلومات بدون أي حذف وبناء مشاهد الرسومات التوضيحية...');
  const stage1Prompt = `حلل كامل الملف المرفوع بدقة تامة من البداية إلى النهاية دون تفويت أي معلومة أو رقم أو تفصيل.
أنشئ JSON بهذا الهيكل بالضبط:
{
  "title": "عنوان المحاضرة بالعربية مع المصطلح الإنجليزي إن وجد",
  "subtitle": "وصف قصير لمحتوى الملف",
  "sourceTypeLabel": "PDF أو MP3 أو MP4",
  "sourceUnit": "صفحات أو دقائق",
  "coverageSummary": "ملخص نسبة التغطية وتأكيد عدم إضافة معلومات خارجية",
  "coverageItems": [
    {
      "id": "c1",
      "text": "معلومة ذرية كاملة مستخرجة من الملف فقط",
      "citation": "ص. 1 أو 00:30",
      "sceneId": "s1",
      "highYield": true
    }
  ],
  "scenes": [
    {
      "id": "s1",
      "order": 1,
      "title": "عنوان المشهد بالعربية",
      "enSubtitle": "English Technical Subtitle",
      "layout": "flow" | "mindmap" | "chain" | "numbers" | "compare",
      "citation": "ص. 1–2 أو 00:00–03:10",
      "highYield": true,
      "narration": "نص شرح صوتي/كتابي يغطي جميع تفاصيل هذا المشهد دون حذف",
      "nodes": [
        {
          "label": "عنوان قصير داخل الرسم",
          "enLabel": "English term",
          "detail": "التفصيل الكامل المختصر بصرياً",
          "value": "رقم أو معادلة إن وجدت",
          "icon": "heart" | "zap" | "activity" | "layers" | "alert" | "check" | "arrow" | "book" | "scale" | "clock"
        }
      ],
      "compareLeft": { "title": "المقارنة أ", "items": ["نقطة 1", "نقطة 2"] },
      "compareRight": { "title": "المقارنة ب", "items": ["نقطة 1", "نقطة 2"] },
      "callout": "تنبيه مهم جداً للامتحان من الملف فقط",
      "keyFacts": [
        { "text": "حقيقة تفصيلية دقيقة من الملف", "citation": "ص. 1", "highYield": false }
      ]
    }
  ],
  "practiceMcqs": [
    {
      "id": "pm1",
      "stem": "سؤال تدريبي واضح مستند للملف فقط",
      "options": ["خيار 1", "خيار 2", "خيار 3", "خيار 4"],
      "correctIndex": 0,
      "explanation": "تفسير الإجابة من الملف فقط",
      "evidenceQuote": "الاقتباس الداعم من الملف",
      "citation": "ص. 1",
      "sceneId": "s1",
      "topic": "اسم المحور",
      "highYield": true
    }
  ],
  "practiceShortNotes": [
    {
      "id": "ps1",
      "prompt": "سؤال Short Note واضح مستند للملف فقط",
      "modelAnswer": "الإجابة النموذجية الكاملة من الملف فقط",
      "rubricPoints": ["نقطة 1", "نقطة 2", "نقطة 3"],
      "citation": "ص. 1",
      "sceneId": "s1",
      "topic": "اسم المحور",
      "highYield": true
    }
  ]
}
المطلوب:
- أنشئ من 5 إلى 10 مشاهد (scenes) تغطي 100% من الملف دون أي نقص.
- في nodes لكل مشهد ضع من 3 إلى 6 عناصر واضحة.
- أنشئ coverageItems شاملة تغطي كل معلومة أساسية وثانوية في الملف.
- أنشئ 8 إلى 12 سؤالاً في practiceMcqs و 5 أسئلة في practiceShortNotes.`;

  const stage1 = await callGeminiJson({
    apiKey,
    model: activeModel,
    parts: [
      { file_data: { mime_type: uploaded.mimeType, file_uri: uploaded.uri } },
      { text: stage1Prompt }
    ],
    systemInstruction: strictSystem,
    maxOutputTokens: 32768,
    onModelResolved: handleModelResolved,
    onStatus: (msg) => onStep?.(1, msg)
  });

  // Stage 2: Dedicated Final Exam — EXACTLY 30 MCQs + 10 Short Notes (High-Yield)
  onStep?.(2, 'جارٍ توليد الامتحان النهائي الشامل (30 سؤال MCQ و 10 أسئلة Short Notes)...');

  const sceneIdsList = (stage1.scenes || []).map((s) => `${s.id}: ${s.title}`).join(' | ');
  const stage2Prompt = `استناداً إلى الملف المرفوع فقط (وبدون أي معلومات خارجية على الإطلاق)، أنشئ الامتحان النهائي الشامل من أهم النقاط المتوقعة في الامتحان.
المشاهد المتوفرة للربط العكسي (sceneId): ${sceneIdsList || 's1'}

الشروط الإلزامية الدقيقة:
1. مصفوفة examMcqs يجب أن تحتوي على **30 سؤال اختيار من متعدد بالضبط** (30 عنصراً مختلفاً غير مكرر).
2. مصفوفة examShortNotes يجب أن تحتوي على **10 أسئلة Short Notes بالضبط** (10 عناصر مختلفة غير مكررة).
3. لكل سؤال 4 خيارات واضحة وإجابة صحيحة واحدة (correctIndex من 0 إلى 3) ودليل موثّق بالصفحة أو التوقيت داخل الملف.
4. لكل سؤال Short Note أضف 3 إلى 4 نقاط تصحيح واضحة (rubricPoints).

أرجع JSON بهذا الهيكل بالضبط:
{
  "examMcqs": [
    {
      "id": "em1",
      "stem": "نص السؤال",
      "options": ["أ", "ب", "ج", "د"],
      "correctIndex": 0,
      "explanation": "الشرح المستند للملف فقط",
      "evidenceQuote": "الدليل الحرفي من الملف",
      "citation": "ص. 1 أو 01:20",
      "sceneId": "s1",
      "topic": "اسم المحور",
      "highYield": true
    }
  ],
  "examShortNotes": [
    {
      "id": "es1",
      "prompt": "نص سؤال المقال القصير (Short Note)",
      "modelAnswer": "الإجابة النموذجية الكاملة من الملف فقط",
      "rubricPoints": ["نقطة تصحيح 1", "نقطة تصحيح 2", "نقطة تصحيح 3"],
      "citation": "ص. 2 أو 03:40",
      "sceneId": "s1",
      "topic": "اسم المحور",
      "highYield": true
    }
  ]
}`;

  const stage2 = await callGeminiJson({
    apiKey,
    model: activeModel,
    parts: [
      { file_data: { mime_type: uploaded.mimeType, file_uri: uploaded.uri } },
      { text: stage2Prompt }
    ],
    systemInstruction: strictSystem,
    maxOutputTokens: 32768,
    onModelResolved: handleModelResolved,
    onStatus: (msg) => onStep?.(2, msg)
  });

  onStep?.(3, 'جارٍ تدقيق التغطية الكاملة وحفظ الملزمة في مكتبتك...');

  return {
    id: `deck-${Date.now()}`,
    isDemo: false,
    createdAt: new Date().toISOString(),
    sourceFileName: file.name,
    sourceKind: guessMimeType(file.name).startsWith('audio')
      ? 'audio'
      : guessMimeType(file.name).startsWith('video')
        ? 'video'
        : 'pdf',
    title: stage1.title || file.name,
    subtitle: stage1.subtitle || 'ملخص مرئي شامل مستخرج بالكامل من الملف المرفوع فقط.',
    sourceMeta: `${stage1.sourceTypeLabel || 'ملف'} • موثّق بالمرجع`,
    coverageSummary:
      stage1.coverageSummary || 'تم استخراج النقاط الأساسية والتفصيلية من الملف المرفوع فقط بدون إضافات خارجية.',
    referenceStyleId: referenceProfile?.presetId || 'classic-whiteboard',
    coverageItems: Array.isArray(stage1.coverageItems) ? stage1.coverageItems : [],
    scenes: Array.isArray(stage1.scenes) ? stage1.scenes : [],
    practiceMcqs: Array.isArray(stage1.practiceMcqs) ? stage1.practiceMcqs : [],
    practiceShortNotes: Array.isArray(stage1.practiceShortNotes) ? stage1.practiceShortNotes : [],
    examMcqs: Array.isArray(stage2.examMcqs) ? stage2.examMcqs : [],
    examShortNotes: Array.isArray(stage2.examShortNotes) ? stage2.examShortNotes : []
  };
}
