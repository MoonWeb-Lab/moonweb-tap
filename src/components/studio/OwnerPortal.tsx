import { useState } from 'react';
import { LayoutGroup, motion } from 'framer-motion';
import {
  ArrowUpRight,
  Copy,
  Lock,
  Nfc,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { copyTextToClipboard } from '../../lib/clipboard';
import { getContrastText, hexToRgba } from '../../lib/color';
import { buildCardShareUrl } from '../../lib/storage';
import { transitions } from '../../lib/transitions';
import {
  CustomNicheDef,
  CustomNicheMode,
  PhysicalCard,
  VenueProfile,
} from '../../types/card';
import { PublicCardView } from '../card/PublicCardView';
import { MoonLogo } from '../ui/MoonLogo';
import { CardEditor } from './CardEditor';

interface OwnerPortalProps {
  venue: VenueProfile;
  boundCards: PhysicalCard[];
  customNiches?: CustomNicheDef[];
  onUpdateVenue: (updated: VenueProfile) => void;
  onUpdateCardLabel: (cardId: string, label: string) => void;
  onSaveCustomNiche?: (label: string, mode: CustomNicheMode) => void;
  onOpenGuestCard: (slug: string) => void;
  onNotify: (msg: string) => void;
}

type OwnerTab = 'cards' | 'editor' | 'preview';

export function OwnerPortal({
  venue,
  boundCards,
  customNiches = [],
  onUpdateVenue,
  onUpdateCardLabel,
  onSaveCustomNiche,
  onOpenGuestCard,
  onNotify,
}: OwnerPortalProps) {
  const [tab, setTab] = useState<OwnerTab>('cards');
  const totalTaps = boundCards.reduce((sum, c) => sum + c.taps, 0);
  const contrastText = getContrastText(venue.accentColor);

  const primaryCard: PhysicalCard = boundCards[0] || {
    id: 'owner-preview',
    serial: '0001',
    slug: '0001',
    venueId: venue.id,
    label: 'Основная карта',
    taps: 0,
  };

  const copyGuestLink = async (slug: string) => {
    const url = buildCardShareUrl(slug, true);
    await copyTextToClipboard(url);
    onNotify(`Ссылка гостя #${slug} скопирована`);
  };

  return (
    <div className="min-h-dvh bg-[#08080C] text-moon-text">
      {/* Isolated Venue Header (only when not in full card preview) */}
      {tab !== 'preview' && (
        <header className="border-b border-white/8 bg-[#0B0B10]/90 px-4 pb-3 pt-safe backdrop-blur-md sm:px-6 sm:pt-5">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex min-w-0 items-center gap-3">
              <div
                className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/15 font-display text-base font-extrabold"
                style={{
                  backgroundColor: hexToRgba(venue.accentColor, 0.16),
                  color: venue.accentColor,
                }}
              >
                {venue.logoUrl ? (
                  <img src={venue.logoUrl} alt="" className="h-full w-full object-cover" />
                ) : (
                  venue.initials
                )}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="truncate font-display text-base font-extrabold text-white sm:text-lg">
                    {venue.name}
                  </h1>
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                    <Lock className="h-2.5 w-2.5" />
                    Личный кабинет
                  </span>
                </div>
                <p className="truncate text-[11px] text-moon-muted">
                  Управление страницей и картами вашего заведения
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setTab('preview')}
              className="flex min-h-[38px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold"
              style={{ backgroundColor: venue.accentColor, color: contrastText }}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Как видит гость</span>
            </button>
          </div>
        </header>
      )}

      {/* Tab 1: Only THIS Venue's Cards & Stats */}
      {tab === 'cards' && (
        <main className="mx-auto max-w-4xl px-4 pb-28 pt-5 sm:px-6">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-white/8 bg-[#12121A] p-4">
              <div className="text-xs text-moon-muted">Ваши NFC-карты</div>
              <div className="mt-1 font-display text-2xl font-extrabold text-white">
                {boundCards.length}
              </div>
            </div>
            <div className="rounded-2xl border border-white/8 bg-[#12121A] p-4">
              <div className="text-xs text-moon-muted">Всего касаний</div>
              <div
                className="mt-1 font-display text-2xl font-extrabold"
                style={{ color: venue.accentColor }}
              >
                {totalTaps}
              </div>
            </div>
          </div>

          <section className="mt-5">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="font-display text-sm font-bold text-white">
                Ваши привязанные карты
              </h2>
              <button
                type="button"
                onClick={() => setTab('editor')}
                className="text-xs font-semibold hover:underline"
                style={{ color: venue.accentColor }}
              >
                Редактировать страницу →
              </button>
            </div>

            <div className="space-y-2.5">
              {boundCards.map((card) => (
                <div
                  key={card.id}
                  className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-[#12121A] p-3.5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <span
                      className="shrink-0 rounded-xl px-2.5 py-1.5 font-mono text-xs font-bold"
                      style={{
                        backgroundColor: hexToRgba(venue.accentColor, 0.16),
                        color: venue.accentColor,
                      }}
                    >
                      #{card.serial}
                    </span>
                    <div className="min-w-0 flex-1">
                      <input
                        type="text"
                        value={card.label}
                        onChange={(e) => onUpdateCardLabel(card.id, e.target.value)}
                        aria-label={`Название точки карты ${card.serial}`}
                        className="w-full bg-transparent text-sm font-semibold text-white outline-none focus:underline"
                      />
                      <div className="mt-0.5 font-mono text-[11px] text-moon-muted">
                        {card.taps} касаний • #/c/{card.slug}?guest=1
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => copyGuestLink(card.slug)}
                      className="flex min-h-[38px] items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 text-xs font-semibold text-sky-300 hover:bg-white/10"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      <span>NFC-ссылка</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenGuestCard(card.slug)}
                      className="flex min-h-[38px] items-center gap-1 rounded-xl bg-white/12 px-3 text-xs font-semibold text-white hover:bg-white/20"
                    >
                      <span>Открыть</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}

              {boundCards.length === 0 && (
                <div className="rounded-2xl border border-white/10 bg-[#12121A] p-6 text-center text-xs text-moon-muted">
                  К вашему заведению пока не привязаны физические карты.
                </div>
              )}
            </div>

            <div className="mt-4 flex items-center gap-2.5 rounded-2xl border border-white/8 bg-white/[0.02] p-3.5 text-xs text-moon-muted">
              <MoonLogo size={22} accent={venue.accentColor} animateWaves={false} />
              <span>
                Нужны дополнительные NFC-карты на новые столики? Обратитесь к менеджеру{' '}
                <strong className="text-white">MoonWeb lab</strong>.
              </span>
            </div>
          </section>
        </main>
      )}

      {/* Tab 2: Isolated Editor (NO other venues, NO card minting) */}
      {tab === 'editor' && (
        <div className="px-4 sm:px-6">
          <CardEditor
            venue={venue}
            boundCards={boundCards}
            customNiches={customNiches}
            isOwnerMode
            onUpdateVenue={onUpdateVenue}
            onUpdateCardLabel={onUpdateCardLabel}
            onSaveCustomNiche={onSaveCustomNiche}
            onIssueBatchCards={() => {}}
            onOpenFullPreview={onOpenGuestCard}
            onNotify={onNotify}
          />
        </div>
      )}

      {/* Tab 3: Live Guest View inside Owner Portal */}
      {tab === 'preview' && (
        <PublicCardView
          venue={venue}
          card={primaryCard}
          onNotify={onNotify}
          guestLock
        />
      )}

      {/* Isolated Owner Dock (strictly scoped to this single venue) */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex justify-center px-3 pb-3 pb-safe">
        <LayoutGroup id="owner-portal-dock">
          <nav
            aria-label="Навигация кабинета владельца"
            className="pointer-events-auto flex items-center gap-1 rounded-full border border-white/15 bg-[#12121A]/95 p-1.5 shadow-dock backdrop-blur-xl"
          >
            {[
              { key: 'cards' as const, label: 'Мои карты', icon: Nfc },
              { key: 'editor' as const, label: 'Редактор', icon: SlidersHorizontal },
              { key: 'preview' as const, label: 'Визитка', icon: Sparkles },
            ].map((item) => {
              const Icon = item.icon;
              const active = tab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setTab(item.key)}
                  className="relative flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition-colors"
                  style={{ color: active ? '#FFFFFF' : '#9C9CAE' }}
                >
                  {active && (
                    <motion.span
                      layoutId="ownerDockPill"
                      transition={transitions.springSnappy}
                      className="absolute inset-0 rounded-full bg-white/15"
                    />
                  )}
                  <Icon
                    className="relative z-10 h-3.5 w-3.5"
                    style={active ? { color: venue.accentColor } : undefined}
                  />
                  <span className="relative z-10">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </LayoutGroup>
      </div>
    </div>
  );
}
