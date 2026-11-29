import { useMemo, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import {
  ArrowUpRight,
  ChevronDown,
  Copy,
  Database,
  Eye,
  KeyRound,
  Layers,
  Nfc,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Smartphone,
} from 'lucide-react';
import { copyTextToClipboard } from '../../lib/clipboard';
import { hexToRgba } from '../../lib/color';
import { buildCardShareUrl, buildOwnerPortalUrl } from '../../lib/storage';
import { staggerContainer, staggerItem, transitions } from '../../lib/transitions';
import { PhysicalCard, VenueProfile } from '../../types/card';
import { MoonLogo } from '../ui/MoonLogo';

interface AdminDashboardProps {
  venues: VenueProfile[];
  cards: PhysicalCard[];
  onOpenCard: (slug: string) => void;
  onEditVenue: (venueId: string) => void;
  onOpenOwnerPortal: (ownerToken: string) => void;
  onSimulateCard: (slug: string) => void;
  onCreateVenue: () => void;
  onIssueBatchCards: (venueId: string, count: number) => void;
  onReassignCard: (cardId: string, venueId: string | null) => void;
  onUpdateCardLabel: (cardId: string, label: string) => void;
  onResetAll: () => void;
  onNotify: (msg: string) => void;
}

export function AdminDashboard({
  venues,
  cards,
  onOpenCard,
  onEditVenue,
  onOpenOwnerPortal,
  onSimulateCard,
  onCreateVenue,
  onIssueBatchCards,
  onReassignCard,
  onUpdateCardLabel,
  onResetAll,
  onNotify,
}: AdminDashboardProps) {
  const [showArch, setShowArch] = useState(true);
  const [activeTab, setActiveTab] = useState<'venues' | 'cards'>('venues');
  const [cardFilter, setCardFilter] = useState<'all' | 'assigned' | 'free'>('all');
  const [openGroupIds, setOpenGroupIds] = useState<string[]>([]);

  const toggleRegistryGroup = (groupId: string) => {
    setOpenGroupIds((prev) =>
      prev.includes(groupId) ? prev.filter((id) => id !== groupId) : [...prev, groupId]
    );
  };

  const totalTaps = useMemo(() => cards.reduce((sum, c) => sum + c.taps, 0), [cards]);

  const freeCards = useMemo(() => cards.filter((c) => c.venueId === null), [cards]);

  const copyGuestLink = async (slug: string) => {
    const url = buildCardShareUrl(slug, true);
    await copyTextToClipboard(url);
    onNotify(`Ссылка гостя #${slug} скопирована`);
  };

  const copyOwnerLink = async (venue: VenueProfile) => {
    const url = buildOwnerPortalUrl(venue.ownerToken);
    await copyTextToClipboard(url);
    onNotify(`Кабинет владельца для «${venue.name}» скопирован`);
  };

  const renderRegistryCardRow = (card: PhysicalCard, accentHex: string | null) => (
    <div
      key={card.id}
      className="flex flex-col gap-2.5 rounded-xl border border-white/8 bg-[#12121A] p-3 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <span
          className="shrink-0 rounded-xl px-2.5 py-1.5 font-mono text-xs font-bold"
          style={
            accentHex
              ? {
                  backgroundColor: hexToRgba(accentHex, 0.16),
                  color: accentHex,
                }
              : {
                  backgroundColor: 'rgba(255,255,255,0.08)',
                  color: '#A1A1B0',
                }
          }
        >
          #{card.serial}
        </span>
        <div className="min-w-0 flex-1 space-y-0.5">
          <input
            type="text"
            value={card.label}
            onChange={(e) => onUpdateCardLabel(card.id, e.target.value)}
            className="w-full bg-transparent text-sm font-semibold text-white outline-none focus:underline"
            aria-label={`Подпись карты ${card.serial}`}
          />
          <div className="flex flex-wrap items-center gap-2 text-[11px] text-moon-muted">
            <code className="font-mono text-sky-300">
              #/c/{card.slug}
              {accentHex ? '?guest=1' : ''}
            </code>
            <span>• {card.taps} касаний</span>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <select
          value={card.venueId || ''}
          onChange={(e) => onReassignCard(card.id, e.target.value || null)}
          aria-label={`Заведение для карты ${card.serial}`}
          className="min-h-[36px] rounded-xl border border-white/12 bg-[#0B0B10] px-2.5 text-xs text-white outline-none"
        >
          <option value="">— Свободна (резерв) —</option>
          {venues.map((v) => (
            <option key={v.id} value={v.id}>
              {v.name}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={() => copyGuestLink(card.slug)}
          title="Скопировать ссылку для NFC"
          aria-label={`Скопировать ссылку карты ${card.serial}`}
          className="flex h-9 items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-2.5 text-xs font-semibold text-sky-300 hover:bg-white/10"
        >
          <Copy className="h-3.5 w-3.5" />
          <span>NFC</span>
        </button>
        {accentHex && (
          <button
            type="button"
            onClick={() => onSimulateCard(card.slug)}
            title="Тест NFC"
            aria-label={`Тест NFC карты ${card.serial}`}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-white hover:bg-white/10"
          >
            <Nfc className="h-3.5 w-3.5" />
          </button>
        )}
        <button
          type="button"
          onClick={() => onOpenCard(card.slug)}
          className="flex h-9 items-center gap-1 rounded-xl bg-white/12 px-3 text-xs font-semibold text-white hover:bg-white/20"
        >
          <span>Открыть</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-dvh bg-[#08080C] px-4 pb-32 pt-safe text-moon-text sm:px-6 sm:pt-8">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <div className="flex items-center gap-3">
            <MoonLogo size={36} accent="#E5B869" />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-display text-lg font-extrabold tracking-tight text-white sm:text-xl">
                  MoonWeb lab
                </h1>
                <span className="rounded-full border border-amber-400/30 bg-amber-400/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-300">
                  Demo Studio
                </span>
              </div>
              <p className="text-xs text-moon-muted">
                1 профиль заведения → сколько угодно NFC-карт на столики
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onResetAll}
              className="flex min-h-[42px] items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-semibold text-moon-muted transition-colors hover:bg-white/[0.08] hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Сбросить демо</span>
            </button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={onCreateVenue}
              className="flex min-h-[42px] items-center gap-1.5 rounded-xl bg-amber-400 px-3.5 py-2 text-xs font-bold text-[#09090D] shadow-lg shadow-amber-400/20"
            >
              <Plus className="h-4 w-4" />
              <span>Новое заведение</span>
            </motion.button>
          </div>
        </header>

        {/* Architecture Mini-Explainer */}
        <section className="mt-5 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-md">
          <button
            type="button"
            onClick={() => setShowArch((v) => !v)}
            className="flex w-full items-center justify-between px-4 py-3 text-left"
          >
            <div className="flex items-center gap-2.5">
              <Layers className="h-4 w-4 text-sky-400" />
              <span className="font-display text-xs font-bold uppercase tracking-wider text-white sm:text-sm sm:normal-case sm:tracking-normal">
                Как работают 10 карт для одного кафе
              </span>
            </div>
            <ChevronDown
              className={`h-4 w-4 text-moon-muted transition-transform duration-200 ${
                showArch ? 'rotate-180' : ''
              }`}
            />
          </button>

          {showArch && (
            <div className="grid gap-2.5 border-t border-white/8 px-4 pb-4 pt-3 sm:grid-cols-3">
              <div className="rounded-xl border border-white/8 bg-[#0E0E15] p-3">
                <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
                  <Database className="h-4 w-4" />
                  <span>1. Единый профиль</span>
                </div>
                <p className="mt-1 text-[11.5px] leading-relaxed text-moon-muted">
                  Меню с фото и КБЖУ, Wi-Fi и цвета настраиваются один раз для всего заведения.
                </p>
              </div>
              <div className="rounded-xl border border-white/8 bg-[#0E0E15] p-3">
                <div className="flex items-center gap-2 text-xs font-bold text-sky-300">
                  <Nfc className="h-4 w-4" />
                  <span>2. Пакет из 10 карт</span>
                </div>
                <p className="mt-1 text-[11.5px] leading-relaxed text-moon-muted">
                  На 10 столиков выпускаются карты <code className="font-mono text-white">#0001..#0010</code>,
                  все привязаны к этому кафе.
                </p>
              </div>
              <div className="rounded-xl border border-white/8 bg-[#0E0E15] p-3">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-300">
                  <Smartphone className="h-4 w-4" />
                  <span>3. Обновление за 1 клик</span>
                </div>
                <p className="mt-1 text-[11.5px] leading-relaxed text-moon-muted">
                  Поменяли цену в меню один раз — она тут же обновилась на всех 10 столиках, а
                  статистика считается по каждому отдельно.
                </p>
              </div>
            </div>
          )}
        </section>

        {/* KPI Bento Stats */}
        <div className="mt-4 grid grid-cols-3 gap-2.5 sm:gap-3">
          <div className="rounded-2xl border border-white/8 bg-[#12121A] p-3.5 sm:p-4">
            <div className="text-[11px] font-medium text-moon-muted">Заведений</div>
            <div className="mt-1 font-display text-2xl font-extrabold text-white">
              {venues.length}
            </div>
          </div>
          <div className="rounded-2xl border border-white/8 bg-[#12121A] p-3.5 sm:p-4">
            <div className="text-[11px] font-medium text-moon-muted">NFC-карт</div>
            <div className="mt-1 font-display text-2xl font-extrabold text-emerald-400">
              {cards.length}
            </div>
          </div>
          <div className="rounded-2xl border border-white/8 bg-[#12121A] p-3.5 sm:p-4">
            <div className="text-[11px] font-medium text-moon-muted">Касаний NFC</div>
            <div className="mt-1 font-display text-2xl font-extrabold text-amber-300">
              {totalTaps}
            </div>
          </div>
        </div>

        {/* View Tabs: Venues vs All Physical Cards */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <LayoutGroup id="admin-tabs">
            <div className="inline-flex rounded-full border border-white/12 bg-[#12121A] p-1">
              {[
                { key: 'venues' as const, label: `Заведения (${venues.length})` },
                { key: 'cards' as const, label: `Реестр карт (${cards.length})` },
              ].map((t) => {
                const active = activeTab === t.key;
                return (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setActiveTab(t.key)}
                    className="relative rounded-full px-4 py-2 text-xs font-bold transition-colors"
                    style={{ color: active ? '#09090D' : '#A1A1B0' }}
                  >
                    {active && (
                      <motion.span
                        layoutId="adminTabPill"
                        transition={{ type: 'tween', duration: 0.18, ease: 'easeOut' }}
                        className="absolute inset-0 rounded-full bg-amber-400"
                      />
                    )}
                    <span className="relative z-10">{t.label}</span>
                  </button>
                );
              })}
            </div>
          </LayoutGroup>

          {activeTab === 'cards' && (
            <div className="flex gap-1.5">
              {[
                { key: 'all' as const, label: 'Все' },
                { key: 'assigned' as const, label: 'В работе' },
                { key: 'free' as const, label: 'Свободные' },
              ].map((f) => (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => setCardFilter(f.key)}
                  className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold ${
                    cardFilter === f.key
                      ? 'border-amber-400/50 bg-amber-400/15 text-amber-300'
                      : 'border-white/10 bg-white/[0.03] text-moon-muted'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Tab 1: Venues (Projects) */}
        {activeTab === 'venues' && (
          <motion.div
            key="tab-venues"
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="mt-4 grid gap-3 sm:grid-cols-2"
          >
            {venues.map((venue) => {
              const venueCards = cards.filter((c) => c.venueId === venue.id);
              const venueTaps = venueCards.reduce((sum, c) => sum + c.taps, 0);
              const firstSlug = venueCards[0]?.slug || cards[0]?.slug || '0001';

              return (
                <motion.article
                  key={venue.id}
                  variants={staggerItem}
                  layout
                  transition={transitions.spring}
                  className="flex flex-col justify-between rounded-[22px] border border-white/10 bg-[#12121A] p-4 shadow-glass"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <div
                          className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl font-display text-base font-extrabold"
                          style={{
                            backgroundColor: hexToRgba(venue.accentColor, 0.16),
                            color: venue.accentColor,
                            border: `1px solid ${hexToRgba(venue.accentColor, 0.35)}`,
                          }}
                        >
                          {venue.logoUrl ? (
                            <img src={venue.logoUrl} alt="" className="h-full w-full object-cover" />
                          ) : (
                            venue.initials
                          )}
                        </div>
                        <div className="min-w-0">
                          <h2 className="truncate font-display text-[15px] font-bold text-white">
                            {venue.name}
                          </h2>
                          <div className="mt-0.5 flex items-center gap-2 text-[11px] text-moon-muted">
                            <span
                              className="rounded-md px-1.5 py-0.5 font-mono font-semibold"
                              style={{
                                backgroundColor: hexToRgba(venue.accentColor, 0.14),
                                color: venue.accentColor,
                              }}
                            >
                              {venueCards.length} карт(ы)
                            </span>
                            <span className="truncate">{venue.address}</span>
                          </div>
                        </div>
                      </div>

                      <div className="shrink-0 rounded-lg border border-white/8 bg-white/[0.03] px-2 py-1 text-right">
                        <div className="font-mono text-xs font-bold text-white">{venueTaps}</div>
                        <div className="text-[9px] uppercase tracking-wider text-moon-subtle">
                          касаний
                        </div>
                      </div>
                    </div>

                    {/* Bound Cards Chips */}
                    <div className="mt-3 rounded-xl border border-white/8 bg-[#0B0B10] p-2.5">
                      <div className="mb-1.5 flex items-center justify-between text-[10.5px] text-moon-muted">
                        <span>Привязанные карты:</span>
                        <div className="flex gap-1">
                          <button
                            type="button"
                            onClick={() => onIssueBatchCards(venue.id, 1)}
                            className="rounded bg-white/10 px-1.5 py-0.5 font-semibold text-white hover:bg-white/20"
                          >
                            +1
                          </button>
                          <button
                            type="button"
                            onClick={() => onIssueBatchCards(venue.id, 10)}
                            className="rounded bg-amber-400/20 px-1.5 py-0.5 font-semibold text-amber-300 hover:bg-amber-400/30"
                          >
                            +10 карт
                          </button>
                        </div>
                      </div>

                      <div className="no-scrollbar flex flex-wrap gap-1.5">
                        {venueCards.slice(0, 6).map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => onOpenCard(c.slug)}
                            className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2 py-1 font-mono text-[10.5px] text-white hover:border-white/25"
                          >
                            <span style={{ color: venue.accentColor }}>#{c.serial}</span>
                            <span className="max-w-[100px] truncate font-sans text-moon-muted">
                              {c.label}
                            </span>
                          </button>
                        ))}
                        {venueCards.length > 6 && (
                          <span className="inline-flex items-center rounded-lg px-2 py-1 font-mono text-[10.5px] text-moon-muted">
                            +{venueCards.length - 6} ещё
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="mt-3.5 space-y-2">
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenCard(firstSlug)}
                        className="flex min-h-[40px] items-center justify-center gap-1 rounded-xl bg-white/10 px-2.5 text-xs font-semibold text-white hover:bg-white/15"
                      >
                        <span>Открыть</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onEditVenue(venue.id)}
                        className="flex min-h-[40px] items-center justify-center gap-1 rounded-xl px-2.5 text-xs font-bold text-[#09090D]"
                        style={{ backgroundColor: venue.accentColor }}
                      >
                        <SlidersHorizontal className="h-3.5 w-3.5" />
                        <span>Настроить</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => copyGuestLink(firstSlug)}
                        className="flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] px-2.5 text-xs font-semibold text-sky-300 hover:bg-white/[0.07]"
                      >
                        <Copy className="h-3.5 w-3.5" />
                        <span>NFC-ссылка #{firstSlug}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onSimulateCard(firstSlug)}
                        className="flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] px-2.5 text-xs font-medium text-moon-text hover:bg-white/[0.07]"
                      >
                        <Nfc className="h-3.5 w-3.5 text-amber-300" />
                        <span>Тест NFC</span>
                      </button>
                    </div>

                    {/* Owner Portal Access Row */}
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => copyOwnerLink(venue)}
                        className="flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-emerald-400/25 bg-emerald-400/10 px-3 text-xs font-semibold text-emerald-300 hover:bg-emerald-400/15"
                      >
                        <KeyRound className="h-3.5 w-3.5" />
                        <span>Кабинет владельца</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenOwnerPortal(venue.ownerToken)}
                        title="Войти в кабинет глазами владельца"
                        aria-label={`Открыть кабинет владельца ${venue.name}`}
                        className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-xl border border-emerald-400/25 bg-emerald-400/10 text-emerald-300 hover:bg-emerald-400/20"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </motion.div>
        )}

        {/* Tab 2: Physical Cards Registry Grouped by Venue */}
        {activeTab === 'cards' && (
          <div className="mt-4 space-y-2.5">
            {cardFilter !== 'free' &&
              venues.map((venue) => {
                const venueCards = cards.filter((c) => c.venueId === venue.id);
                const venueTaps = venueCards.reduce((sum, c) => sum + c.taps, 0);
                const isOpen = openGroupIds.includes(venue.id);

                return (
                  <div
                    key={`reg-group-${venue.id}`}
                    className="overflow-hidden rounded-2xl border border-white/10 bg-[#12121A]"
                  >
                    {/* Clickable Venue Row */}
                    <button
                      type="button"
                      onClick={() => toggleRegistryGroup(venue.id)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-3 p-3.5 text-left transition-colors hover:bg-white/[0.03]"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div
                          className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl font-display text-sm font-extrabold"
                          style={{
                            backgroundColor: hexToRgba(venue.accentColor, 0.16),
                            color: venue.accentColor,
                            border: `1px solid ${hexToRgba(venue.accentColor, 0.35)}`,
                          }}
                        >
                          {venue.logoUrl ? (
                            <img src={venue.logoUrl} alt="" className="h-full w-full object-cover" />
                          ) : (
                            venue.initials
                          )}
                        </div>

                        <div className="min-w-0">
                          <div className="truncate font-display text-sm font-bold text-white">
                            {venue.name}
                          </div>
                          <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-moon-muted">
                            <span
                              className="rounded-md px-1.5 py-0.5 font-mono font-semibold"
                              style={{
                                backgroundColor: hexToRgba(venue.accentColor, 0.14),
                                color: venue.accentColor,
                              }}
                            >
                              {venueCards.length} карт(ы)
                            </span>
                            <span>• {venueTaps} касаний</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <span className="hidden text-xs text-moon-muted sm:inline">
                          {isOpen ? 'Скрыть' : 'Показать карты'}
                        </span>
                        <ChevronDown
                          className={`h-4 w-4 text-moon-muted transition-transform duration-200 ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </div>
                    </button>

                    {/* Expanded Cards Inside Venue */}
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.18, ease: 'easeOut' }}
                          className="overflow-hidden border-t border-white/8 bg-[#0B0B10]/65"
                        >
                          <div className="space-y-2 p-3">
                            <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
                              <span className="text-[11px] text-moon-muted">
                                Все физические карты заведения ({venueCards.length}):
                              </span>
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => onIssueBatchCards(venue.id, 1)}
                                  className="rounded-lg border border-white/10 bg-white/[0.05] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-white/15"
                                >
                                  +1 карта
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onIssueBatchCards(venue.id, 10)}
                                  className="rounded-lg bg-amber-400/20 px-2.5 py-1 text-[11px] font-semibold text-amber-300 hover:bg-amber-400/30"
                                >
                                  +10 карт
                                </button>
                              </div>
                            </div>

                            {venueCards.map((card) =>
                              renderRegistryCardRow(card, venue.accentColor)
                            )}

                            {venueCards.length === 0 && (
                              <div className="rounded-xl border border-white/8 bg-[#12121A] p-4 text-center text-xs text-moon-muted">
                                У этого заведения пока нет карт — нажмите «+1 карта» или «+10 карт»
                                выше.
                              </div>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}

            {/* Spare / Unassigned Reserve Cards Group */}
            {cardFilter !== 'assigned' && (
              <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#12121A]">
                <button
                  type="button"
                  onClick={() => toggleRegistryGroup('__free__')}
                  aria-expanded={openGroupIds.includes('__free__') || cardFilter === 'free'}
                  className="flex w-full items-center justify-between gap-3 p-3.5 text-left transition-colors hover:bg-white/[0.03]"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/[0.04] text-moon-muted">
                      <Nfc className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-display text-sm font-bold text-white">
                        Свободные карты (резерв)
                      </div>
                      <div className="mt-0.5 text-[11px] text-moon-muted">
                        <span className="rounded-md bg-white/10 px-1.5 py-0.5 font-mono font-semibold text-white">
                          {freeCards.length} карт(ы)
                        </span>{' '}
                        • готовы к привязке к любому заведению
                      </div>
                    </div>
                  </div>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-moon-muted transition-transform duration-200 ${
                      openGroupIds.includes('__free__') || cardFilter === 'free'
                        ? 'rotate-180'
                        : ''
                    }`}
                  />
                </button>

                <AnimatePresence initial={false}>
                  {(openGroupIds.includes('__free__') || cardFilter === 'free') && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.18, ease: 'easeOut' }}
                      className="overflow-hidden border-t border-white/8 bg-[#0B0B10]/65"
                    >
                      <div className="space-y-2 p-3">
                        {freeCards.map((card) => renderRegistryCardRow(card, null))}

                        {freeCards.length === 0 && (
                          <div className="rounded-xl border border-white/8 bg-[#12121A] p-4 text-center text-xs text-moon-muted">
                            Свободных карт в резерве нет — все карты распределены по заведениям.
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
