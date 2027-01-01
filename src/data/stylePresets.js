export const STYLE_PRESETS = [
  {
    id: 'classic-whiteboard',
    name: 'سبورة بيضاء كلاسيكية',
    enName: 'Classic Whiteboard',
    desc: 'خلفية ناصعة مع خطوط حبر داكنة وتظليل تركوازي وعنبري للامتحان.',
    boardBg: '#FFFFFF',
    stroke: '#1C2430',
    accent: '#0F6B6E',
    accentSoft: '#E6F2F2',
    highlight: '#D47B24',
    highlightSoft: '#FDF1E2',
    muted: '#535F70',
    swatches: ['#FFFFFF', '#1C2430', '#0F6B6E', '#D47B24']
  },
  {
    id: 'warm-sketchnote',
    name: 'ملاحظات دفتر مرسومة',
    enName: 'Sketch Notes',
    desc: 'ورق دافئ مائل للكريمي بأسلوب رسومات اليد وألوان نحاسية هادئة.',
    boardBg: '#FFFDF8',
    stroke: '#2A241D',
    accent: '#B85D26',
    accentSoft: '#FBEDE4',
    highlight: '#2A7856',
    highlightSoft: '#E9F5EF',
    muted: '#65584A',
    swatches: ['#FFFDF8', '#2A241D', '#B85D26', '#2A7856']
  },
  {
    id: 'concept-map',
    name: 'خريطة مفاهيم هادئة',
    enName: 'Concept Map',
    desc: 'تباين طبي مريح مع عقد متصلة وأسهم ناعمة تناسب الفهم المتسلسل.',
    boardBg: '#F6FAF9',
    stroke: '#183034',
    accent: '#0D7068',
    accentSoft: '#DDF0ED',
    highlight: '#C2741E',
    highlightSoft: '#FBF0E1',
    muted: '#4B6366',
    swatches: ['#F6FAF9', '#183034', '#0D7068', '#C2741E']
  },
  {
    id: 'clean-infographic',
    name: 'إنفوجرافيك تعليمي',
    enName: 'Clean Infographic',
    desc: 'توزيع هندسي منظم مع تدرجات زرقاء باردة وأولوية عالية للأرقام.',
    boardBg: '#F8FAFC',
    stroke: '#1E293B',
    accent: '#1D5B79',
    accentSoft: '#E1EFF6',
    highlight: '#C96A2A',
    highlightSoft: '#FCEEE3',
    muted: '#475569',
    swatches: ['#F8FAFC', '#1E293B', '#1D5B79', '#C96A2A']
  }
];

export const DEFAULT_REFERENCE_PROFILE = {
  hasVideo: false,
  fileName: '',
  durationSec: 0,
  width: 0,
  height: 0,
  thumbnails: [],
  presetId: 'classic-whiteboard',
  extractedDescription:
    'نمط افتراضي مرن (Whiteboard / Sketch Notes) جاهز للتعديل تلقائياً بمجرد رفع الفيديو المرجعي الخاص بك.',
  lineStyle: 'مرسوم بخط قلم ناعم ومتزن مع أسهم موجهة',
  pacing: 'عرض تدريجي خطوة بخطوة مع إبراز المصطلحات العلمية',
  paletteNotes: 'حبر داكن أساسي + تركوازي للعلاقات + عنبري لنقاط الامتحان',
  customColors: null
};
