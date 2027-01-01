import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Clock,
  Heart,
  Layers,
  Scale,
  Sparkles,
  Zap
} from 'lucide-react';
import { STYLE_PRESETS } from '../data/stylePresets';
import './WhiteboardDiagram.css';

const ICONS = {
  heart: Heart,
  zap: Zap,
  activity: Activity,
  layers: Layers,
  alert: AlertTriangle,
  check: CheckCircle2,
  arrow: ArrowLeft,
  book: BookOpen,
  scale: Scale,
  clock: Clock
};

function getTheme(referenceProfile, deckStyleId) {
  const targetId = referenceProfile?.presetId || deckStyleId || 'classic-whiteboard';
  const preset = STYLE_PRESETS.find((p) => p.id === targetId) || STYLE_PRESETS[0];
  const custom = referenceProfile?.customColors;
  if (custom && referenceProfile?.hasVideo) {
    return {
      ...preset,
      boardBg: custom.boardBg || preset.boardBg,
      stroke: custom.stroke || preset.stroke,
      accent: custom.accent || preset.accent,
      highlight: custom.highlight || preset.highlight
    };
  }
  return preset;
}

function ActionPotentialSketch({ stroke, accent, highlight }) {
  return (
    <div className="wb-ap-curve-box" dir="ltr">
      <div className="row-between" dir="rtl" style={{ marginBottom: 6 }}>
        <span className="small" style={{ fontWeight: 700, color: stroke }}>
          مخطط تقريبي لجهد الفعل البطيني (<span className="ltr">Fast Response</span>)
        </span>
        <span className="en-pill">mV vs Time</span>
      </div>
      <svg
        viewBox="0 0 560 180"
        direction="ltr"
        style={{ width: '100%', height: 'auto', display: 'block', direction: 'ltr' }}
        aria-label="منحنى جهد الفعل البطيني من المرحلة 0 إلى 4"
      >
        {/* Axes */}
        <path
          d="M 62 20 L 62 146 L 534 146"
          fill="none"
          stroke={stroke}
          strokeWidth="2"
          strokeLinecap="round"
        />
        <text x="54" y="34" textAnchor="end" fontSize="11" fill={stroke} fontFamily="IBM Plex Mono">+20 mV</text>
        <text x="54" y="79" textAnchor="end" fontSize="11" fill={stroke} fontFamily="IBM Plex Mono">0 mV</text>
        <text x="54" y="134" textAnchor="end" fontSize="11" fill={stroke} fontFamily="IBM Plex Mono">-90 mV</text>

        {/* Zero dashed reference */}
        <path
          d="M 62 75 L 526 75"
          fill="none"
          stroke={stroke}
          strokeWidth="1"
          strokeDasharray="5 5"
          opacity="0.3"
        />

        {/* Plateau highlight band */}
        <rect x="180" y="42" width="128" height="22" rx="8" fill={highlight} opacity="0.22" />

        {/* Hand-drawn ventricular AP curve */}
        <path
          d="M 66 130 L 136 130 Q 144 130 148 112 L 160 32 Q 164 26 170 46 Q 174 56 186 56 L 296 58 Q 314 59 328 86 L 368 130 Q 380 130 518 130"
          fill="none"
          stroke={accent}
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Phase markers */}
        <circle cx="153" cy="82" r="10" fill={accent} />
        <text x="153" y="86" textAnchor="middle" fontSize="10" fill="#fff" fontWeight="700">0</text>

        <circle cx="174" cy="40" r="10" fill={stroke} />
        <text x="174" y="44" textAnchor="middle" fontSize="10" fill="#fff" fontWeight="700">1</text>

        <circle cx="242" cy="57" r="10" fill={highlight} />
        <text x="242" y="61" textAnchor="middle" fontSize="10" fill="#fff" fontWeight="700">2</text>

        <circle cx="342" cy="103" r="10" fill={accent} />
        <text x="342" y="107" textAnchor="middle" fontSize="10" fill="#fff" fontWeight="700">3</text>

        <circle cx="448" cy="130" r="10" fill={stroke} />
        <text x="448" y="134" textAnchor="middle" fontSize="10" fill="#fff" fontWeight="700">4</text>

        {/* Ion captions with generous separation */}
        <text x="134" y="76" textAnchor="end" fontSize="11.5" fill={accent} fontWeight="700" fontFamily="IBM Plex Mono">Na+ ↑</text>
        <text x="192" y="29" textAnchor="start" fontSize="11" fill={stroke} fontWeight="700" fontFamily="IBM Plex Mono">K+ ↓</text>
        <text x="242" y="84" textAnchor="middle" fontSize="11" fill={stroke} fontWeight="700" fontFamily="IBM Plex Mono">
          Plateau (Ca2+ ≈ K+)
        </text>
        <text x="366" y="89" textAnchor="start" fontSize="11" fill={accent} fontWeight="700" fontFamily="IBM Plex Mono">K+ OUT</text>
        <text x="448" y="164" textAnchor="middle" fontSize="10.5" fill={stroke} fontFamily="IBM Plex Mono">
          Resting (-90 mV)
        </text>
      </svg>
    </div>
  );
}

export default function WhiteboardDiagram({
  scene,
  referenceProfile,
  deckStyleId,
  activeStepIndex = -1,
  showAll = true
}) {
  if (!scene) return null;
  const theme = getTheme(referenceProfile, deckStyleId);
  const nodes = scene.nodes || [];
  const isActionPotential =
    scene.id === 's3' ||
    /action potential|جهد الفعل/i.test(`${scene.title || ''} ${scene.enSubtitle || ''}`);

  const cssVars = {
    '--wb-stroke': theme.stroke,
    '--wb-accent': theme.accent,
    '--wb-accent-soft': theme.accentSoft,
    '--wb-highlight': theme.highlight,
    backgroundColor: theme.boardBg,
    color: theme.stroke
  };

  const renderNodeCard = (node, idx) => {
    const Icon = ICONS[node.icon] || BookOpen;
    const isDimmed = !showAll && activeStepIndex >= 0 && idx > activeStepIndex;
    const isFocused = !showAll && activeStepIndex === idx;

    return (
      <div
        className={`wb-sketch-node sketch-anim ${isDimmed ? 'dimmed' : ''} ${isFocused ? 'active-step' : ''}`}
        style={{
          animationDelay: `${idx * 65}ms`,
          borderColor: isFocused ? theme.accent : theme.stroke
        }}
        key={idx}
      >
        <div className="wb-node-head">
          <div className="wb-node-badge">
            <span
              className="wb-node-num"
              style={{ backgroundColor: isFocused ? theme.highlight : theme.accent }}
            >
              {idx + 1}
            </span>
            <Icon size={16} color={theme.accent} strokeWidth={2.2} />
          </div>
          {node.value && (
            <span
              className="wb-node-val"
              style={{ backgroundColor: theme.highlightSoft, color: theme.stroke }}
            >
              {node.value}
            </span>
          )}
        </div>
        <div className="wb-node-label">{node.label}</div>
        {node.enLabel && <div className="wb-node-en">{node.enLabel}</div>}
        {node.detail && <p className="wb-node-detail">{node.detail}</p>}
      </div>
    );
  };

  return (
    <div className="wb-board" style={cssVars}>
      {/* Whiteboard Sketch Header */}
      <div className="wb-header-band">
        <div className="wb-title-wrap">
          <span className="wb-scene-tag" style={{ color: theme.accent }}>
            SCENE {String(scene.order || 1).padStart(2, '0')} • {scene.layout?.toUpperCase() || 'FLOW'}
          </span>
          <h3 className="wb-title">{scene.title}</h3>
          <svg className="wb-title-underline" viewBox="0 0 180 12" aria-hidden="true">
            <path
              d="M 2 7 Q 45 2 92 7 T 178 5"
              fill="none"
              stroke={theme.highlight}
              strokeWidth="4.5"
              strokeLinecap="round"
              opacity="0.72"
            />
          </svg>
        </div>

        <div className="stack-sm" style={{ alignItems: 'flex-end' }}>
          {scene.enSubtitle && <div className="wb-en-sub">{scene.enSubtitle}</div>}
          <div className="row-wrap" style={{ justifyContent: 'flex-end' }}>
            {scene.citation && <span className="cite-chip">{scene.citation}</span>}
            {scene.highYield && (
              <span className="yield-chip">
                <Sparkles size={11} /> مهم للامتحان
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Layout: Flow */}
      {(!scene.layout || scene.layout === 'flow') && (
        <div className={`wb-flow-grid cols-${nodes.length >= 5 ? 5 : 4}`}>
          {nodes.map((node, idx) => (
            <div className="wb-flow-item" key={idx}>
              {renderNodeCard(node, idx)}
              {idx < nodes.length - 1 && (
                <div className="wb-arrow-down" aria-hidden="true">
                  <svg width="26" height="24" viewBox="0 0 26 24">
                    <path
                      d="M 13 2 Q 16 10 13 20 M 7 14 L 13 21 L 19 14"
                      fill="none"
                      stroke={theme.accent}
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Layout: Mind Map */}
      {scene.layout === 'mindmap' && (
        <div className="wb-mindmap-wrap">
          <div className="wb-hub">
            <div className="wb-hub-title">{scene.title}</div>
            {scene.enSubtitle && <div className="wb-hub-sub">{scene.enSubtitle}</div>}
          </div>
          <svg className="wb-branches-svg" viewBox="0 0 400 28" preserveAspectRatio="none" aria-hidden="true">
            <path
              d="M 200 0 C 200 18, 90 10, 90 28 M 200 0 C 200 18, 310 10, 310 28"
              fill="none"
              stroke={theme.accent}
              strokeWidth="2.5"
              strokeDasharray="6 4"
            />
          </svg>
          <div className="wb-mindmap-grid">{nodes.map((n, i) => renderNodeCard(n, i))}</div>
        </div>
      )}

      {/* Layout: Chain / Timeline */}
      {scene.layout === 'chain' && (
        <div className="wb-chain-list">
          <div className="wb-chain-line" style={{ backgroundColor: theme.accent }} aria-hidden="true" />
          {nodes.map((node, idx) => (
            <div className="wb-chain-row" key={idx}>
              <div
                className="wb-chain-dot"
                style={{
                  backgroundColor:
                    !showAll && activeStepIndex === idx ? theme.highlight : theme.accent
                }}
              >
                {idx + 1}
              </div>
              {renderNodeCard(node, idx)}
            </div>
          ))}
        </div>
      )}

      {/* Layout: Numbers & Equations */}
      {scene.layout === 'numbers' && (
        <div className="wb-numbers-grid">
          {nodes.map((node, idx) => {
            const isDimmed = !showAll && activeStepIndex >= 0 && idx > activeStepIndex;
            const isFocused = !showAll && activeStepIndex === idx;
            return (
              <div
                key={idx}
                className={`wb-sketch-node sketch-anim ${isDimmed ? 'dimmed' : ''} ${isFocused ? 'active-step' : ''}`}
                style={{
                  animationDelay: `${idx * 70}ms`,
                  borderColor: isFocused ? theme.accent : theme.stroke
                }}
              >
                <div className="wb-node-head">
                  <span className="wb-node-label" style={{ color: theme.accent }}>
                    {node.label}
                  </span>
                  <span
                    className="wb-node-num"
                    style={{ backgroundColor: theme.stroke, width: 22, height: 22, fontSize: '0.7rem' }}
                  >
                    {idx + 1}
                  </span>
                </div>
                {node.value && <div className="wb-number-hero">{node.value}</div>}
                {node.enLabel && (
                  <div className="en-pill" style={{ width: 'fit-content', fontFamily: 'var(--font-mono)' }}>
                    {node.enLabel}
                  </div>
                )}
                <p className="wb-node-detail">{node.detail}</p>
              </div>
            );
          })}
        </div>
      )}

      {/* Layout: Compare Split Board */}
      {scene.layout === 'compare' && (
        <>
          <div className="wb-compare-split">
            {scene.compareLeft && (
              <div className="wb-compare-col">
                <h4 style={{ color: theme.accent }}>
                  <CheckCircle2 size={17} /> {scene.compareLeft.title}
                </h4>
                <ul>
                  {(scene.compareLeft.items || []).map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
            )}
            {scene.compareRight && (
              <div className="wb-compare-col">
                <h4 style={{ color: theme.highlight }}>
                  <Scale size={17} /> {scene.compareRight.title}
                </h4>
                <ul>
                  {(scene.compareRight.items || []).map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          {nodes.length > 0 && (
            <div className="wb-extra-grid">{nodes.map((n, i) => renderNodeCard(n, i))}</div>
          )}
        </>
      )}

      {/* Specialized Hand-Drawn Curve for Action Potential scene */}
      {isActionPotential && (
        <ActionPotentialSketch
          stroke={theme.stroke}
          accent={theme.accent}
          highlight={theme.highlight}
        />
      )}

      {/* Highlighted Exam Callout */}
      {scene.callout && (
        <div
          className="wb-callout"
          style={{ backgroundColor: theme.highlightSoft, color: theme.stroke }}
        >
          <AlertTriangle size={18} color={theme.highlight} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{scene.callout}</span>
        </div>
      )}
    </div>
  );
}
