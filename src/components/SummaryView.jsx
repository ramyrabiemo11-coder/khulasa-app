import { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Layers,
  ListChecks,
  Pause,
  Play,
  Printer,
  RotateCcw,
  Sparkles,
  X
} from 'lucide-react';
import WhiteboardDiagram from './WhiteboardDiagram';

export default function SummaryView({
  deck,
  referenceProfile,
  activeSceneId,
  onSelectScene,
  onGoToPractice
}) {
  const scenes = deck?.scenes || [];
  const currentIdx = Math.max(
    0,
    scenes.findIndex((s) => s.id === activeSceneId)
  );
  const currentScene = scenes[currentIdx] || scenes[0];
  const nodeCount = currentScene?.nodes?.length || 1;
  const pillRefs = useRef({});

  const [playing, setPlaying] = useState(false);
  const [stepMode, setStepMode] = useState(false);
  const [stepIdx, setStepIdx] = useState(nodeCount - 1);
  const [speed, setSpeed] = useState(1);
  const [showCoverage, setShowCoverage] = useState(false);
  const [coverageFilter, setCoverageFilter] = useState('all');

  useEffect(() => {
    setStepIdx(nodeCount - 1);
    setStepMode(false);
    setPlaying(false);
    const el = pillRefs.current[currentScene?.id];
    if (el && el.scrollIntoView) {
      el.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  }, [currentScene?.id, nodeCount]);

  useEffect(() => {
    if (!playing) return;
    const ms = Math.round(2300 / speed);
    const timer = setInterval(() => {
      setStepIdx((prev) => {
        if (prev < nodeCount - 1) return prev + 1;
        // Move to next scene automatically
        if (currentIdx < scenes.length - 1) {
          onSelectScene(scenes[currentIdx + 1].id);
          return 0;
        }
        setPlaying(false);
        return prev;
      });
    }, ms);
    return () => clearInterval(timer);
  }, [playing, speed, nodeCount, currentIdx, scenes, onSelectScene]);

  if (!deck || !currentScene) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: 40 }}>
        لا توجد مشاهد متاحة حالياً. ارفع ملفاً من الصفحة الرئيسية للبدء.
      </div>
    );
  }

  const handleTogglePlay = () => {
    if (!playing) {
      setStepMode(true);
      if (stepIdx >= nodeCount - 1) setStepIdx(0);
      setPlaying(true);
    } else {
      setPlaying(false);
    }
  };

  const handleResetStep = () => {
    setPlaying(false);
    setStepMode(true);
    setStepIdx(0);
  };

  const handleShowAll = () => {
    setPlaying(false);
    setStepMode(false);
    setStepIdx(nodeCount - 1);
  };

  const allCoverage = deck.coverageItems || [];
  const filteredCoverage =
    coverageFilter === 'high' ? allCoverage.filter((c) => c.highYield) : allCoverage;

  return (
    <div className="stack-md">
      {/* Header */}
      <div className="row-between">
        <div>
          <h1 className="page-title" style={{ marginBottom: 2 }}>
            التلخيص المرئي التوضيحي
          </h1>
          <div className="small muted">
            {deck.title} • <span className="cite-chip">{deck.sourceFileName}</span>
          </div>
        </div>
        <div className="row-wrap no-print">
          <button
            className="btn btn-soft btn-sm"
            onClick={() => setShowCoverage(true)}
            id="btn-open-coverage"
          >
            <ListChecks size={15} />
            التحقق من الاكتمال ({allCoverage.length})
          </button>
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => window.print()}
          >
            <Printer size={15} />
            طباعة / PDF
          </button>
        </div>
      </div>

      {/* Horizontal Scene Picker */}
      <div className="scene-pills-scroll no-print" role="tablist" aria-label="مشاهد الملخص">
        {scenes.map((scene, i) => (
          <button
            key={scene.id}
            ref={(el) => {
              pillRefs.current[scene.id] = el;
            }}
            role="tab"
            aria-selected={i === currentIdx}
            className={`scene-pill ${i === currentIdx ? 'active' : ''}`}
            onClick={() => onSelectScene(scene.id)}
          >
            <span className="scene-pill-num">{String(i + 1).padStart(2, '0')}</span>
            <span>{scene.title}</span>
          </button>
        ))}
      </div>

      {/* Main Whiteboard Stage */}
      <div className="whiteboard-stage">
        <div className="whiteboard-topbar no-print">
          <div className="row-wrap">
            <span className="small" style={{ fontWeight: 700 }}>
              المشهد {currentIdx + 1} من {scenes.length}
            </span>
            <span className="cite-chip">{currentScene.citation}</span>
          </div>

          <div className="row-wrap">
            <button
              className="btn btn-secondary btn-sm"
              disabled={currentIdx === 0}
              onClick={() => onSelectScene(scenes[currentIdx - 1].id)}
            >
              <ChevronRight size={15} /> السابق
            </button>
            <button
              className="btn btn-secondary btn-sm"
              disabled={currentIdx === scenes.length - 1}
              onClick={() => onSelectScene(scenes[currentIdx + 1].id)}
            >
              التالي <ChevronLeft size={15} />
            </button>
          </div>
        </div>

        <div className="whiteboard-canvas">
          <WhiteboardDiagram
            scene={currentScene}
            referenceProfile={referenceProfile}
            deckStyleId={deck.referenceStyleId}
            activeStepIndex={stepIdx}
            showAll={!stepMode}
          />
        </div>

        {/* Whiteboard Explainer Playback Controls */}
        <div className="player-controls no-print">
          <div className="player-buttons">
            <button
              className="btn btn-primary btn-sm"
              onClick={handleTogglePlay}
              id="btn-play-whiteboard"
            >
              {playing ? <Pause size={15} /> : <Play size={15} />}
              {playing ? 'إيقاف الشرح' : 'تشغيل الشرح التدريجي'}
            </button>
            <button className="btn btn-secondary btn-sm" onClick={handleResetStep} title="إعادة من البداية">
              <RotateCcw size={14} />
            </button>
            <button
              className="btn btn-secondary btn-sm"
              onClick={handleShowAll}
              disabled={!stepMode}
            >
              عرض كامل اللوحة
            </button>
          </div>

          <div className="row-wrap">
            <span className="small muted">السرعة:</span>
            <div className="segmented" style={{ padding: 2 }}>
              {[1, 1.5, 2].map((s) => (
                <button
                  key={s}
                  className={`seg-btn ${speed === s ? 'active' : ''}`}
                  style={{ padding: '4px 9px', fontSize: '0.75rem' }}
                  onClick={() => setSpeed(s)}
                >
                  {s}x
                </button>
              ))}
            </div>
            <span className="small mono muted">
              {stepMode ? `${Math.min(stepIdx + 1, nodeCount)}/${nodeCount}` : `${nodeCount}/${nodeCount}`}
            </span>
          </div>
        </div>
      </div>

      {/* Synchronized Narration Text */}
      {currentScene.narration && (
        <section className="narration-box">
          <div className="row-between" style={{ marginBottom: 6 }}>
            <span style={{ fontWeight: 700, fontSize: '0.92rem', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Layers size={16} color="var(--accent)" />
              نص الشرح الكامل لهذا المشهد
            </span>
            <span className="cite-chip">المصدر: {currentScene.citation}</span>
          </div>
          <p style={{ margin: 0, fontSize: '0.93rem', lineHeight: 1.75 }}>
            {currentScene.narration}
          </p>
        </section>
      )}

      {/* Zero-Omission Detailed Facts for This Scene */}
      <section className="stack-sm">
        <div className="section-title-row">
          <h2 className="section-title">
            <CheckCircle2 size={18} color="var(--success)" />
            كافة الحقائق والتفاصيل المستخرجة بدون حذف ({currentScene.keyFacts?.length || 0})
          </h2>
          <button
            className="btn btn-soft btn-sm no-print"
            onClick={onGoToPractice}
          >
            تدرّب على الأسئلة
            <ChevronLeft size={14} />
          </button>
        </div>

        <div className="facts-grid">
          {(currentScene.keyFacts || []).map((fact, i) => (
            <div
              key={i}
              className={`fact-item ${fact.highYield ? 'high-yield' : ''}`}
            >
              <div className="row-between">
                <span className="cite-chip">{fact.citation}</span>
                {fact.highYield && (
                  <span className="yield-chip">
                    <Sparkles size={11} /> عالية الأهمية
                  </span>
                )}
              </div>
              <div style={{ fontSize: '0.9rem', lineHeight: 1.6 }}>{fact.text}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Zero-Omission Coverage Audit Drawer */}
      {showCoverage && (
        <div
          className="drawer-backdrop"
          onClick={() => setShowCoverage(false)}
          role="dialog"
          aria-modal="true"
          aria-label="قائمة التحقق من اكتمال المعلومات"
        >
          <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
            <div className="row-between">
              <div>
                <h2 style={{ margin: 0, fontSize: '1.15rem' }}>قائمة التحقق من الاكتمال</h2>
                <div className="small muted">مرتبطة 100% بالملف المرفوع بدون أي إضافات خارجية</div>
              </div>
              <button
                className="btn-icon"
                onClick={() => setShowCoverage(false)}
                aria-label="إغلاق"
              >
                <X size={20} />
              </button>
            </div>

            <div className="notice notice-success">
              <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{deck.coverageSummary}</span>
            </div>

            <div className="segmented" style={{ width: 'fit-content' }}>
              <button
                className={`seg-btn ${coverageFilter === 'all' ? 'active' : ''}`}
                onClick={() => setCoverageFilter('all')}
              >
                الكل ({allCoverage.length})
              </button>
              <button
                className={`seg-btn ${coverageFilter === 'high' ? 'active' : ''}`}
                onClick={() => setCoverageFilter('high')}
              >
                الأكثر أهمية ({allCoverage.filter((c) => c.highYield).length})
              </button>
            </div>

            <div className="stack-sm">
              {filteredCoverage.map((item, idx) => (
                <button
                  key={item.id}
                  className="fact-item"
                  style={{ textAlign: 'start', cursor: 'pointer' }}
                  onClick={() => {
                    onSelectScene(item.sceneId);
                    setShowCoverage(false);
                  }}
                >
                  <div className="row-between">
                    <div className="row-wrap">
                      <CheckCircle2 size={14} color="var(--success)" />
                      <span className="mono small muted">#{idx + 1}</span>
                      <span className="cite-chip">{item.citation}</span>
                    </div>
                    {item.highYield && <span className="yield-chip">امتحانية</span>}
                  </div>
                  <div style={{ fontSize: '0.88rem' }}>{item.text}</div>
                  <div className="small" style={{ color: 'var(--accent)', fontWeight: 600 }}>
                    انتقل إلى الرسم ← {item.sceneTitle || item.sceneId}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
