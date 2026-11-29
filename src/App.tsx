import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { ArrowLeft, Nfc } from 'lucide-react';
import { PublicCardView } from './components/card/PublicCardView';
import { AdminDashboard } from './components/studio/AdminDashboard';
import { CardEditor } from './components/studio/CardEditor';
import { NfcTapSimulator } from './components/studio/NfcTapSimulator';
import { StudioDock } from './components/studio/StudioDock';
import { MoonLogo } from './components/ui/MoonLogo';
import { Toast } from './components/ui/Toast';
import { NICHE_PRESETS } from './data/presets';
import {
  createBlankCard,
  loadCards,
  parseHashRoute,
  resetAllCards,
  saveCards,
} from './lib/storage';
import { transitions } from './lib/transitions';
import { AppView, VenueCard } from './types/card';

export function App() {
  const [cards, setCards] = useState<VenueCard[]>(() => loadCards());
  const initialRoute = useMemo(() => parseHashRoute(cards), []); // initial parse only
  const [view, setView] = useState<AppView>(initialRoute.view);
  const [activeSlug, setActiveSlug] = useState<string>(initialRoute.slug);
  const [guestLock, setGuestLock] = useState<boolean>(initialRoute.guestLock);
  const [guestPreviewHidden, setGuestPreviewHidden] = useState<boolean>(false);
  const [simulatorOpen, setSimulatorOpen] = useState<boolean>(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const notify = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg(null);
    }, 2400);
  }, []);

  useEffect(() => {
    saveCards(cards);
  }, [cards]);

  useEffect(() => {
    const syncFromHash = () => {
      const parsed = parseHashRoute(cards);
      setView(parsed.view);
      setActiveSlug(parsed.slug);
      setGuestLock(parsed.guestLock);
    };
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, [cards]);

  const navigate = useCallback(
    (nextView: AppView, slug?: string) => {
      const targetSlug = slug || activeSlug || cards[0]?.slug || '0001';
      setView(nextView);
      setActiveSlug(targetSlug);
      setGuestLock(false);

      if (nextView === 'admin') {
        window.location.hash = '#/admin';
      } else if (nextView === 'editor') {
        window.location.hash = `#/edit/${targetSlug}`;
      } else {
        window.location.hash = `#/c/${targetSlug}`;
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [activeSlug, cards]
  );

  const activeCard = useMemo(
    () => cards.find((c) => c.slug === activeSlug) || null,
    [cards, activeSlug]
  );

  useEffect(() => {
    if (view === 'admin') {
      document.title = 'Кабинет NFC-карт — MoonWeb lab';
    } else if (view === 'editor' && activeCard) {
      document.title = `Настройка #${activeCard.serial} — MoonWeb lab`;
    } else if (activeCard) {
      document.title = `${activeCard.name} — MoonWeb lab`;
    } else {
      document.title = 'MoonWeb lab — Умная NFC-визитка';
    }
  }, [view, activeCard]);

  const updateCard = useCallback((updated: VenueCard) => {
    setCards((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
  }, []);

  const handleCompleteNfcTap = useCallback(
    (slug: string) => {
      setCards((prev) =>
        prev.map((c) => (c.slug === slug ? { ...c, taps: c.taps + 1 } : c))
      );
      setSimulatorOpen(false);
      navigate('card', slug);
      notify(`Карта #${slug} считана (+1 касание)`);
    },
    [navigate, notify]
  );

  const handleCreateCard = useCallback(() => {
    const newCard = createBlankCard(cards, 'cafe');
    setCards((prev) => [newCard, ...prev]);
    navigate('editor', newCard.slug);
    notify(`Создана карта № ${newCard.serial}`);
  }, [cards, navigate, notify]);

  const handleClearCard = useCallback(
    (slug: string) => {
      setCards((prev) =>
        prev.map((c) => {
          if (c.slug !== slug) return c;
          const preset = NICHE_PRESETS.cafe;
          return {
            ...c,
            configured: false,
            name: `Свободная карта № ${c.serial}`,
            tagline: 'Готова к настройке под новое заведение за 1–2 минуты',
            initials: 'M',
            accentColor: '#E5B869',
            surface: 'obsidian',
            statusLabel: 'Ожидает настройки',
            taps: 0,
            internalNote: 'Очищена и готова для нового клиента',
            blocks: preset.sampleBlocks.map((b, i) => ({
              ...b,
              id: `reset-${c.serial}-${i}-${Date.now()}`,
            })),
          };
        })
      );
      notify(`Карта #${slug} очищена`);
    },
    [notify]
  );

  const handleResetAll = useCallback(() => {
    const restored = resetAllCards();
    setCards(restored);
    notify('Демо-данные восстановлены');
  }, [notify]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-dvh bg-[#08080C] text-moon-text">
        <Toast message={toastMsg} />

        <AnimatePresence mode="wait">
          {view === 'card' && activeCard && (
            <motion.div
              key={`view-card-${activeCard.slug}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={transitions.smooth}
            >
              <PublicCardView
                card={activeCard}
                onNotify={notify}
                guestLock={guestLock}
                onOpenStudio={() => navigate('admin')}
              />
            </motion.div>
          )}

          {view === 'card' && !activeCard && (
            <motion.div
              key="view-not-found"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex min-h-dvh flex-col items-center justify-center px-6 text-center"
            >
              <MoonLogo size={48} accent="#E5B869" />
              <h1 className="mt-4 font-display text-xl font-bold text-white">
                Карта не найдена
              </h1>
              <p className="mt-1.5 max-w-xs text-sm text-moon-muted">
                По этому коду ещё нет привязанного заведения или карта была удалена.
              </p>
              <button
                type="button"
                onClick={() => navigate('card', cards[0]?.slug || '0001')}
                className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-amber-400 px-5 py-3 text-sm font-bold text-[#09090D]"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Открыть демо-кофейню</span>
              </button>
            </motion.div>
          )}

          {view === 'admin' && (
            <motion.div
              key="view-admin"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={transitions.smooth}
            >
              <AdminDashboard
                cards={cards}
                onOpenCard={(slug) => navigate('card', slug)}
                onEditCard={(slug) => navigate('editor', slug)}
                onSimulateCard={(slug) => {
                  setActiveSlug(slug);
                  setSimulatorOpen(true);
                }}
                onCreateCard={handleCreateCard}
                onClearCard={handleClearCard}
                onResetAll={handleResetAll}
                onNotify={notify}
              />
            </motion.div>
          )}

          {view === 'editor' && (
            <motion.div
              key={`view-editor-${activeSlug}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={transitions.smooth}
            >
              {activeCard ? (
                <CardEditor
                  card={activeCard}
                  onUpdateCard={updateCard}
                  onOpenFullPreview={(slug) => navigate('card', slug)}
                  onNotify={notify}
                />
              ) : (
                <div className="flex min-h-dvh flex-col items-center justify-center px-4 text-center">
                  <Nfc className="h-10 w-10 text-amber-300" />
                  <p className="mt-3 text-sm text-moon-muted">Карта для редактирования не найдена</p>
                  <button
                    type="button"
                    onClick={() => navigate('admin')}
                    className="mt-4 rounded-xl bg-white/10 px-4 py-2 text-xs font-semibold text-white"
                  >
                    К списку карт
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Studio Navigation Dock (hidden if opened with ?guest=1) */}
        {!guestLock && (
          <StudioDock
            currentView={view}
            cards={cards}
            activeSlug={activeCard?.slug || cards[0]?.slug || '0001'}
            guestPreviewHidden={guestPreviewHidden}
            onSelectCard={(slug) => navigate('card', slug)}
            onNavigate={navigate}
            onOpenSimulator={() => setSimulatorOpen(true)}
            onToggleGuestPreview={() => setGuestPreviewHidden((v) => !v)}
          />
        )}

        {/* NFC Tap Simulator Modal */}
        <NfcTapSimulator
          isOpen={simulatorOpen}
          cards={cards}
          initialSlug={activeCard?.slug || cards[0]?.slug || '0001'}
          onClose={() => setSimulatorOpen(false)}
          onCompleteTap={handleCompleteNfcTap}
        />
      </div>
    </MotionConfig>
  );
}

export default App;
