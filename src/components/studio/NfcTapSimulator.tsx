import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CheckCircle2, Nfc, Smartphone, Sparkles, X } from 'lucide-react';
import { hexToRgba } from '../../lib/color';
import { transitions } from '../../lib/transitions';
import { PhysicalCard, VenueProfile } from '../../types/card';
import { MoonLogo } from '../ui/MoonLogo';

interface NfcTapSimulatorProps {
  isOpen: boolean;
  cards: PhysicalCard[];
  venues: VenueProfile[];
  initialSlug: string;
  onClose: () => void;
  onCompleteTap: (slug: string) => void;
}

type SimStage = 'ready' | 'tapping' | 'detected';

export function NfcTapSimulator({
  isOpen,
  cards,
  venues,
  initialSlug,
  onClose,
  onCompleteTap,
}: NfcTapSimulatorProps) {
  const shouldReduceMotion = useReducedMotion();
  const [selectedSlug, setSelectedSlug] = useState(initialSlug);
  const [stage, setStage] = useState<SimStage>('ready');

  useEffect(() => {
    if (isOpen) {
      setSelectedSlug(initialSlug);
      setStage('ready');
    }
  }, [isOpen, initialSlug]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const activeCard = cards.find((c) => c.slug === selectedSlug) || cards[0];
  const activeVenue = venues.find((v) => v.id === activeCard?.venueId) || null;
  const accent = activeVenue?.accentColor || '#E5B869';

  const startTapSequence = () => {
    if (!activeCard || stage !== 'ready') return;
    setStage('tapping');
    const detectDelay = shouldReduceMotion ? 250 : 950;
    const openDelay = shouldReduceMotion ? 500 : 1650;

    window.setTimeout(() => {
      setStage('detected');
    }, detectDelay);

    window.setTimeout(() => {
      onCompleteTap(activeCard.slug);
    }, openDelay);
  };

  return (
    <AnimatePresence>
      {isOpen && activeCard && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Симулятор касания NFC карты"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/85 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 14 }}
            transition={transitions.spring}
            className="relative z-10 w-full max-w-[420px] overflow-hidden rounded-[28px] border border-white/12 bg-[#101017] p-5 text-white shadow-dock"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <MoonLogo size={28} accent={accent} />
                <div>
                  <h2 className="font-display text-base font-bold leading-tight">
                    Симулятор касания NFC
                  </h2>
                  <p className="text-[11px] text-moon-muted">
                    Как это работает у гостя в заведении
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Закрыть симулятор"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/8 text-moon-muted hover:bg-white/15 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Physical Card Picker Pills */}
            <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto pb-1">
              {cards.slice(0, 12).map((c) => {
                const v = venues.find((item) => item.id === c.venueId);
                const chipAccent = v?.accentColor || '#E5B869';
                const selected = c.slug === activeCard.slug;
                const shortTitle = v
                  ? v.name.replace(/Кофейня |Барбершоп |Бистро |Бьюти-студия /g, '')
                  : 'Свободна';
                return (
                  <button
                    key={c.id}
                    type="button"
                    disabled={stage !== 'ready'}
                    onClick={() => setSelectedSlug(c.slug)}
                    className="shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all disabled:opacity-60"
                    style={
                      selected
                        ? {
                            backgroundColor: hexToRgba(chipAccent, 0.16),
                            borderColor: chipAccent,
                            color: chipAccent,
                          }
                        : {
                            backgroundColor: 'rgba(255,255,255,0.03)',
                            borderColor: 'rgba(255,255,255,0.09)',
                            color: '#A1A1B0',
                          }
                    }
                  >
                    #{c.serial} • {shortTitle}
                  </button>
                );
              })}
            </div>

            {/* Interactive NFC Animation Stage */}
            <div className="relative mt-4 flex h-[270px] flex-col items-center justify-center overflow-hidden rounded-2xl border border-white/8 bg-[#09090D] p-4">
              <AnimatePresence>
                {(stage === 'tapping' || stage === 'detected') && !shouldReduceMotion && (
                  <>
                    {[0, 1, 2].map((ring) => (
                      <motion.div
                        key={ring}
                        initial={{ scale: 0.4, opacity: 0.7 }}
                        animate={{ scale: 2.6, opacity: 0 }}
                        transition={{
                          duration: 1.4,
                          delay: ring * 0.25,
                          repeat: Infinity,
                          ease: 'easeOut',
                        }}
                        className="pointer-events-none absolute h-24 w-24 rounded-full border-2"
                        style={{ borderColor: accent }}
                      />
                    ))}
                  </>
                )}
              </AnimatePresence>

              <motion.div
                animate={
                  stage === 'tapping'
                    ? { y: -14, scale: 0.98 }
                    : stage === 'detected'
                    ? { y: -18, scale: 1.02 }
                    : { y: -22, scale: 1 }
                }
                transition={transitions.spring}
                className="relative z-10 flex h-32 w-56 flex-col justify-between overflow-hidden rounded-2xl border border-white/15 p-4 shadow-2xl"
                style={{
                  background: `linear-gradient(135deg, #171722 0%, #0D0D13 65%, ${hexToRgba(
                    accent,
                    0.22
                  )} 100%)`,
                }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <MoonLogo size={20} accent={accent} animateWaves={false} />
                    <span className="font-display text-xs font-bold tracking-wide text-white">
                      MoonWeb lab
                    </span>
                  </div>
                  <Nfc className="h-5 w-5" style={{ color: accent }} />
                </div>

                <div>
                  <div className="truncate font-mono text-[10px] text-moon-muted">
                    #{activeCard.serial} • {activeCard.label}
                  </div>
                  <div className="mt-0.5 truncate font-mono text-[11px] font-semibold text-white/90">
                    moonweb.tap/#/c/{activeCard.slug}
                  </div>
                </div>
              </motion.div>

              <motion.div
                animate={
                  stage === 'ready'
                    ? { y: 42, opacity: 0.85 }
                    : stage === 'tapping'
                    ? { y: -8, opacity: 1, scale: 1.05 }
                    : { y: -4, opacity: 1, scale: 1 }
                }
                transition={transitions.spring}
                className="relative z-20 -mt-3 flex items-center gap-2 rounded-2xl border border-white/15 bg-[#181824]/95 px-4 py-2.5 shadow-xl backdrop-blur-md"
              >
                {stage === 'detected' ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    <span className="text-xs font-semibold text-emerald-300">
                      Считано! Открываем визитку...
                    </span>
                  </>
                ) : (
                  <>
                    <Smartphone className="h-4 w-4" style={{ color: accent }} />
                    <span className="text-xs font-medium text-moon-text">
                      {stage === 'tapping'
                        ? 'Чтение NFC-чипа...'
                        : 'Нажмите ниже, чтобы приложить'}
                    </span>
                  </>
                )}
              </motion.div>
            </div>

            <div className="mt-3.5 rounded-xl border border-white/8 bg-white/[0.03] px-3.5 py-2.5 text-[11.5px] leading-relaxed text-moon-muted">
              <strong className="text-white">Несколько карт на 1 кафе:</strong> карта{' '}
              <code className="font-mono text-white">#{activeCard.serial}</code> открывает профиль{' '}
              <strong className="text-white">{activeVenue ? activeVenue.name : 'резерва'}</strong> и
              считает касания именно с этой точки.
            </div>

            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              disabled={stage !== 'ready'}
              onClick={startTapSequence}
              className="mt-4 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-bold text-[#09090D] transition-opacity disabled:opacity-70"
              style={{ backgroundColor: accent }}
            >
              <Sparkles className="h-4 w-4" />
              <span>
                {stage === 'ready'
                  ? `Приложить телефон к карте #${activeCard.serial}`
                  : 'Открываем страницу...'}
              </span>
            </motion.button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
