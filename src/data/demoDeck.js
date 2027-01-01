import {
  DEMO_SCENES,
  DEMO_COVERAGE_ITEMS,
  DEMO_PRACTICE_MCQS,
  DEMO_PRACTICE_SHORT_NOTES
} from './demoDeckScenes';
import { DEMO_EXAM_MCQS, DEMO_EXAM_SHORT_NOTES } from './demoDeckExam';

export const DEMO_DECK = {
  id: 'demo-cardiac-physiology',
  isDemo: true,
  createdAt: '2026-12-23T00:00:00.000Z',
  sourceFileName: 'Cardiac_Physiology_Lecture.pdf',
  sourceKind: 'pdf',
  title: 'فسيولوجيا القلب والدورة الدموية',
  enTitle: 'Cardiac Physiology & Hemodynamics',
  subtitle: 'محاضرة نموذجية متكاملة (12 صفحة) توضح طريقة التلخيص بالرسومات التوضيحية بدون أي حذف مع امتحان 30 MCQ و 10 Short Notes.',
  sourceMeta: 'PDF • 12 صفحة • مثال تفاعلي موثّق',
  coverageSummary:
    'تم استخراج 24 معلومة ذرية من كامل الصفحات (ص. 1 إلى ص. 12) وربط كل معلومة بمشهد رسم توضيحي محدد مع صفر معلومات خارجية.',
  referenceStyleId: 'classic-whiteboard',
  coverageItems: DEMO_COVERAGE_ITEMS,
  scenes: DEMO_SCENES,
  practiceMcqs: DEMO_PRACTICE_MCQS,
  practiceShortNotes: DEMO_PRACTICE_SHORT_NOTES,
  examMcqs: DEMO_EXAM_MCQS,
  examShortNotes: DEMO_EXAM_SHORT_NOTES
};
