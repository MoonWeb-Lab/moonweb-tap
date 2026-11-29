import { LayoutGroup, motion } from 'framer-motion';
import { Eye, EyeOff, LayoutGrid, Nfc, SlidersHorizontal, Sparkles } from 'lucide-react';
import { hexToRgba } from '../../lib/color';
import { transitions } from '../../lib/transitions';
import { AppView, PhysicalCard, VenueProfile } from '../../types/card';

interface StudioDockProps {
  currentView: AppView;
  venues: VenueProfile[];
  cards: PhysicalCard[];
  activeCardSlug: string;
  activeVenueId: string;
  guestPreviewHidden: boolean;
  onSelectVenueDemo: (venueId: string) => void;
  onNavigate: (view: AppView, target?: string) => void;
  onOpenSimulator: () => void;
  onToggleGuestPreview: () => void;
}

export function StudioDock({
  currentView,
  venues,
  cards,
  activeCardSlug,
  activeVenueId,
  guestPreviewHidden,
  onSelectVenueDemo,
  onNavigate,
  onOpenSimulator,
  onToggleGuestPreview,
}: StudioDockProps) {
  const activeVenue = venues.find((v) => v.id === activeVenueId) || venues[0];
  const accent = activeVenue?.accentColor || '#E5B869';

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
      {/* Quick Venue Demo Switcher */}
      {currentView === 'card' && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={transitions.smooth}
          className="no-scrollbar pointer-events-auto flex max-w-[calc(100vw-20px)] items-center gap-1.5 overflow-x-auto rounded-full border border-white/15 bg-[#101017]/95 p-1.5 shadow-dock backdrop-blur-xl"
        >
          <span className="shrink-0 pl-2 pr-1 text-[10px] font-bold uppercase tracking-wider text-moon-subtle">
            Демо:
          </span>
          {venues.slice(0, 6).map((v) => {
            const isActive = v.id === activeVenueId;
            const count = cards.filter((c) => c.venueId === v.id).length;
            const shortName = v.name
              .replace(/Кофейня |Барбершоп |Бистро |Бьюти-студия /g, '')
              .replace(/[«»]/g, '');
            return (
              <button
                key={v.id}
                type="button"
                onClick={() => onSelectVenueDemo(v.id)}
                className="relative flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors"
                style={
                  isActive
                    ? {
                        backgroundColor: hexToRgba(v.accentColor, 0.2),
                        color: v.accentColor,
                      }
                    : {
                        color: '#9C9CAE',
                      }
                }
              >
                <span>{shortName}</span>
                {count > 1 && (
                  <span className="rounded bg-white/10 px-1 font-mono text-[9px] opacity-80">
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </motion.div>
      )}

      {/* Main Dock Navigation */}
      <LayoutGroup id="studio-dock">
        <nav
          aria-label="Навигация демонстрации MoonWeb lab"
          className="pointer-events-auto flex max-w-[calc(100vw-20px)] items-center gap-0.5 rounded-full border border-white/15 bg-[#12121A]/95 p-1 shadow-dock backdrop-blur-xl sm:gap-1 sm:p-1.5"
        >
          {[
            {
              id: 'card' as const,
              label: 'Визитка',
              icon: Sparkles,
              active: currentView === 'card',
              onClick: () => onNavigate('card', activeCardSlug),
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
              onClick: () => onNavigate('editor', activeVenueId),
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
                    className="absolute inset-0 rounded-full bg-white/15"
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
