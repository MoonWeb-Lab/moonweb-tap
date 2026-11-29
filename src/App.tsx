import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { ArrowLeft, Lock, Nfc, SlidersHorizontal } from 'lucide-react';
import { PublicCardView } from './components/card/PublicCardView';
import { AdminDashboard } from './components/studio/AdminDashboard';
import { CardEditor } from './components/studio/CardEditor';
import { NfcTapSimulator } from './components/studio/NfcTapSimulator';
import { OwnerPortal } from './components/studio/OwnerPortal';
import { StudioDock } from './components/studio/StudioDock';
import { MoonLogo } from './components/ui/MoonLogo';
import { Toast } from './components/ui/Toast';
import {
  createBatchPhysicalCards,
  createNewVenueWithCards,
  generateOwnerToken,
  loadStudioState,
  parseHashRoute,
  resetStudioState,
  saveStudioState,
} from './lib/storage';
import { transitions } from './lib/transitions';
import { AppView, CustomNicheMode, StudioState, VenueProfile } from './types/card';

export function App() {
  const [studio, setStudio] = useState<StudioState>(() => loadStudioState());
  const initialRoute = useMemo(() => parseHashRoute(studio), []); // initial parse only
  const [view, setView] = useState<AppView>(initialRoute.view);
  const [activeCardSlug, setActiveCardSlug] = useState<string>(() =>
    initialRoute.view === 'card'
      ? initialRoute.target
      : studio.cards[0]?.slug || '0001'
  );
  const [activeVenueId, setActiveVenueId] = useState<string>(() => {
    if (initialRoute.view === 'editor') return initialRoute.target;
    if (initialRoute.view === 'owner') {
      const byToken = studio.venues.find((v) => v.ownerToken === initialRoute.target);
      return byToken?.id || '';
    }
    const foundCard = studio.cards.find((c) => c.slug === initialRoute.target);
    return foundCard?.venueId || studio.venues[0]?.id || '';
  });
  const [ownerTokenParam, setOwnerTokenParam] = useState<string>(() =>
    initialRoute.view === 'owner' ? initialRoute.target : ''
  );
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
    }, 2600);
  }, []);

  useEffect(() => {
    saveStudioState(studio);
  }, [studio]);

  useEffect(() => {
    const syncFromHash = () => {
      const parsed = parseHashRoute(studio);
      setView(parsed.view);
      setGuestLock(parsed.guestLock);
      if (parsed.view === 'card') {
        setActiveCardSlug(parsed.target);
        const foundCard = studio.cards.find((c) => c.slug === parsed.target);
        if (foundCard?.venueId) setActiveVenueId(foundCard.venueId);
      } else if (parsed.view === 'editor') {
        setActiveVenueId(parsed.target);
      } else if (parsed.view === 'owner') {
        setOwnerTokenParam(parsed.target);
        const byToken = studio.venues.find((v) => v.ownerToken === parsed.target);
        setActiveVenueId(byToken?.id || '');
      }
    };
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, [studio]);

  const navigate = useCallback(
    (nextView: AppView, target?: string) => {
      setView(nextView);
      setGuestLock(false);

      if (nextView === 'admin') {
        window.location.hash = '#/admin';
      } else if (nextView === 'owner') {
        const token = target || ownerTokenParam;
        setOwnerTokenParam(token);
        window.location.hash = `#/owner/${token}`;
      } else if (nextView === 'editor') {
        const vId = target || activeVenueId || studio.venues[0]?.id || '';
        setActiveVenueId(vId);
        window.location.hash = `#/edit/${vId}`;
      } else {
        const slug = target || activeCardSlug || studio.cards[0]?.slug || '0001';
        setActiveCardSlug(slug);
        const card = studio.cards.find((c) => c.slug === slug);
        if (card?.venueId) setActiveVenueId(card.venueId);
        window.location.hash = `#/c/${slug}`;
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [activeCardSlug, activeVenueId, ownerTokenParam, studio.cards, studio.venues]
  );

  const openGuestCard = useCallback((slug: string) => {
    setView('card');
    setActiveCardSlug(slug);
    setGuestLock(true);
    window.location.hash = `#/c/${slug}?guest=1`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const activeCard = useMemo(
    () => studio.cards.find((c) => c.slug === activeCardSlug) || null,
    [studio.cards, activeCardSlug]
  );

  const activeVenueForCard = useMemo(() => {
    if (!activeCard?.venueId) return null;
    return studio.venues.find((v) => v.id === activeCard.venueId) || null;
  }, [activeCard, studio.venues]);

  const editorVenue = useMemo(
    () => studio.venues.find((v) => v.id === activeVenueId) || studio.venues[0] || null,
    [studio.venues, activeVenueId]
  );

  const editorBoundCards = useMemo(() => {
    if (!editorVenue) return [];
    return studio.cards.filter((c) => c.venueId === editorVenue.id);
  }, [studio.cards, editorVenue]);

  const ownerVenue = useMemo(
    () => studio.venues.find((v) => v.ownerToken === ownerTokenParam) || null,
    [studio.venues, ownerTokenParam]
  );

  const ownerBoundCards = useMemo(() => {
    if (!ownerVenue) return [];
    return studio.cards.filter((c) => c.venueId === ownerVenue.id);
  }, [studio.cards, ownerVenue]);

  useEffect(() => {
    if (view === 'admin') {
      document.title = 'Суперадмин: все заведения — MoonWeb lab';
    } else if (view === 'owner' && ownerVenue) {
      document.title = `Кабинет: ${ownerVenue.name}`;
    } else if (view === 'owner') {
      document.title = 'Доступ ограничен — MoonWeb lab';
    } else if (view === 'editor' && editorVenue) {
      document.title = `Настройка: ${editorVenue.name} — MoonWeb lab`;
    } else if (activeVenueForCard) {
      document.title = `${activeVenueForCard.name} — MoonWeb lab`;
    } else {
      document.title = 'MoonWeb lab — Умная NFC-визитка';
    }
  }, [view, editorVenue, activeVenueForCard, ownerVenue]);

  const handleSelectVenueDemo = useCallback(
    (venueId: string) => {
      const firstCard = studio.cards.find((c) => c.venueId === venueId);
      setActiveVenueId(venueId);
      if (firstCard) {
        navigate('card', firstCard.slug);
      } else {
        navigate('editor', venueId);
      }
    },
    [studio.cards, navigate]
  );

  const handleUpdateVenue = useCallback((updated: VenueProfile) => {
    setStudio((prev) => ({
      ...prev,
      venues: prev.venues.map((v) => (v.id === updated.id ? updated : v)),
    }));
  }, []);

  const handleRotateOwnerToken = useCallback(
    (venueId: string) => {
      const nextToken = generateOwnerToken();
      setStudio((prev) => ({
        ...prev,
        venues: prev.venues.map((v) =>
          v.id === venueId ? { ...v, ownerToken: nextToken } : v
        ),
      }));
      notify('Создана новая ссылка доступа для владельца (старая отозвана)');
    },
    [notify]
  );

  const handleCompleteNfcTap = useCallback(
    (slug: string) => {
      setStudio((prev) => ({
        ...prev,
        cards: prev.cards.map((c) =>
          c.slug === slug ? { ...c, taps: c.taps + 1 } : c
        ),
      }));
      setSimulatorOpen(false);
      navigate('card', slug);
      notify(`Карта #${slug} считана (+1 касание)`);
    },
    [navigate, notify]
  );

  const handleCreateVenue = useCallback(() => {
    setStudio((prev) => {
      const { venue, newCards } = createNewVenueWithCards(prev.venues, prev.cards, 'cafe', 1);
      setActiveVenueId(venue.id);
      setActiveCardSlug(newCards[0].slug);
      window.location.hash = `#/edit/${venue.id}`;
      setView('editor');
      notify(`Создано заведение и карта № ${newCards[0].serial}`);
      return {
        ...prev,
        venues: [venue, ...prev.venues],
        cards: [...newCards, ...prev.cards],
      };
    });
  }, [notify]);

  const handleSaveCustomNiche = useCallback((label: string, mode: CustomNicheMode) => {
    const cleaned = label.trim();
    if (!cleaned) return;
    setStudio((prev) => {
      const existing = prev.customNiches || [];
      const duplicate = existing.some(
        (item) => item.label.toLowerCase() === cleaned.toLowerCase() && item.mode === mode
      );
      if (duplicate) return prev;
      return {
        ...prev,
        customNiches: [{ id: `cn-${Date.now()}`, label: cleaned, mode }, ...existing],
      };
    });
  }, []);

  const handleIssueBatchCards = useCallback(
    (venueId: string, count: number) => {
      setStudio((prev) => {
        const batch = createBatchPhysicalCards(prev.cards, venueId, count);
        notify(
          `Выпущено ${count} ${count === 1 ? 'карта' : 'карт'} (#${batch[0].serial}${
            count > 1 ? `–#${batch[batch.length - 1].serial}` : ''
          })`
        );
        return {
          ...prev,
          cards: [...prev.cards, ...batch],
        };
      });
    },
    [notify]
  );

  const handleReassignCard = useCallback(
    (cardId: string, venueId: string | null) => {
      setStudio((prev) => ({
        ...prev,
        cards: prev.cards.map((c) => (c.id === cardId ? { ...c, venueId } : c)),
      }));
      notify(venueId ? 'Карта привязана к заведению' : 'Карта переведена в резерв');
    },
    [notify]
  );

  const handleUpdateCardLabel = useCallback((cardId: string, label: string) => {
    setStudio((prev) => ({
      ...prev,
      cards: prev.cards.map((c) => (c.id === cardId ? { ...c, label } : c)),
    }));
  }, []);

  const handleResetAll = useCallback(() => {
    const restored = resetStudioState();
    setStudio(restored);
    setActiveCardSlug(restored.cards[0]?.slug || '0001');
    setActiveVenueId(restored.venues[0]?.id || '');
    notify('Демо-данные восстановлены');
  }, [notify]);

  // Never show global multi-venue StudioDock inside guestLock OR inside isolated Owner Portal
  const showGlobalStudioDock = !guestLock && view !== 'owner';

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-dvh bg-[#08080C] text-moon-text">
        <Toast message={toastMsg} />

        <AnimatePresence mode="wait">
          {view === 'card' && activeCard && activeVenueForCard && (
            <motion.div
              key={`view-card-${activeCard.slug}-${activeVenueForCard.id}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={transitions.smooth}
            >
              <PublicCardView
                venue={activeVenueForCard}
                card={activeCard}
                onNotify={notify}
                guestLock={guestLock}
                onOpenStudio={() => navigate('admin')}
              />
            </motion.div>
          )}

          {view === 'card' && activeCard && !activeVenueForCard && (
            <motion.div
              key={`view-spare-${activeCard.slug}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex min-h-dvh flex-col items-center justify-center px-6 text-center"
            >
              <MoonLogo size={52} accent="#E5B869" />
              <span className="mt-4 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 font-mono text-xs font-bold text-amber-300">
                NFC-карта № {activeCard.serial}
              </span>
              <h1 className="mt-3 font-display text-xl font-bold text-white">
                Карта пока свободна
              </h1>
              <p className="mt-1.5 max-w-xs text-sm text-moon-muted">
                Эту карту можно в 1 клик привязать к любому заведению или новому столику в кабинете.
              </p>
              {!guestLock && (
                <button
                  type="button"
                  onClick={() => navigate('admin')}
                  className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-amber-400 px-5 py-3 text-sm font-bold text-[#09090D]"
                >
                  <SlidersHorizontal className="h-4 w-4" />
                  <span>Привязать в кабинете</span>
                </button>
              )}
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
                onClick={() => navigate('card', studio.cards[0]?.slug || '0001')}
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
                venues={studio.venues}
                cards={studio.cards}
                onOpenCard={(slug) => navigate('card', slug)}
                onEditVenue={(venueId) => navigate('editor', venueId)}
                onOpenOwnerPortal={(token) => navigate('owner', token)}
                onSimulateCard={(slug) => {
                  setActiveCardSlug(slug);
                  setSimulatorOpen(true);
                }}
                onCreateVenue={handleCreateVenue}
                onIssueBatchCards={handleIssueBatchCards}
                onReassignCard={handleReassignCard}
                onUpdateCardLabel={handleUpdateCardLabel}
                onResetAll={handleResetAll}
                onNotify={notify}
              />
            </motion.div>
          )}

          {view === 'editor' && (
            <motion.div
              key={`view-editor-${editorVenue?.id || 'empty'}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={transitions.smooth}
            >
              {editorVenue ? (
                <CardEditor
                  venue={editorVenue}
                  boundCards={editorBoundCards}
                  customNiches={studio.customNiches || []}
                  onUpdateVenue={handleUpdateVenue}
                  onUpdateCardLabel={handleUpdateCardLabel}
                  onIssueBatchCards={handleIssueBatchCards}
                  onRotateOwnerToken={handleRotateOwnerToken}
                  onOpenOwnerPortal={(token) => navigate('owner', token)}
                  onSaveCustomNiche={handleSaveCustomNiche}
                  onOpenFullPreview={(slug) => navigate('card', slug)}
                  onNotify={notify}
                />
              ) : (
                <div className="flex min-h-dvh flex-col items-center justify-center px-4 text-center">
                  <Nfc className="h-10 w-10 text-amber-300" />
                  <p className="mt-3 text-sm text-moon-muted">Заведение для редактирования не найдено</p>
                  <button
                    type="button"
                    onClick={() => navigate('admin')}
                    className="mt-4 rounded-xl bg-white/10 px-4 py-2 text-xs font-semibold text-white"
                  >
                    К списку заведений
                  </button>
                </div>
              )}
            </motion.div>
          )}

          {view === 'owner' && (
            <motion.div
              key={`view-owner-${ownerTokenParam}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={transitions.smooth}
            >
              {ownerVenue ? (
                <OwnerPortal
                  venue={ownerVenue}
                  boundCards={ownerBoundCards}
                  customNiches={studio.customNiches || []}
                  onUpdateVenue={handleUpdateVenue}
                  onUpdateCardLabel={handleUpdateCardLabel}
                  onSaveCustomNiche={handleSaveCustomNiche}
                  onOpenGuestCard={openGuestCard}
                  onNotify={notify}
                />
              ) : (
                <div className="flex min-h-dvh flex-col items-center justify-center px-6 text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-red-400/25 bg-red-500/10 text-red-300">
                    <Lock className="h-6 w-6" />
                  </div>
                  <h1 className="mt-4 font-display text-xl font-bold text-white">
                    Нет доступа к кабинету
                  </h1>
                  <p className="mt-1.5 max-w-xs text-sm text-moon-muted">
                    Ссылка недействительна или ключ доступа был обновлён администратором MoonWeb lab.
                  </p>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {showGlobalStudioDock && (
          <StudioDock
            currentView={view}
            venues={studio.venues}
            cards={studio.cards}
            activeCardSlug={activeCardSlug}
            activeVenueId={activeVenueForCard?.id || editorVenue?.id || studio.venues[0]?.id || ''}
            guestPreviewHidden={guestPreviewHidden}
            onSelectVenueDemo={handleSelectVenueDemo}
            onNavigate={navigate}
            onOpenSimulator={() => setSimulatorOpen(true)}
            onToggleGuestPreview={() => setGuestPreviewHidden((v) => !v)}
          />
        )}

        <NfcTapSimulator
          isOpen={simulatorOpen}
          cards={studio.cards}
          venues={studio.venues}
          initialSlug={activeCardSlug}
          onClose={() => setSimulatorOpen(false)}
          onCompleteTap={handleCompleteNfcTap}
        />
      </div>
    </MotionConfig>
  );
}

export default App;
