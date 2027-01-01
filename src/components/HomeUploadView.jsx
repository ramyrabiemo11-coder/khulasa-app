import { useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  FileAudio,
  FileText,
  FileVideo,
  Film,
  Loader2,
  Sparkles,
  Trash2,
  Upload,
  Wand2
} from 'lucide-react';
import { STYLE_PRESETS } from '../data/stylePresets';
import {
  detectFileKind,
  extractVideoReferenceMeta,
  formatDuration,
  formatFileSize
} from '../utils/mediaUtils';

const PROCESSING_STEPS = [
  'رفع الملف وتجهيزه في Gemini',
  'استخراج كامل المعلومات بدون حذف وبناء الرسوم التوضيحية',
  'توليد الامتحان النهائي (30 MCQ + 10 Short Notes)',
  'تدقيق التغطية الكاملة وحفظ الملزمة'
];

export default function HomeUploadView({
  decks,
  activeDeck,
  onSelectDeck,
  onDeleteDeck,
  apiKey,
  referenceProfile,
  onUpdateReference,
  onSelectPreset,
  onGenerateFromFile,
  onAnalyzeRefVideo,
  processingState,
  onNavigate,
  onNotify
}) {
  const studyInputRef = useRef(null);
  const refVideoInputRef = useRef(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [analyzingRef, setAnalyzingRef] = useState(false);

  const handleStudyFilePicked = (file) => {
    if (!file) return;
    const kind = detectFileKind(file);
    if (kind === 'unknown') {
      onNotify('يرجى اختيار ملف بصيغة PDF أو MP3 أو MP4 فقط.', 'warn');
      return;
    }
    setSelectedFile(file);
    onNotify(`تم تجهيز الملف: ${file.name}`);
  };

  const handleRefVideoPicked = async (file) => {
    if (!file) return;
    if (detectFileKind(file) !== 'video') {
      onNotify('يرجى اختيار ملف فيديو مرجعي (MP4 / MOV / WEBM).', 'warn');
      return;
    }
    setAnalyzingRef(true);
    try {
      const meta = await extractVideoReferenceMeta(file);
      let updated = {
        ...referenceProfile,
        hasVideo: true,
        fileName: meta.fileName,
        durationSec: meta.durationSec,
        width: meta.width,
        height: meta.height,
        thumbnails: meta.thumbnails
      };

      if (apiKey) {
        const aiStyle = await onAnalyzeRefVideo(file);
        if (aiStyle) {
          updated = { ...updated, ...aiStyle, hasVideo: true };
        }
        onNotify('تم استخراج الأسلوب البصري من الفيديو المرجعي بنجاح!');
      } else {
        updated.extractedDescription =
          'تم حفظ الفيديو المرجعي واستخراج لقطات المعاينة. أضف مفتاح Gemini من الإعدادات لتحليل الأسلوب تلقائياً، أو اختر القالب الأقرب بالأسفل.';
        onNotify('تم حفظ لقطات الفيديو المرجعي. يمكنك اختيار القالب الأقرب بالأسفل.');
      }
      onUpdateReference(updated);
    } catch (err) {
      onNotify(err.message || 'تعذر قراءة الفيديو المرجعي.', 'danger');
    } finally {
      setAnalyzingRef(false);
    }
  };

  const handleStartProcessing = () => {
    if (!selectedFile) {
      onNotify('اختر ملف PDF أو MP3 أو MP4 أولاً.', 'warn');
      return;
    }
    if (!apiKey) {
      onNotify('لتوليد ملزمة من ملفك الحقيقي، أضف مفتاح Gemini API في تبويب الإعدادات.', 'warn');
      onNavigate('settings');
      return;
    }
    onGenerateFromFile(selectedFile);
  };

  const activeKind = detectFileKind(selectedFile);

  return (
    <div className="stack-lg">
      {/* Hero Banner */}
      <section className="hero-card">
        <div className="hero-copy">
          <h1>
            ارفع محاضرتك، وافهمها <span style={{ color: 'var(--accent)' }}>بالرسومات</span> بدون أي نقص
          </h1>
          <p>
            حوّل ملفات <strong>PDF</strong> و<strong>MP3</strong> و<strong>MP4</strong> إلى لوحات
            تلخيص مرئية بأسلوب السبورة البيضاء، مع التزام تام بمحتوى الملف فقط، وبنك أسئلة، وامتحان
            نهائي مكوّن من <strong>30 سؤال MCQ</strong> و<strong>10 أسئلة Short Notes</strong>.
          </p>
          <div className="hero-actions">
            <button
              className="btn btn-primary btn-lg"
              onClick={() => onNavigate('summary')}
              id="btn-open-summary"
            >
              <BookOpen size={18} />
              استعراض الملخص المرئي
            </button>
            <button
              className="btn btn-secondary btn-lg"
              onClick={() => onNavigate('exam')}
              id="btn-open-exam"
            >
              <ClipboardCheck size={18} />
              الامتحان (30 + 10)
            </button>
          </div>
        </div>
        <div className="hero-media">
          <img
            src="./assets/sketch-hero.jpg"
            alt="رسم توضيحي يمثل تحويل الكتاب إلى مخطط سبورة بيضاء وأسئلة مراجعة"
          />
        </div>
      </section>

      {/* Active Deck Quick Stats */}
      {activeDeck && (
        <section className="stats-strip" aria-label="إحصائيات الملزمة النشطة">
          <div className="stat-tile">
            <span className="stat-value">{activeDeck.scenes?.length || 0}</span>
            <span className="stat-label">مشاهد رسوم توضيحية</span>
          </div>
          <div className="stat-tile">
            <span className="stat-value">{activeDeck.coverageItems?.length || 0}</span>
            <span className="stat-label">معلومة موثّقة بدون حذف</span>
          </div>
          <div className="stat-tile">
            <span className="stat-value">{activeDeck.examMcqs?.length || 0}</span>
            <span className="stat-label">سؤال MCQ بالامتحان</span>
          </div>
          <div className="stat-tile">
            <span className="stat-value">{activeDeck.examShortNotes?.length || 0}</span>
            <span className="stat-label">سؤال Short Notes</span>
          </div>
        </section>
      )}

      {/* Processing Progress */}
      {processingState?.running && (
        <section className="processing-card" role="status" aria-live="polite">
          <div className="row-between">
            <div className="row-wrap">
              <Loader2 size={20} className="spin" color="var(--accent)" />
              <strong>جارٍ تحليل الملف وبناء الملزمة الشاملة...</strong>
            </div>
            <span className="cite-chip">التزام 100% بالملف فقط</span>
          </div>
          <div className="progress-track">
            <div
              className="progress-fill"
              style={{ width: `${Math.min(100, ((processingState.step + 0.5) / 4) * 100)}%` }}
            />
          </div>
          <div className="stack-sm">
            {PROCESSING_STEPS.map((label, idx) => {
              const status =
                idx < processingState.step
                  ? 'done'
                  : idx === processingState.step
                    ? 'active'
                    : 'pending';
              return (
                <div className={`step-row ${status}`} key={label}>
                  <span className="step-icon">
                    {status === 'done' ? (
                      <CheckCircle2 size={15} />
                    ) : status === 'active' ? (
                      <Loader2 size={14} className="spin" />
                    ) : (
                      <span className="mono" style={{ fontSize: '0.72rem' }}>
                        {idx + 1}
                      </span>
                    )}
                  </span>
                  <span>
                    {status === 'active' && processingState.message
                      ? processingState.message
                      : label}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Upload Hub: Study File + Reference Video Style */}
      <section className="card">
        <div className="section-title-row">
          <h2 className="section-title">
            <Upload size={19} color="var(--accent)" />
            رفع ملف جديد لتلخيصه
          </h2>
          {!apiKey && (
            <button
              className="btn btn-soft btn-sm"
              onClick={() => onNavigate('settings')}
            >
              ربط مفتاح Gemini
              <ArrowLeft size={14} />
            </button>
          )}
        </div>

        <div className="upload-grid">
          {/* Primary Study File Dropzone */}
          <div
            className={`dropzone ${dragOver ? 'drag-over' : ''} ${selectedFile ? 'has-file' : ''}`}
            onClick={() => studyInputRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              handleStudyFilePicked(e.dataTransfer.files?.[0]);
            }}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && studyInputRef.current?.click()}
            id="study-file-dropzone"
          >
            <input
              ref={studyInputRef}
              type="file"
              accept=".pdf,.mp3,.wav,.m4a,.mp4,.mov,.webm,application/pdf,audio/*,video/*"
              hidden
              onChange={(e) => handleStudyFilePicked(e.target.files?.[0])}
            />
            <div className="dropzone-icon">
              {selectedFile ? (
                activeKind === 'audio' ? (
                  <FileAudio size={24} />
                ) : activeKind === 'video' ? (
                  <FileVideo size={24} />
                ) : (
                  <FileText size={24} />
                )
              ) : (
                <Upload size={22} />
              )}
            </div>

            {selectedFile ? (
              <>
                <div style={{ fontWeight: 700, wordBreak: 'break-word' }}>{selectedFile.name}</div>
                <div className="small muted mono">
                  {formatFileSize(selectedFile.size)} • {activeKind.toUpperCase()}
                </div>
                <span className="yield-chip">
                  <CheckCircle2 size={12} /> جاهز للتحليل الصارم بدون حذف
                </span>
              </>
            ) : (
              <>
                <div style={{ fontWeight: 700 }}>اضغط لاختيار ملف المحاضرة أو اسحبه هنا</div>
                <div className="small muted">
                  يُستخرج كل ما في الملف بدقة دون أي معلومات خارجية
                </div>
                <div className="file-types-row">
                  <span className="type-tag">PDF</span>
                  <span className="type-tag">MP3 / M4A</span>
                  <span className="type-tag">MP4 / WEBM</span>
                </div>
              </>
            )}
          </div>

          {/* Reference Video Style Slot */}
          <div className="card-flat stack-sm" style={{ justifyContent: 'space-between' }}>
            <div className="stack-sm">
              <div className="row-between">
                <span style={{ fontWeight: 700, fontSize: '0.92rem', display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                  <Film size={16} color="var(--highlight)" />
                  الفيديو المرجعي للأسلوب
                </span>
                <span className="en-pill">اختياري</span>
              </div>
              <p className="small muted" style={{ margin: 0 }}>
                {referenceProfile?.hasVideo
                  ? `${referenceProfile.fileName} (${formatDuration(referenceProfile.durationSec)})`
                  : 'ارفع الفيديو المرجعي لاحقاً ليقوم التطبيق بمحاكاة ألوانه وأسلوب رسوماته تلقائياً.'}
              </p>

              {referenceProfile?.thumbnails?.length > 0 && (
                <div className="ref-thumbs-row">
                  {referenceProfile.thumbnails.map((src, i) => (
                    <img
                      key={i}
                      src={src}
                      alt={`لقطة مرجعية ${i + 1}`}
                      className="ref-thumb"
                    />
                  ))}
                </div>
              )}
            </div>

            <div className="row-wrap">
              <input
                ref={refVideoInputRef}
                type="file"
                accept="video/*,.mp4,.mov,.webm"
                hidden
                onChange={(e) => handleRefVideoPicked(e.target.files?.[0])}
              />
              <button
                className="btn btn-secondary btn-sm"
                style={{ flex: 1 }}
                disabled={analyzingRef}
                onClick={() => refVideoInputRef.current?.click()}
                id="btn-upload-ref-video"
              >
                {analyzingRef ? (
                  <>
                    <Loader2 size={14} className="spin" /> جارٍ التحليل...
                  </>
                ) : (
                  <>
                    <Film size={14} /> {referenceProfile?.hasVideo ? 'تغيير الفيديو المرجعي' : 'رفع فيديو مرجعي'}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Visual Style Presets */}
        <div className="stack-sm" style={{ marginBottom: 16 }}>
          <div className="row-between">
            <span className="small" style={{ fontWeight: 700 }}>
              أسلوب الرسومات التوضيحية (<span className="ltr" style={{ whiteSpace: 'nowrap' }}>Whiteboard / Sketch Notes</span>)
            </span>
            <span className="small muted">ينعكس فوراً على لوحة التلخيص</span>
          </div>
          <div className="style-presets-grid">
            {STYLE_PRESETS.map((preset) => {
              const active = (referenceProfile?.presetId || 'classic-whiteboard') === preset.id;
              return (
                <button
                  key={preset.id}
                  className={`style-preset-btn ${active ? 'active' : ''}`}
                  onClick={() => onSelectPreset(preset.id)}
                >
                  <div className="swatch-row">
                    {preset.swatches.map((hex) => (
                      <span
                        key={hex}
                        className="swatch"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                  <div style={{ fontSize: '0.82rem', fontWeight: 700 }}>{preset.name}</div>
                  <div className="small muted" style={{ fontSize: '0.73rem' }}>
                    {preset.enName}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="row-between">
          <div className="small muted" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Sparkles size={14} color="var(--highlight)" />
            {apiKey
              ? 'متصل بـ Gemini — جاهز لمعالجة PDF وMP3 وMP4 مباشرة'
              : 'وضع المعاينة التجريبي نشط — يمكنك تجربة كل المزايا الآن أو إضافة مفتاح Gemini'}
          </div>
          <button
            className="btn btn-primary"
            disabled={processingState?.running}
            onClick={handleStartProcessing}
            id="btn-start-generate"
          >
            <Wand2 size={16} />
            توليد الملخص والامتحان (30 + 10)
          </button>
        </div>
      </section>

      {/* Study Library */}
      <section className="stack-sm">
        <div className="section-title-row">
          <h2 className="section-title">
            <BookOpen size={18} color="var(--accent)" />
            مكتبة الملازم ({decks.length})
          </h2>
        </div>

        <div className="deck-grid">
          {decks.map((deck) => {
            const isActive = activeDeck?.id === deck.id;
            return (
              <div
                key={deck.id}
                className={`deck-card ${isActive ? 'active' : ''}`}
                onClick={() => onSelectDeck(deck.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && onSelectDeck(deck.id)}
              >
                <div className="row-between">
                  <div className="row-wrap">
                    <span className="cite-chip">{deck.sourceKind?.toUpperCase() || 'PDF'}</span>
                    {deck.isDemo && <span className="yield-chip">مثال تفاعلي جاهز</span>}
                  </div>
                  {!deck.isDemo && (
                    <button
                      className="btn-icon"
                      aria-label="حذف الملزمة"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteDeck(deck.id);
                      }}
                    >
                      <Trash2 size={15} color="var(--danger)" />
                    </button>
                  )}
                </div>

                <div>
                  <div style={{ fontWeight: 700, fontSize: '1rem' }}>{deck.title}</div>
                  {deck.enTitle && (
                    <div className="small muted ltr" style={{ display: 'block', textAlign: 'right' }}>
                      {deck.enTitle}
                    </div>
                  )}
                </div>

                <p className="small muted" style={{ margin: 0 }}>
                  {deck.subtitle}
                </p>

                <div className="row-wrap" style={{ marginTop: 'auto', paddingTop: 4 }}>
                  <span className="en-pill">{deck.scenes?.length || 0} مشاهد</span>
                  <span className="en-pill">{deck.examMcqs?.length || 0} MCQ</span>
                  <span className="en-pill">{deck.examShortNotes?.length || 0} Short Notes</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
