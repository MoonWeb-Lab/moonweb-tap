import { motion, LayoutGroup } from 'framer-motion';
import { Eye, EyeOff, LayoutGrid, Nfc, SlidersHorizontal, Sparkles } from 'lucide-react';
import { hexToRgba } from '../../lib/color';
import { transitions } from '../../lib/transitions';
import { AppView, VenueCard } from '../../types/card';

interface StudioDockProps {
  currentView: AppView;
  cards: VenueCard[];
  activeSlug: string;
  guestPreviewHidden: boolean;
  onSelectCard: (slug: string) => void;
  onNavigate: (view: AppView, slug?: string) => void;
  onOpenSimulator: () => void;
  onToggleGuestPreview: () => void;
}

export function StudioDock({
  currentView,
  cards,
  activeSlug,
  guestPreviewHidden,
  onSelectCard,
  onNavigate,
  onOpenSimulator,
  onToggleGuestPreview,
}: StudioDockProps) {
  const activeCard = cards.find((c) => c.slug === activeSlug) || cards[0];
  const accent = activeCard?.accentColor || '#E5B869';

  if (guestPreviewHidden && currentView === 'card') {
    return (
      <div className="fixed bottom-4 right-4 z-50 pb-safe">
        <motion.button
          type="button"
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          whileTap={{ scale: 0.94 }}
          onClick={onToggleGuestPreview}
          className="flex items-center gap-2 rounded-full border border-white/15 bg-[#12121A]/90 px-3.5 py-2 text-xs font-semibold text-white shadow-dock backdrop-blur-xl"
        >
          <Eye className="h-3.5 w-3.5" style={{ color: accent }} />
          <span>Панель демо</span>
        </motion.button>
      </div>
    );
  }

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex flex-col items-center gap-2 px-3 pb-3 pb-safe">
      {/* Quick Demo Switcher Strip (only on card view so presenter can flip businesses in 1 tap) */}
      {currentView === 'card' && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={transitions.smooth}
          className="no-scrollbar pointer-events-auto flex max-w-full items-center gap-1.5 overflow-x-auto rounded-full border border-white/10 bg-[#101017]/88 p-1.5 shadow-dock backdrop-blur-xl"
        >
          <span className="shrink-0 pl-2 pr-1 text-[10px] font-bold uppercase tracking-wider text-moon-subtle">
            Демо:
          </span>
          {cards.slice(0, 5).map((c) => {
            const isActive = c.slug === activeSlug;
            const shortName = c.name
              .replace(/Кофейня |Барбершоп |Бистро |Бьюти-студия |Свободная карта /g, '')
              .replace(/[«»]/g, '');
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => onSelectCard(c.slug)}
                className="relative shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors"
                style={
                  isActive
                    ? {
                        backgroundColor: hexToRgba(c.accentColor, 0.2),
                        color: c.accentColor,
                      }
                    : {
                        color: '#9C9CAE',
                      }
                }
              >
                {shortName}
              </button>
            );
          })}
        </motion.div>
      )}

      {/* Main Dock Navigation */}
      <LayoutGroup id="studio-dock">
        <nav
          aria-label="Навигация демонстрации MoonWeb lab"
          className="pointer-events-auto flex max-w-[calc(100vw-20px)] items-center gap-0.5 rounded-full border border-white/12 bg-[#12121A]/94 p-1 shadow-dock backdrop-blur-xl sm:gap-1 sm:p-1.5"
        >
          {[
            {
              id: 'card' as const,
              label: 'Визитка',
              icon: Sparkles,
              active: currentView === 'card',
              onClick: () => onNavigate('card', activeSlug),
            },
            {
              id: 'sim' as const,
              label: 'NFC',
              icon: Nfc,
              active: false,
              onClick: onOpenSimulator,
            },
            {
              id: 'editor' as const,
              label: 'Редактор',
              icon: SlidersHorizontal,
              active: currentView === 'editor',
              onClick: () => onNavigate('editor', activeSlug),
            },
            {
              id: 'admin' as const,
              label: 'Карты',
              icon: LayoutGrid,
              active: currentView === 'admin',
              onClick: () => onNavigate('admin'),
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={item.onClick}
                className="relative flex items-center gap-1 rounded-full px-2.5 py-2 text-[11px] font-semibold transition-colors sm:gap-1.5 sm:px-3.5 sm:text-xs"
                style={{ color: item.active ? '#FFFFFF' : '#9C9CAE' }}
              >
                {item.active && (
                  <motion.span
                    layoutId="dockActivePill"
                    transition={transitions.springSnappy}
                    className="absolute inset-0 rounded-full bg-white/12"
                  />
                )}
                <Icon
                  className="relative z-10 h-3.5 w-3.5 shrink-0"
                  style={item.active ? { color: accent } : undefined}
                />
                <span className="relative z-10 whitespace-nowrap">{item.label}</span>
              </button>
            );
          })}

          {currentView === 'card' && (
            <button
              type="button"
              onClick={onToggleGuestPreview}
              title="Скрыть панель — показать чистый вид гостя"
              aria-label="Скрыть панель демо"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-moon-muted transition-colors hover:bg-white/10 hover:text-white sm:ml-0.5 sm:h-8 sm:w-8"
            >
              <EyeOff className="h-3.5 w-3.5" />
            </button>
          )}
        </nav>
      </LayoutGroup>
    </div>
  );
}
