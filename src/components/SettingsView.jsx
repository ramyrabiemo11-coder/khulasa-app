import { useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  Film,
  KeyRound,
  Printer,
  ShieldCheck,
  Trash2
} from 'lucide-react';
import { STYLE_PRESETS } from '../data/stylePresets';
import { GEMINI_MODEL_OPTIONS } from '../services/geminiService';
import {
  detectFileKind,
  downloadJson,
  extractVideoReferenceMeta,
  formatDuration
} from '../utils/mediaUtils';

export default function SettingsView({
  apiKey,
  onSaveApiKey,
  model,
  onSaveModel,
  referenceProfile,
  onUpdateReference,
  onSelectPreset,
  onAnalyzeRefVideo,
  activeDeck,
  decks,
  onNotify
}) {
  const [keyDraft, setKeyDraft] = useState(apiKey || '');
  const [showKey, setShowKey] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const refInput = useRef(null);

  const handleSaveKey = () => {
    onSaveApiKey(keyDraft.trim());
    onNotify(keyDraft.trim() ? 'تم حفظ مفتاح Gemini على جهازك بنجاح.' : 'تم مسح المفتاح وتفعيل الوضع التجريبي.');
  };

  const handleUploadRef = async (file) => {
    if (!file || detectFileKind(file) !== 'video') {
      onNotify('يرجى اختيار فيديو مرجعي بصيغة MP4 أو MOV أو WEBM.', 'warn');
      return;
    }
    setAnalyzing(true);
    try {
      const meta = await extractVideoReferenceMeta(file);
      let next = {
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
        if (aiStyle) next = { ...next, ...aiStyle, hasVideo: true };
        onNotify('تم تحديث الأسلوب البصري استناداً إلى الفيديو المرجعي!');
      } else {
        onNotify('تم حفظ لقطات الفيديو المرجعي محلياً.');
      }
      onUpdateReference(next);
    } catch (err) {
      onNotify(err.message || 'تعذر تحليل الفيديو.', 'danger');
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="stack-lg">
      <div className="page-header" style={{ marginBottom: 0 }}>
        <h1 className="page-title">الإعدادات والأسلوب المرجعي</h1>
        <p className="page-subtitle">
          تحكم في ربط محرك الذكاء الاصطناعي، وتحليل الفيديو المرجعي للرسومات التوضيحية، وتصدير الملازم.
        </p>
      </div>

      {/* Gemini API Configuration */}
      <section className="card stack-md">
        <div className="row-between">
          <h2 className="section-title">
            <KeyRound size={18} color="var(--accent)" />
            محرك Gemini متعدد الوسائط (PDF / MP3 / MP4)
          </h2>
          <span className={`cite-chip ${apiKey ? '' : 'muted'}`} style={apiKey ? { background: 'var(--success-soft)', color: 'var(--success)' } : {}}>
            {apiKey ? 'متصل' : 'وضع تجريبي'}
          </span>
        </div>

        <div className="notice notice-info">
          <ShieldCheck size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>
            يُحفظ مفتاح API محلياً داخل متصفح هاتفك فقط (<span className="mono">localStorage</span>)
            ويُرسل مباشرة إلى خوادم Google Gemini الرسمية لتحليل ملفاتك بدون أي وسيط خارجي.
          </span>
        </div>

        <div>
          <label className="field-label" htmlFor="gemini-key-input">
            مفتاح Google Gemini API
          </label>
          <div className="row-wrap" style={{ flexWrap: 'nowrap' }}>
            <input
              id="gemini-key-input"
              type={showKey ? 'text' : 'password'}
              className="input mono"
              placeholder="AIza..."
              value={keyDraft}
              onChange={(e) => setKeyDraft(e.target.value)}
              dir="ltr"
            />
            <button
              className="btn btn-secondary btn-icon"
              style={{ width: 42, height: 42, flexShrink: 0 }}
              onClick={() => setShowKey((s) => !s)}
              aria-label="إظهار أو إخفاء المفتاح"
            >
              {showKey ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
        </div>

        <div>
          <label className="field-label" htmlFor="gemini-model-select">
            النموذج المستخدم في التحليل والامتحانات
          </label>
          <select
            id="gemini-model-select"
            className="select"
            value={model}
            onChange={(e) => {
              onSaveModel(e.target.value);
              onNotify(`تم اختيار النموذج: ${e.target.value}`);
            }}
          >
            {GEMINI_MODEL_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
            {!GEMINI_MODEL_OPTIONS.some((o) => o.id === model) && (
              <option value={model}>{model}</option>
            )}
          </select>
        </div>

        <div className="row-between">
          <button className="btn btn-primary" onClick={handleSaveKey} id="btn-save-api-key">
            <CheckCircle2 size={16} /> حفظ الإعدادات
          </button>
          {apiKey && (
            <button
              className="btn btn-danger-soft btn-sm"
              onClick={() => {
                setKeyDraft('');
                onSaveApiKey('');
                onNotify('تم حذف المفتاح.');
              }}
            >
              <Trash2 size={14} /> إزالة المفتاح
            </button>
          )}
        </div>
      </section>

      {/* Reference Video Style Manager */}
      <section className="card stack-md">
        <div className="row-between">
          <h2 className="section-title">
            <Film size={18} color="var(--highlight)" />
            الفيديو المرجعي لأسلوب الرسومات
          </h2>
          <input
            ref={refInput}
            type="file"
            accept="video/*,.mp4,.mov,.webm"
            hidden
            onChange={(e) => handleUploadRef(e.target.files?.[0])}
          />
          <button
            className="btn btn-secondary btn-sm"
            disabled={analyzing}
            onClick={() => refInput.current?.click()}
          >
            {analyzing ? 'جارٍ التحليل...' : referenceProfile?.hasVideo ? 'استبدال الفيديو' : 'رفع الفيديو المرجعي'}
          </button>
        </div>

        <p className="small muted" style={{ margin: 0 }}>
          {referenceProfile?.extractedDescription}
        </p>

        {referenceProfile?.hasVideo && (
          <div className="card-flat stack-sm">
            <div className="row-between small">
              <strong>{referenceProfile.fileName}</strong>
              <span className="mono muted">
                {formatDuration(referenceProfile.durationSec)}
                {referenceProfile.width ? ` • ${referenceProfile.width}×${referenceProfile.height}` : ''}
              </span>
            </div>
            {referenceProfile.thumbnails?.length > 0 && (
              <div className="ref-thumbs-row">
                {referenceProfile.thumbnails.map((src, i) => (
                  <img key={i} src={src} alt={`لقطة مرجعية ${i + 1}`} className="ref-thumb" />
                ))}
              </div>
            )}
            <div className="small muted">
              <strong>أسلوب الخطوط:</strong> {referenceProfile.lineStyle}
            </div>
            <div className="small muted">
              <strong>لوحة الألوان:</strong> {referenceProfile.paletteNotes}
            </div>
          </div>
        )}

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
                    <span key={hex} className="swatch" style={{ backgroundColor: hex }} />
                  ))}
                </div>
                <div style={{ fontSize: '0.82rem', fontWeight: 700 }}>{preset.name}</div>
                <div className="small muted" style={{ fontSize: '0.73rem' }}>
                  {preset.desc}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Export & Backup */}
      <section className="card stack-sm">
        <h2 className="section-title">النسخ الاحتياطي والطباعة</h2>
        <div className="row-wrap">
          <button
            className="btn btn-secondary"
            onClick={() => {
              if (!activeDeck) return;
              downloadJson(activeDeck, `${activeDeck.id}.json`);
              onNotify('تم تصدير الملزمة النشطة كملف JSON.');
            }}
          >
            <Download size={16} /> تصدير الملزمة النشطة (JSON)
          </button>
          <button
            className="btn btn-secondary"
            onClick={() => {
              downloadJson(decks, 'khulasa-library-backup.json');
              onNotify('تم تصدير كامل المكتبة بنجاح.');
            }}
          >
            <Download size={16} /> تصدير كل المكتبة
          </button>
          <button className="btn btn-soft" onClick={() => window.print()}>
            <Printer size={16} /> طباعة الصفحة الحالية
          </button>
        </div>
      </section>
    </div>
  );
}
