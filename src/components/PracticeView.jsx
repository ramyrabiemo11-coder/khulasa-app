import { useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  HelpCircle,
  RotateCcw,
  Sparkles,
  XCircle
} from 'lucide-react';

const LETTERS = ['A', 'B', 'C', 'D'];

export default function PracticeView({ deck, onJumpToScene }) {
  const [tab, setTab] = useState('mcq');
  const [onlyHighYield, setOnlyHighYield] = useState(false);
  const [mcqAnswers, setMcqAnswers] = useState({});
  const [shortDrafts, setShortDrafts] = useState({});
  const [revealedShort, setRevealedShort] = useState({});
  const [masteredShort, setMasteredShort] = useState({});

  const mcqs = useMemo(() => {
    const base = deck?.practiceMcqs || [];
    return onlyHighYield ? base.filter((q) => q.highYield) : base;
  }, [deck, onlyHighYield]);

  const shorts = useMemo(() => {
    const base = deck?.practiceShortNotes || [];
    return onlyHighYield ? base.filter((q) => q.highYield) : base;
  }, [deck, onlyHighYield]);

  const mcqCorrectCount = mcqs.filter((q) => mcqAnswers[q.id] === q.correctIndex).length;
  const mcqAnsweredCount = mcqs.filter((q) => mcqAnswers[q.id] !== undefined).length;
  const shortMasteredCount = shorts.filter((q) => masteredShort[q.id] === 'mastered').length;

  const progressPct =
    tab === 'mcq'
      ? mcqs.length
        ? Math.round((mcqAnsweredCount / mcqs.length) * 100)
        : 0
      : shorts.length
        ? Math.round((shortMasteredCount / shorts.length) * 100)
        : 0;

  if (!deck) return null;

  return (
    <div className="stack-md">
      <div className="row-between">
        <div>
          <h1 className="page-title" style={{ marginBottom: 2 }}>
            بنك التدريب التفاعلي
          </h1>
          <div className="small muted">
            أسئلة MCQs و Short Notes مبنية بالكامل على المعلومات الموجودة في الملف فقط
          </div>
        </div>

        <button
          className="btn btn-secondary btn-sm"
          onClick={() => {
            if (tab === 'mcq') setMcqAnswers({});
            else {
              setRevealedShort({});
              setMasteredShort({});
              setShortDrafts({});
            }
          }}
        >
          <RotateCcw size={14} />
          إعادة المحاولة
        </button>
      </div>

      {/* Controls */}
      <div className="card" style={{ padding: 14 }}>
        <div className="row-between" style={{ marginBottom: 12 }}>
          <div className="segmented">
            <button
              className={`seg-btn ${tab === 'mcq' ? 'active' : ''}`}
              onClick={() => setTab('mcq')}
              id="tab-practice-mcq"
            >
              <HelpCircle size={15} />
              MCQs ({deck.practiceMcqs?.length || 0})
            </button>
            <button
              className={`seg-btn ${tab === 'short' ? 'active' : ''}`}
              onClick={() => setTab('short')}
              id="tab-practice-short"
            >
              <BookOpen size={15} />
              Short Notes ({deck.practiceShortNotes?.length || 0})
            </button>
          </div>

          <button
            className={`btn btn-sm ${onlyHighYield ? 'btn-highlight' : 'btn-secondary'}`}
            onClick={() => setOnlyHighYield((v) => !v)}
          >
            <Sparkles size={14} />
            عالية الأهمية فقط
          </button>
        </div>

        <div className="row-between small muted" style={{ marginBottom: 6 }}>
          <span>
            {tab === 'mcq'
              ? `أجبت على ${mcqAnsweredCount} من ${mcqs.length} (صحيح: ${mcqCorrectCount})`
              : `أتقنت ${shortMasteredCount} من ${shorts.length} بطاقة`}
          </span>
          <span className="mono">{progressPct}%</span>
        </div>
        <div className="progress-track">
          <div
            className={`progress-fill ${progressPct === 100 ? 'success' : ''}`}
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* MCQ List */}
      {tab === 'mcq' && (
        <div className="stack-md">
          {mcqs.map((q, idx) => {
            const picked = mcqAnswers[q.id];
            const answered = picked !== undefined;
            return (
              <article className="mcq-card" key={q.id}>
                <div className="mcq-meta">
                  <div className="row-wrap">
                    <span className="mono small" style={{ fontWeight: 700, color: 'var(--accent)' }}>
                      Q{idx + 1}
                    </span>
                    <span className="en-pill">{q.topic}</span>
                    {q.citation && <span className="cite-chip">{q.citation}</span>}
                  </div>
                  {q.highYield && (
                    <span className="yield-chip">
                      <Sparkles size={11} /> مهم
                    </span>
                  )}
                </div>

                <h3 className="mcq-stem">{q.stem}</h3>

                <div className="options-list">
                  {q.options.map((opt, oi) => {
                    let cls = 'option-btn';
                    if (answered) {
                      if (oi === q.correctIndex) cls += ' correct';
                      else if (oi === picked) cls += ' wrong';
                    }
                    return (
                      <button
                        key={oi}
                        className={cls}
                        disabled={answered}
                        onClick={() => setMcqAnswers((prev) => ({ ...prev, [q.id]: oi }))}
                      >
                        <span className="option-letter">{LETTERS[oi]}</span>
                        <span style={{ flex: 1 }}>{opt}</span>
                        {answered && oi === q.correctIndex && (
                          <CheckCircle2 size={18} color="var(--success)" style={{ flexShrink: 0 }} />
                        )}
                        {answered && oi === picked && oi !== q.correctIndex && (
                          <XCircle size={18} color="var(--danger)" style={{ flexShrink: 0 }} />
                        )}
                      </button>
                    );
                  })}
                </div>

                {answered && (
                  <div className="evidence-box">
                    <div className="row-between">
                      <strong>
                        {picked === q.correctIndex ? 'إجابة صحيحة!' : 'إجابة غير دقيقة — راجع الدليل من الملف:'}
                      </strong>
                      {q.sceneId && (
                        <button
                          className="btn btn-soft btn-sm"
                          onClick={() => onJumpToScene(q.sceneId)}
                        >
                          راجع الرسم التوضيحي
                        </button>
                      )}
                    </div>
                    <div>{q.explanation}</div>
                    {q.evidenceQuote && (
                      <div className="small muted">
                        <strong>الدليل الحرفي ({q.citation}):</strong> «{q.evidenceQuote}»
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* Short Notes List */}
      {tab === 'short' && (
        <div className="stack-md">
          {shorts.map((sn, idx) => {
            const isRevealed = !!revealedShort[sn.id];
            const status = masteredShort[sn.id];
            return (
              <article className="mcq-card" key={sn.id}>
                <div className="mcq-meta">
                  <div className="row-wrap">
                    <span className="mono small" style={{ fontWeight: 700, color: 'var(--highlight-ink)' }}>
                      SN{idx + 1}
                    </span>
                    <span className="en-pill">{sn.topic}</span>
                    {sn.citation && <span className="cite-chip">{sn.citation}</span>}
                  </div>
                  {status === 'mastered' && (
                    <span className="cite-chip" style={{ background: 'var(--success-soft)', color: 'var(--success)' }}>
                      <Check size={12} /> مُتقَن
                    </span>
                  )}
                </div>

                <h3 className="mcq-stem">{sn.prompt}</h3>

                <div>
                  <label className="field-label" htmlFor={`sn-draft-${sn.id}`}>
                    اكتب إجابتك للمراجعة الذاتية (اختياري)
                  </label>
                  <textarea
                    id={`sn-draft-${sn.id}`}
                    className="textarea"
                    placeholder="اكتب النقاط الأساسية كما تتذكرها من الملف..."
                    value={shortDrafts[sn.id] || ''}
                    onChange={(e) =>
                      setShortDrafts((prev) => ({ ...prev, [sn.id]: e.target.value }))
                    }
                  />
                </div>

                <div className="row-between">
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={() =>
                      setRevealedShort((prev) => ({ ...prev, [sn.id]: !prev[sn.id] }))
                    }
                  >
                    {isRevealed ? <EyeOff size={15} /> : <Eye size={15} />}
                    {isRevealed ? 'إخفاء الإجابة النموذجية' : 'إظهار الإجابة النموذجية'}
                  </button>

                  {sn.sceneId && (
                    <button
                      className="btn btn-soft btn-sm"
                      onClick={() => onJumpToScene(sn.sceneId)}
                    >
                      راجع الرسم التوضيحي
                    </button>
                  )}
                </div>

                {isRevealed && (
                  <div className="evidence-box">
                    <strong>الإجابة النموذجية (من الملف فقط — {sn.citation}):</strong>
                    <div style={{ color: 'var(--ink-primary)', lineHeight: 1.7 }}>
                      {sn.modelAnswer}
                    </div>
                    {sn.rubricPoints?.length > 0 && (
                      <div className="stack-sm" style={{ marginTop: 4 }}>
                        <strong className="small">نقاط التقييم المطلوبة:</strong>
                        <ul style={{ margin: 0, paddingInlineStart: 18 }}>
                          {sn.rubricPoints.map((pt, i) => (
                            <li key={i} className="small">
                              {pt}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    <div className="row-wrap" style={{ marginTop: 8 }}>
                      <button
                        className="btn btn-sm"
                        style={{
                          background: status === 'mastered' ? 'var(--success)' : 'var(--success-soft)',
                          color: status === 'mastered' ? '#fff' : 'var(--success)'
                        }}
                        onClick={() =>
                          setMasteredShort((prev) => ({ ...prev, [sn.id]: 'mastered' }))
                        }
                      >
                        <CheckCircle2 size={14} /> أتقنتها
                      </button>
                      <button
                        className="btn btn-sm"
                        style={{
                          background: status === 'review' ? 'var(--highlight)' : 'var(--highlight-soft)',
                          color: status === 'review' ? '#fff' : 'var(--highlight-ink)'
                        }}
                        onClick={() =>
                          setMasteredShort((prev) => ({ ...prev, [sn.id]: 'review' }))
                        }
                      >
                        أحتاج مراجعة
                      </button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
