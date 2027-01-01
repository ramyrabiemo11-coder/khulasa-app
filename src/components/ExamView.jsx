import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Flag,
  Pause,
  Play,
  Printer,
  RotateCcw,
  Sparkles,
  XCircle
} from 'lucide-react';

const LETTERS = ['A', 'B', 'C', 'D'];

function formatTimer(totalSec) {
  const s = Math.max(0, totalSec);
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export default function ExamView({ deck, onJumpToScene }) {
  const examMcqs = deck?.examMcqs || [];
  const examShorts = deck?.examShortNotes || [];

  const [phase, setPhase] = useState('intro'); // intro | active | results
  const [durationMin, setDurationMin] = useState(60);
  const [secondsLeft, setSecondsLeft] = useState(60 * 60);
  const [paused, setPaused] = useState(false);

  const [section, setSection] = useState('mcq'); // mcq | short
  const [currentIndex, setCurrentIndex] = useState(0);
  const [mcqAnswers, setMcqAnswers] = useState({});
  const [shortAnswers, setShortAnswers] = useState({});
  const [flagged, setFlagged] = useState({});
  const [rubricChecks, setRubricChecks] = useState({});
  const [showNav, setShowNav] = useState(true);

  useEffect(() => {
    setPhase('intro');
    setMcqAnswers({});
    setShortAnswers({});
    setFlagged({});
    setRubricChecks({});
    setCurrentIndex(0);
    setSection('mcq');
  }, [deck?.id]);

  useEffect(() => {
    if (phase !== 'active' || paused) return;
    const t = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setPhase('results');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [phase, paused]);

  const startExam = () => {
    setMcqAnswers({});
    setShortAnswers({});
    setFlagged({});
    setRubricChecks({});
    setSecondsLeft(durationMin * 60);
    setPaused(false);
    setSection('mcq');
    setCurrentIndex(0);
    setPhase('active');
  };

  const mcqAnsweredCount = examMcqs.filter((q) => mcqAnswers[q.id] !== undefined).length;
  const shortAnsweredCount = examShorts.filter((q) => (shortAnswers[q.id] || '').trim().length > 0).length;
  const totalAnswered = mcqAnsweredCount + shortAnsweredCount;
  const totalQuestions = examMcqs.length + examShorts.length;

  const mcqScore = useMemo(
    () => examMcqs.filter((q) => mcqAnswers[q.id] === q.correctIndex).length,
    [examMcqs, mcqAnswers]
  );

  // Short notes scoring: each of the 10 Short Notes is worth 3 marks (total 30), pro-rated by rubric checkboxes
  const shortScores = useMemo(() => {
    let earned = 0;
    const maxTotal = examShorts.length * 3;
    examShorts.forEach((sn) => {
      const totalPts = sn.rubricPoints?.length || 1;
      const checkedPts = (sn.rubricPoints || []).filter(
        (_, i) => rubricChecks[`${sn.id}-${i}`]
      ).length;
      earned += (checkedPts / totalPts) * 3;
    });
    return { earned: Math.round(earned * 10) / 10, maxTotal };
  }, [examShorts, rubricChecks]);

  const combinedMax = examMcqs.length + shortScores.maxTotal;
  const combinedEarned = Math.round((mcqScore + shortScores.earned) * 10) / 10;
  const combinedPct = combinedMax ? Math.round((combinedEarned / combinedMax) * 100) : 0;

  // Weak topics analysis from wrong MCQs
  const weakTopics = useMemo(() => {
    const map = {};
    examMcqs.forEach((q) => {
      if (mcqAnswers[q.id] !== q.correctIndex) {
        const key = q.topic || 'محور عام';
        if (!map[key]) map[key] = { topic: key, count: 0, sceneId: q.sceneId };
        map[key].count += 1;
      }
    });
    return Object.values(map).sort((a, b) => b.count - a.count);
  }, [examMcqs, mcqAnswers]);

  if (!deck) return null;

  /* ---------------- INTRO PHASE ---------------- */
  if (phase === 'intro') {
    return (
      <div className="stack-lg">
        <div className="page-header" style={{ marginBottom: 0 }}>
          <h1 className="page-title">الامتحان النهائي الشامل</h1>
          <p className="page-subtitle">
            امتحان مُركّز من أهم النقاط المتوقعة داخل الملف المرفوع فقط — بدون أي سؤال من خارج المصدر.
          </p>
        </div>

        <section className="card stack-md">
          <div className="row-between">
            <div>
              <div className="small muted">الملزمة المختبرة</div>
              <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>{deck.title}</div>
            </div>
            <span className="cite-chip">{deck.sourceFileName}</span>
          </div>

          <div className="stats-strip" style={{ marginBottom: 0 }}>
            <div className="stat-tile">
              <span className="stat-value">{examMcqs.length}</span>
              <span className="stat-label">سؤال اختيار من متعدد (MCQ)</span>
            </div>
            <div className="stat-tile">
              <span className="stat-value">{examShorts.length}</span>
              <span className="stat-label">سؤال Short Notes</span>
            </div>
            <div className="stat-tile">
              <span className="stat-value">{combinedMax}</span>
              <span className="stat-label">مجموع الدرجات الكلي</span>
            </div>
            <div className="stat-tile">
              <span className="stat-value">100%</span>
              <span className="stat-label">مستند للملف فقط</span>
            </div>
          </div>

          <div className="notice notice-info">
            <Sparkles size={18} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>
              يتم تصحيح الـ <strong>30 سؤال MCQ</strong> تلقائياً فور التسليم، بينما تُصحَّح الـ{' '}
              <strong>10 أسئلة Short Notes</strong> بقائمة نقاط تصحيح مستخرجة حرفياً من الملف مع ربط
              مباشر بكل رسم توضيحي للمراجعة.
            </span>
          </div>

          <div className="row-between">
            <div className="row-wrap">
              <span className="small" style={{ fontWeight: 700 }}>
                <Clock size={14} style={{ display: 'inline', verticalAlign: '-2px' }} /> مدة الامتحان:
              </span>
              <div className="segmented">
                {[45, 60, 90].map((m) => (
                  <button
                    key={m}
                    className={`seg-btn ${durationMin === m ? 'active' : ''}`}
                    onClick={() => setDurationMin(m)}
                  >
                    {m} دقيقة
                  </button>
                ))}
              </div>
            </div>

            <button
              className="btn btn-primary btn-lg"
              onClick={startExam}
              id="btn-start-final-exam"
            >
              <ClipboardCheck size={18} />
              ابدأ الامتحان الآن
            </button>
          </div>
        </section>
      </div>
    );
  }

  /* ---------------- ACTIVE EXAM PHASE ---------------- */
  if (phase === 'active') {
    const activeList = section === 'mcq' ? examMcqs : examShorts;
    const item = activeList[currentIndex] || activeList[0];
    const flagKey = `${section}-${item.id}`;
    const isFlagged = !!flagged[flagKey];

    return (
      <div className="stack-md">
        {/* Sticky Bar */}
        <div className="exam-sticky-bar">
          <div className="row-wrap">
            <span className={`timer-pill ${secondsLeft < 300 ? 'urgent' : ''}`}>
              <Clock size={15} />
              {formatTimer(secondsLeft)}
            </span>
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => setPaused((p) => !p)}
            >
              {paused ? <Play size={14} /> : <Pause size={14} />}
              {paused ? 'استئناف' : 'إيقاف مؤقت'}
            </button>
          </div>

          <div className="row-wrap">
            <span className="small mono" style={{ fontWeight: 600 }}>
              {totalAnswered}/{totalQuestions} مجاب
            </span>
            <button
              className="btn btn-highlight btn-sm"
              onClick={() => setPhase('results')}
              id="btn-submit-exam"
            >
              تسليم وتصحيح الامتحان
            </button>
          </div>
        </div>

        {/* Section Switcher */}
        <div className="row-between">
          <div className="segmented">
            <button
              className={`seg-btn ${section === 'mcq' ? 'active' : ''}`}
              onClick={() => {
                setSection('mcq');
                setCurrentIndex(0);
              }}
            >
              القسم 1: MCQ ({mcqAnsweredCount}/{examMcqs.length})
            </button>
            <button
              className={`seg-btn ${section === 'short' ? 'active' : ''}`}
              onClick={() => {
                setSection('short');
                setCurrentIndex(0);
              }}
            >
              القسم 2: Short Notes ({shortAnsweredCount}/{examShorts.length})
            </button>
          </div>

          <button
            className="btn btn-secondary btn-sm"
            onClick={() => setShowNav((s) => !s)}
          >
            {showNav ? 'إخفاء خريطة الأسئلة' : 'إظهار خريطة الأسئلة'}
          </button>
        </div>

        {/* Question Card */}
        {section === 'mcq' ? (
          <article className="mcq-card">
            <div className="mcq-meta">
              <div className="row-wrap">
                <span className="mono small" style={{ fontWeight: 700, color: 'var(--accent)' }}>
                  MCQ {currentIndex + 1} / {examMcqs.length}
                </span>
                <span className="en-pill">{item.topic}</span>
                <span className="cite-chip">{item.citation}</span>
              </div>
              <button
                className={`btn btn-sm ${isFlagged ? 'btn-highlight' : 'btn-secondary'}`}
                onClick={() => setFlagged((f) => ({ ...f, [flagKey]: !f[flagKey] }))}
              >
                <Flag size={13} />
                {isFlagged ? 'مُعلّم للمراجعة' : 'علامة للمراجعة'}
              </button>
            </div>

            <h2 className="mcq-stem">{item.stem}</h2>

            <div className="options-list">
              {item.options.map((opt, oi) => {
                const selected = mcqAnswers[item.id] === oi;
                return (
                  <button
                    key={oi}
                    className={`option-btn ${selected ? 'selected' : ''}`}
                    onClick={() => setMcqAnswers((prev) => ({ ...prev, [item.id]: oi }))}
                  >
                    <span className="option-letter">{LETTERS[oi]}</span>
                    <span style={{ flex: 1 }}>{opt}</span>
                  </button>
                );
              })}
            </div>
          </article>
        ) : (
          <article className="mcq-card">
            <div className="mcq-meta">
              <div className="row-wrap">
                <span className="mono small" style={{ fontWeight: 700, color: 'var(--highlight-ink)' }}>
                  Short Note {currentIndex + 1} / {examShorts.length}
                </span>
                <span className="en-pill">{item.topic}</span>
                <span className="cite-chip">{item.citation}</span>
              </div>
              <button
                className={`btn btn-sm ${isFlagged ? 'btn-highlight' : 'btn-secondary'}`}
                onClick={() => setFlagged((f) => ({ ...f, [flagKey]: !f[flagKey] }))}
              >
                <Flag size={13} />
                {isFlagged ? 'مُعلّم للمراجعة' : 'علامة للمراجعة'}
              </button>
            </div>

            <h2 className="mcq-stem">{item.prompt}</h2>

            <div>
              <label className="field-label" htmlFor={`exam-sn-${item.id}`}>
                اكتب إجابتك المختصرة هنا (3 درجات)
              </label>
              <textarea
                id={`exam-sn-${item.id}`}
                className="textarea"
                style={{ minHeight: 140 }}
                placeholder="نظّم إجابتك في نقاط واضحة معتمدة على المحاضرة..."
                value={shortAnswers[item.id] || ''}
                onChange={(e) =>
                  setShortAnswers((prev) => ({ ...prev, [item.id]: e.target.value }))
                }
              />
            </div>
          </article>
        )}

        {/* Prev / Next */}
        <div className="row-between">
          <button
            className="btn btn-secondary"
            disabled={currentIndex === 0 && section === 'mcq'}
            onClick={() => {
              if (currentIndex > 0) setCurrentIndex((i) => i - 1);
              else if (section === 'short') {
                setSection('mcq');
                setCurrentIndex(examMcqs.length - 1);
              }
            }}
          >
            السؤال السابق
          </button>

          {section === 'mcq' && currentIndex === examMcqs.length - 1 ? (
            <button
              className="btn btn-primary"
              onClick={() => {
                setSection('short');
                setCurrentIndex(0);
              }}
            >
              الانتقال لقسم Short Notes
            </button>
          ) : section === 'short' && currentIndex === examShorts.length - 1 ? (
            <button className="btn btn-highlight" onClick={() => setPhase('results')}>
              إنهاء وتسليم الامتحان
            </button>
          ) : (
            <button
              className="btn btn-primary"
              onClick={() => setCurrentIndex((i) => Math.min(i + 1, activeList.length - 1))}
            >
              السؤال التالي
            </button>
          )}
        </div>

        {/* Question Navigator Grid */}
        {showNav && (
          <section className="card stack-sm">
            <div className="small" style={{ fontWeight: 700 }}>
              خريطة أسئلة الامتحان ({section === 'mcq' ? '1–30 MCQ' : '1–10 Short Notes'})
            </div>
            <div className="q-grid">
              {activeList.map((q, idx) => {
                const answered =
                  section === 'mcq'
                    ? mcqAnswers[q.id] !== undefined
                    : (shortAnswers[q.id] || '').trim().length > 0;
                const fl = !!flagged[`${section}-${q.id}`];
                const isCur = idx === currentIndex;
                return (
                  <button
                    key={q.id}
                    className={`q-dot ${answered ? 'answered' : ''} ${isCur ? 'current' : ''} ${fl ? 'flagged' : ''}`}
                    onClick={() => setCurrentIndex(idx)}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </section>
        )}
      </div>
    );
  }

  /* ---------------- RESULTS & RUBRIC GRADING PHASE ---------------- */
  const radius = 50;
  const circ = 2 * Math.PI * radius;
  const offset = circ - (combinedPct / 100) * circ;

  return (
    <div className="stack-lg">
      <div className="row-between">
        <div>
          <h1 className="page-title" style={{ marginBottom: 2 }}>
            تقرير النتيجة والتصحيح التفصيلي
          </h1>
          <div className="small muted">{deck.title}</div>
        </div>
        <div className="row-wrap no-print">
          <button className="btn btn-secondary btn-sm" onClick={() => window.print()}>
            <Printer size={15} /> طباعة الورقة ونموذج الإجابة
          </button>
          <button className="btn btn-primary btn-sm" onClick={startExam}>
            <RotateCcw size={15} /> إعادة الامتحان
          </button>
        </div>
      </div>

      {/* Score Banner */}
      <section className="score-banner">
        <div className="score-ring">
          <svg width="120" height="120" viewBox="0 0 120 120">
            <circle
              cx="60"
              cy="60"
              r={radius}
              fill="none"
              stroke="var(--bg-paper-deep)"
              strokeWidth="10"
            />
            <circle
              cx="60"
              cy="60"
              r={radius}
              fill="none"
              stroke={
                combinedPct >= 75
                  ? 'var(--success)'
                  : combinedPct >= 50
                    ? 'var(--highlight)'
                    : 'var(--danger)'
              }
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circ}
              strokeDashoffset={offset}
              transform="rotate(-90 60 60)"
              style={{ transition: 'stroke-dashoffset 500ms ease' }}
            />
          </svg>
          <div className="score-ring-text">
            <div className="mono" style={{ fontSize: '1.35rem', fontWeight: 700 }}>
              {combinedPct}%
            </div>
            <div className="small muted">الدرجة</div>
          </div>
        </div>

        <div className="stack-sm">
          <div style={{ fontWeight: 700, fontSize: '1.15rem' }}>
            <span className="mono">{combinedEarned} / {combinedMax}</span> درجة كلية
          </div>
          <div className="row-wrap">
            <span className="cite-chip" style={{ fontSize: '0.82rem', padding: '5px 12px' }}>
              MCQs: {mcqScore} / {examMcqs.length}
            </span>
            <span className="yield-chip" style={{ fontSize: '0.82rem', padding: '5px 12px' }}>
              <span className="ltr">Short Notes: {shortScores.earned} / {shortScores.maxTotal}</span>
            </span>
          </div>
          <p className="small muted" style={{ margin: 0 }}>
            انزل بالأسفل لتفعيل علامات التصحيح لأسئلة Short Notes العشرة، وستُحدَّث درجتك النهائية
            فوراً بدقة.
          </p>
        </div>
      </section>

      {/* Weak Topics Diagnostic */}
      {weakTopics.length > 0 && (
        <section className="card stack-sm">
          <h2 className="section-title">محاور تحتاج مراجعة سريعة (حسب أخطاء MCQ)</h2>
          <div className="facts-grid">
            {weakTopics.map((wt) => (
              <div className="fact-item" key={wt.topic}>
                <div className="row-between">
                  <strong>{wt.topic}</strong>
                  <span className="cite-chip rtl-cite" style={{ background: 'var(--danger-soft)', color: 'var(--danger)' }}>
                    {wt.count} خطأ
                  </span>
                </div>
                {wt.sceneId && (
                  <button
                    className="btn btn-soft btn-sm no-print"
                    style={{ width: 'fit-content' }}
                    onClick={() => onJumpToScene(wt.sceneId)}
                  >
                    راجع الرسم التوضيحي للمحور
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Detailed Short Notes Self-Grading Rubric */}
      <section className="stack-md">
        <h2 className="section-title">
          تصحيح أسئلة Short Notes العشرة ({examShorts.length} أسئلة × 3 درجات)
        </h2>
        {examShorts.map((sn, idx) => {
          const totalPts = sn.rubricPoints?.length || 1;
          const checkedPts = (sn.rubricPoints || []).filter(
            (_, i) => rubricChecks[`${sn.id}-${i}`]
          ).length;
          const score = Math.round((checkedPts / totalPts) * 3 * 10) / 10;

          return (
            <article className="mcq-card" key={sn.id}>
              <div className="mcq-meta">
                <div className="row-wrap">
                  <span className="mono small" style={{ fontWeight: 700, color: 'var(--highlight-ink)' }}>
                    SN {idx + 1}
                  </span>
                  <span className="cite-chip rtl-cite">{sn.citation}</span>
                </div>
                <span className="small" style={{ fontWeight: 700 }}>
                  <span className="mono">{score} / 3</span> درجات
                </span>
              </div>

              <h3 className="mcq-stem">{sn.prompt}</h3>

              {shortAnswers[sn.id] && (
                <div className="card-flat small">
                  <strong>إجابتك:</strong> {shortAnswers[sn.id]}
                </div>
              )}

              <div className="evidence-box">
                <strong>الإجابة النموذجية (من الملف فقط):</strong>
                <div style={{ color: 'var(--ink-primary)' }}>{sn.modelAnswer}</div>
              </div>

              <div className="stack-sm">
                <span className="small" style={{ fontWeight: 700 }}>
                  علّم النقاط التي ذكرتها في إجابتك:
                </span>
                {(sn.rubricPoints || []).map((pt, pi) => {
                  const key = `${sn.id}-${pi}`;
                  const checked = !!rubricChecks[key];
                  return (
                    <button
                      key={key}
                      className={`rubric-item ${checked ? 'checked' : ''}`}
                      onClick={() =>
                        setRubricChecks((prev) => ({ ...prev, [key]: !prev[key] }))
                      }
                    >
                      <span className="check-box">{checked && <Check size={12} />}</span>
                      <span>{pt}</span>
                    </button>
                  );
                })}
              </div>
            </article>
          );
        })}
      </section>

      {/* Full MCQ Answer Key Review */}
      <section className="stack-md">
        <h2 className="section-title">
          مراجعة إجابات الـ {examMcqs.length} سؤال MCQ مع الدليل من الملف
        </h2>
        {examMcqs.map((q, idx) => {
          const picked = mcqAnswers[q.id];
          const isCorrect = picked === q.correctIndex;
          return (
            <article className="mcq-card" key={q.id}>
              <div className="mcq-meta">
                <div className="row-wrap">
                  <span className="mono small" style={{ fontWeight: 700 }}>
                    Q{idx + 1}
                  </span>
                  <span className="cite-chip">{q.citation}</span>
                </div>
                {isCorrect ? (
                  <span className="cite-chip" style={{ background: 'var(--success-soft)', color: 'var(--success)' }}>
                    <CheckCircle2 size={13} /> صحيحة
                  </span>
                ) : (
                  <span className="cite-chip" style={{ background: 'var(--danger-soft)', color: 'var(--danger)' }}>
                    <XCircle size={13} /> {picked === undefined ? 'غير مجاب' : 'خاطئة'}
                  </span>
                )}
              </div>

              <div style={{ fontWeight: 600 }}>{q.stem}</div>

              <div className="small">
                <strong>الإجابة الصحيحة ({LETTERS[q.correctIndex]}):</strong>{' '}
                {q.options[q.correctIndex]}
              </div>
              {picked !== undefined && !isCorrect && (
                <div className="small" style={{ color: 'var(--danger)' }}>
                  <strong>اختيارك ({LETTERS[picked]}):</strong> {q.options[picked]}
                </div>
              )}

              <div className="evidence-box">
                <div>{q.explanation}</div>
                <div className="row-between">
                  <span className="small muted">«{q.evidenceQuote}»</span>
                  {q.sceneId && (
                    <button
                      className="btn btn-soft btn-sm no-print"
                      onClick={() => onJumpToScene(q.sceneId)}
                    >
                      راجع الرسم
                    </button>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}
