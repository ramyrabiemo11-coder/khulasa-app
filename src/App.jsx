import { useCallback, useEffect, useState } from 'react';
import {
  BookOpen,
  ClipboardCheck,
  HelpCircle,
  Home,
  Settings,
  X
} from 'lucide-react';
import { DEMO_DECK } from './data/demoDeck';
import { DEFAULT_REFERENCE_PROFILE } from './data/stylePresets';
import {
  analyzeReferenceVideoStyle,
  DEFAULT_GEMINI_MODEL,
  normalizeModelName,
  processStudyFileWithGemini
} from './services/geminiService';
import { safeLoadJson, safeSaveJson } from './utils/mediaUtils';
import HomeUploadView from './components/HomeUploadView';
import SummaryView from './components/SummaryView';
import PracticeView from './components/PracticeView';
import ExamView from './components/ExamView';
import SettingsView from './components/SettingsView';

const STORAGE_KEYS = {
  decks: 'khulasa_decks_v1',
  activeDeckId: 'khulasa_active_deck_v1',
  apiKey: 'khulasa_gemini_key_v1',
  model: 'khulasa_gemini_model_v1',
  refProfile: 'khulasa_ref_profile_v1'
};

const NAV_ITEMS = [
  { id: 'home', label: 'الرئيسية', icon: Home },
  { id: 'summary', label: 'التلخيص', icon: BookOpen },
  { id: 'practice', label: 'التدريب', icon: HelpCircle },
  { id: 'exam', label: 'الامتحان', icon: ClipboardCheck, badge: '30+10' },
  { id: 'settings', label: 'الإعدادات', icon: Settings }
];

export default function App() {
  const [decks, setDecks] = useState(() => {
    const saved = safeLoadJson(STORAGE_KEYS.decks, null);
    if (Array.isArray(saved) && saved.length > 0) {
      // Ensure the demo deck is always available and up to date
      const hasDemo = saved.some((d) => d.id === DEMO_DECK.id);
      return hasDemo
        ? saved.map((d) => (d.id === DEMO_DECK.id ? DEMO_DECK : d))
        : [DEMO_DECK, ...saved];
    }
    return [DEMO_DECK];
  });

  const [activeDeckId, setActiveDeckId] = useState(() =>
    safeLoadJson(STORAGE_KEYS.activeDeckId, DEMO_DECK.id)
  );
  const [activeView, setActiveView] = useState('home');
  const [activeSceneId, setActiveSceneId] = useState(DEMO_DECK.scenes[0]?.id || 's1');

  const [apiKey, setApiKey] = useState(() => localStorage.getItem(STORAGE_KEYS.apiKey) || '');
  const [model, setModel] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.model);
    const normalized = normalizeModelName(saved || DEFAULT_GEMINI_MODEL);
    if (saved && saved !== normalized) {
      localStorage.setItem(STORAGE_KEYS.model, normalized);
    }
    return normalized;
  });
  const [referenceProfile, setReferenceProfile] = useState(() => ({
    ...DEFAULT_REFERENCE_PROFILE,
    ...safeLoadJson(STORAGE_KEYS.refProfile, {})
  }));

  const [processingState, setProcessingState] = useState({
    running: false,
    step: 0,
    message: ''
  });
  const [toast, setToast] = useState(null);

  const activeDeck = decks.find((d) => d.id === activeDeckId) || decks[0] || DEMO_DECK;

  // Sync visual preset attribute for global theme vars
  useEffect(() => {
    document.documentElement.setAttribute(
      'data-sketch-style',
      referenceProfile?.presetId || 'classic-whiteboard'
    );
  }, [referenceProfile?.presetId]);

  // Persist changes
  useEffect(() => {
    safeSaveJson(STORAGE_KEYS.decks, decks);
  }, [decks]);

  useEffect(() => {
    safeSaveJson(STORAGE_KEYS.activeDeckId, activeDeckId);
  }, [activeDeckId]);

  useEffect(() => {
    safeSaveJson(STORAGE_KEYS.refProfile, referenceProfile);
  }, [referenceProfile]);

  const notify = useCallback((message, tone = 'info') => {
    setToast({ message, tone, id: Date.now() });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const ms = toast.tone === 'danger' ? 9000 : 3800;
    const t = setTimeout(() => setToast(null), ms);
    return () => clearTimeout(t);
  }, [toast]);

  const handleSaveApiKey = (val) => {
    setApiKey(val);
    if (val) localStorage.setItem(STORAGE_KEYS.apiKey, val);
    else localStorage.removeItem(STORAGE_KEYS.apiKey);
  };

  const handleSaveModel = (val) => {
    setModel(val);
    localStorage.setItem(STORAGE_KEYS.model, val);
  };

  const handleSelectDeck = (id) => {
    setActiveDeckId(id);
    const target = decks.find((d) => d.id === id);
    if (target?.scenes?.[0]) setActiveSceneId(target.scenes[0].id);
    notify(`تم فتح ملزمة: ${target?.title || ''}`);
  };

  const handleDeleteDeck = (id) => {
    const next = decks.filter((d) => d.id !== id);
    setDecks(next);
    if (activeDeckId === id && next[0]) {
      setActiveDeckId(next[0].id);
      setActiveSceneId(next[0].scenes?.[0]?.id || 's1');
    }
    notify('تم حذف الملزمة من المكتبة.');
  };

  const handleSelectPreset = (presetId) => {
    setReferenceProfile((prev) => ({
      ...prev,
      presetId,
      customColors: null
    }));
    notify('تم تحديث أسلوب الرسومات التوضيحية.');
  };

  const handleAnalyzeRefVideo = async (file) => {
    return analyzeReferenceVideoStyle({
      file,
      apiKey,
      model,
      onProgress: (msg) => notify(msg),
      onModelResolved: handleSaveModel
    });
  };

  const handleGenerateFromFile = async (file) => {
    setProcessingState({ running: true, step: 0, message: 'جارٍ تجهيز الملف...' });
    try {
      const newDeck = await processStudyFileWithGemini({
        file,
        apiKey,
        model,
        referenceProfile,
        onStep: (step, message) => setProcessingState({ running: true, step, message }),
        onModelResolved: handleSaveModel
      });
      setDecks((prev) => [newDeck, ...prev]);
      setActiveDeckId(newDeck.id);
      setActiveSceneId(newDeck.scenes?.[0]?.id || 's1');
      setProcessingState({ running: false, step: 0, message: '' });
      setActiveView('summary');
      notify('تم إنشاء الملخص المرئي والامتحان (30 MCQ + 10 Short Notes) بنجاح!');
    } catch (err) {
      setProcessingState({ running: false, step: 0, message: '' });
      notify(err.message || 'حدث خطأ أثناء معالجة الملف.', 'danger');
    }
  };

  const handleJumpToScene = (sceneId) => {
    setActiveSceneId(sceneId);
    setActiveView('summary');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigate = (view) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="app-shell">
      {/* Desktop Side Rail */}
      <aside className="desktop-sidebar" aria-label="التنقل الرئيسي">
        <div className="brand-row" style={{ paddingInline: 4 }}>
          <img src="./assets/icon-192.png" alt="شعار خُلاصة" className="brand-icon" />
          <div>
            <div className="brand-title">خُلاصة</div>
            <div className="brand-sub">تلخيص مرئي شامل بدون حذف</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                className={`sidebar-nav-btn ${active ? 'active' : ''}`}
                onClick={() => navigate(item.id)}
                id={`nav-desktop-${item.id}`}
              >
                <Icon size={18} />
                <span>{item.label}</span>
                {item.id === 'summary' && (
                  <span className="sidebar-count">{activeDeck?.scenes?.length || 0}</span>
                )}
                {item.id === 'exam' && (
                  <span className="sidebar-count">
                    {activeDeck?.examMcqs?.length || 0}+{activeDeck?.examShortNotes?.length || 0}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {activeDeck && (
          <div className="sidebar-deck-card">
            <span className="small muted">الملزمة النشطة</span>
            <div style={{ fontWeight: 700, fontSize: '0.88rem', lineHeight: 1.35 }}>
              {activeDeck.title}
            </div>
            <span className="cite-chip" title={activeDeck.sourceFileName}>
              {activeDeck.sourceFileName}
            </span>
          </div>
        )}
      </aside>

      {/* Main Content Area */}
      <div className="app-main-wrap">
        <header className="topbar">
          <div className="brand-row">
            <img src="./assets/icon-192.png" alt="شعار خُلاصة" className="brand-icon" />
            <div style={{ minWidth: 0 }}>
              <div className="brand-title">خُلاصة</div>
              <div className="brand-sub">{activeDeck?.title}</div>
            </div>
          </div>

          <div className="topbar-actions">
            <button
              className={`mode-indicator ${apiKey ? 'live' : ''}`}
              onClick={() => navigate('settings')}
              title="إعدادات محرك Gemini"
            >
              <span className="mode-dot" />
              <span>{apiKey ? 'Gemini متصل' : 'وضع المعاينة'}</span>
            </button>
          </div>
        </header>

        <main className="app-content">
          {activeView === 'home' && (
            <HomeUploadView
              decks={decks}
              activeDeck={activeDeck}
              onSelectDeck={handleSelectDeck}
              onDeleteDeck={handleDeleteDeck}
              apiKey={apiKey}
              referenceProfile={referenceProfile}
              onUpdateReference={setReferenceProfile}
              onSelectPreset={handleSelectPreset}
              onGenerateFromFile={handleGenerateFromFile}
              onAnalyzeRefVideo={handleAnalyzeRefVideo}
              processingState={processingState}
              onNavigate={navigate}
              onNotify={notify}
            />
          )}

          {activeView === 'summary' && (
            <SummaryView
              deck={activeDeck}
              referenceProfile={referenceProfile}
              activeSceneId={activeSceneId}
              onSelectScene={setActiveSceneId}
              onGoToPractice={() => navigate('practice')}
            />
          )}

          {activeView === 'practice' && (
            <PracticeView deck={activeDeck} onJumpToScene={handleJumpToScene} />
          )}

          {activeView === 'exam' && (
            <ExamView deck={activeDeck} onJumpToScene={handleJumpToScene} />
          )}

          {activeView === 'settings' && (
            <SettingsView
              apiKey={apiKey}
              onSaveApiKey={handleSaveApiKey}
              model={model}
              onSaveModel={handleSaveModel}
              referenceProfile={referenceProfile}
              onUpdateReference={setReferenceProfile}
              onSelectPreset={handleSelectPreset}
              onAnalyzeRefVideo={handleAnalyzeRefVideo}
              activeDeck={activeDeck}
              decks={decks}
              onNotify={notify}
            />
          )}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="bottom-nav" aria-label="شريط التنقل السفلي">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeView === item.id;
          return (
            <button
              key={item.id}
              className={`bottom-nav-btn ${active ? 'active' : ''}`}
              onClick={() => navigate(item.id)}
              id={`nav-mobile-${item.id}`}
            >
              <Icon size={20} strokeWidth={active ? 2.4 : 1.9} />
              <span>{item.label}</span>
              {item.id === 'exam' && <span className="nav-badge">40</span>}
            </button>
          );
        })}
      </nav>

      {/* Toast Notification */}
      {toast && (
        <div
          className="toast"
          role={toast.tone === 'danger' ? 'alert' : 'status'}
          aria-live={toast.tone === 'danger' ? 'assertive' : 'polite'}
          style={
            toast.tone === 'danger'
              ? { background: 'var(--danger)' }
              : toast.tone === 'warn'
                ? { background: 'var(--highlight-ink)' }
                : undefined
          }
        >
          <span style={{ flex: 1 }}>{toast.message}</span>
          <button
            className="toast-close"
            onClick={() => setToast(null)}
            aria-label="إغلاق التنبيه"
          >
            <X size={14} />
          </button>
        </div>
      )}
    </div>
  );
}
