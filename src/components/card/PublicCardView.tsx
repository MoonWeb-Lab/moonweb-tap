import { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUpRight,
  ChevronRight,
  ClipboardList,
  Clock,
  Gift,
  MapPin,
  Nfc,
  Phone,
  QrCode,
  Scissors,
  ShoppingBag,
  Sparkles,
  type LucideIcon,
} from 'lucide-react';
import { DEMO_COVERS } from '../../data/presets';
import { copyTextToClipboard } from '../../lib/clipboard';
import { getContrastText, getSurfacePalette, hexToRgba } from '../../lib/color';
import { staggerContainer, staggerItem, transitions } from '../../lib/transitions';
import { ActionBlock, ActiveSheet, NicheKey, PhysicalCard, VenueProfile } from '../../types/card';
import { BLOCK_META } from '../ui/BlockIcon';
import { MoonLogo } from '../ui/MoonLogo';
import { CardSheets } from './CardSheets';

interface PublicCardViewProps {
  venue: VenueProfile;
  card: PhysicalCard;
  onNotify: (msg: string) => void;
  onOpenStudio?: () => void;
  guestLock?: boolean;
  embeddedPreview?: boolean;
}

type LayoutRow =
  | { kind: 'single'; block: ActionBlock }
  | { kind: 'pair'; blocks: [ActionBlock, ActionBlock] };

function groupBlocksForBento(blocks: ActionBlock[]): LayoutRow[] {
  const rows: LayoutRow[] = [];
  let i = 0;
  while (i < blocks.length) {
    const current = blocks[i];
    const next = blocks[i + 1];
    if (
      current.layout === 'tile' &&
      !current.highlight &&
      next &&
      next.layout === 'tile' &&
      !next.highlight
    ) {
      rows.push({ kind: 'pair', blocks: [current, next] });
      i += 2;
    } else {
      rows.push({ kind: 'single', block: current });
      i += 1;
    }
  }
  return rows;
}

export function PublicCardView({
  venue,
  card,
  onNotify,
  onOpenStudio,
  guestLock = false,
  embeddedPreview = false,
}: PublicCardViewProps) {
  const shouldReduceMotion = useReducedMotion();
  const [activeSheet, setActiveSheet] = useState<ActiveSheet>(null);
  const surface = getSurfacePalette(venue.surface);
  const accentContrast = getContrastText(venue.accentColor);
  const visibleBlocks = useMemo(() => venue.blocks.filter((b) => b.enabled), [venue.blocks]);
  const bentoRows = useMemo(() => groupBlocksForBento(visibleBlocks), [visibleBlocks]);
  const coverImage = venue.coverUrl || DEMO_COVERS[venue.niche];

  const handleBlockClick = (block: ActionBlock) => {
    if (block.kind === 'menu') {
      if (block.menuMode === 'external' && block.url) {
        window.open(block.url, '_blank', 'noopener,noreferrer');
        onNotify(`Открываем меню: ${block.title}`);
        return;
      }
      setActiveSheet({ type: 'menu' });
      return;
    }
    if (block.kind === 'wifi') {
      setActiveSheet({ type: 'wifi' });
      return;
    }
    if (block.kind === 'tips') {
      setActiveSheet({ type: 'tips' });
      return;
    }
    if (block.kind === 'review') {
      setActiveSheet({ type: 'review' });
      return;
    }
    if (block.url) {
      window.open(block.url, '_blank', 'noopener,noreferrer');
      onNotify(`Переход: ${block.title}`);
      return;
    }
    onNotify(`${block.title} — добавьте ссылку в конструкторе`);
  };

  const handlePhoneClick = async () => {
    await copyTextToClipboard(venue.phone);
    onNotify(`Телефон ${venue.phone} скопирован`);
  };

  const renderIconBadge = (block: ActionBlock, isHighlighted: boolean, compact = false) => {
    const meta = BLOCK_META[block.kind];
    const menuIconMap: Record<NicheKey, LucideIcon> = {
      cafe: meta.icon,
      bistro: meta.icon,
      barber: Scissors,
      beauty: Sparkles,
      clinic: ClipboardList,
      service: ClipboardList,
      shop: ShoppingBag,
    };
    const Icon = block.kind === 'menu' ? menuIconMap[venue.niche] : meta.icon;
    const sizeClass = compact ? 'h-10 w-10 rounded-xl' : 'h-11 w-11 rounded-2xl';
    const iconSize = compact ? 'h-4.5 w-4.5' : 'h-5 w-5';

    if (isHighlighted) {
      return (
        <div
          className={`flex ${sizeClass} shrink-0 items-center justify-center transition-transform duration-200 group-hover:scale-105`}
          style={{
            backgroundColor:
              accentContrast === '#09090D'
                ? 'rgba(9,9,13,0.14)'
                : 'rgba(255,255,255,0.2)',
            color: accentContrast,
          }}
        >
          <Icon className={iconSize} />
        </div>
      );
    }

    // Use signature brand gradient for recognizable channels/actions
    const useAccentTint = block.kind === 'menu';
    return (
      <div
        className={`flex ${sizeClass} shrink-0 items-center justify-center shadow-sm transition-transform duration-200 group-hover:scale-105`}
        style={
          useAccentTint
            ? {
                backgroundColor: hexToRgba(venue.accentColor, 0.16),
                border: `1px solid ${hexToRgba(venue.accentColor, 0.28)}`,
                color: venue.accentColor,
              }
            : {
                background: meta.brandGradient,
                color: meta.brandIconColor,
              }
        }
      >
        <Icon className={iconSize} />
      </div>
    );
  };

  const promoNode =
    venue.promoEnabled && venue.promoText?.trim() ? (
      <motion.button
        key="promo-callout"
        type="button"
        variants={staggerItem}
        whileTap={{ scale: 0.98 }}
        onClick={() => setActiveSheet({ type: 'review' })}
        className="group relative flex w-full items-center justify-between gap-3 overflow-hidden rounded-2xl border px-3.5 py-2.5 text-left transition-colors"
        style={{
          borderColor: hexToRgba(venue.accentColor, 0.3),
          background: `linear-gradient(90deg, ${hexToRgba(
            venue.accentColor,
            0.14
          )} 0%, rgba(255,255,255,0.03) 65%, ${hexToRgba(venue.accentColor, 0.1)} 100%)`,
        }}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg"
            style={{
              backgroundColor: hexToRgba(venue.accentColor, 0.2),
              color: venue.accentColor,
            }}
          >
            <Gift className="h-3.5 w-3.5" />
          </span>
          <span className="text-xs font-semibold leading-snug text-white/95">
            {venue.promoText}
          </span>
        </div>
        <Sparkles
          className="h-3.5 w-3.5 shrink-0 opacity-75 transition-opacity group-hover:opacity-100"
          style={{ color: venue.accentColor }}
        />
      </motion.button>
    ) : null;

  const firstHighlightIdx = bentoRows.findIndex(
    (r) => r.kind === 'single' && r.block.highlight
  );

  return (
    <div
      className="relative flex w-full flex-col items-center overflow-hidden transition-colors duration-500"
      style={{
        backgroundColor: surface.bg,
        minHeight: embeddedPreview ? '100%' : '100dvh',
      }}
    >
      {/* Subtle Ambient Aura on Desktop */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <motion.div
          animate={
            shouldReduceMotion
              ? undefined
              : {
                  scale: [1, 1.07, 1],
                  opacity: [0.22, 0.36, 0.22],
                }
          }
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -top-24 left-1/2 h-[360px] w-[420px] -translate-x-1/2 rounded-full blur-[95px]"
          style={{
            background: `radial-gradient(circle, ${hexToRgba(venue.accentColor, 0.5)} 0%, transparent 72%)`,
          }}
        />
      </div>

      {/* Main Mobile Column */}
      <div
        className={`relative z-10 flex w-full max-w-[430px] flex-1 flex-col ${
          embeddedPreview
            ? 'pb-8'
            : guestLock
            ? 'pb-10'
            : 'pb-32'
        }`}
      >
        {/* Atmospheric Cover Hero Banner */}
        <div className="relative h-[132px] w-full overflow-hidden sm:mt-3 sm:rounded-t-[28px]">
          <img
            src={coverImage}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div
            className="absolute inset-0"
            style={{
              background: `linear-gradient(180deg, rgba(8,8,12,0.22) 0%, rgba(8,8,12,0.52) 55%, ${surface.bg} 100%)`,
            }}
          />

          {/* Top Floating Status & NFC Pill */}
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={transitions.smooth}
            className="relative z-10 flex items-center justify-between gap-2 px-4 pt-safe sm:pt-4"
          >
            <div className="inline-flex min-w-0 items-center gap-2 rounded-full border border-white/15 bg-black/45 px-3 py-1.5 backdrop-blur-md">
              <span className="relative flex h-2 w-2 shrink-0">
                {!shouldReduceMotion && (
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                )}
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              <span className="truncate text-[11px] font-medium text-white/95">
                {venue.statusLabel}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setActiveSheet({ type: 'share' })}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/15 bg-black/45 px-2.5 py-1.5 font-mono text-[11px] text-white/90 backdrop-blur-md transition-colors hover:border-white/30"
              aria-label="Показать QR-код карты"
            >
              <Nfc className="h-3.5 w-3.5" style={{ color: venue.accentColor }} />
              <span>#{card.serial}</span>
            </button>
          </motion.div>
        </div>

        {/* Hero Identity (overlapping cover bottom) */}
        <div className="px-4">
          <motion.header
            key={venue.id + venue.name + (venue.logoUrl || '')}
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={transitions.spring}
            className="relative z-10 -mt-11 flex flex-col items-center text-center"
          >
            <div className="relative mb-3">
              {!shouldReduceMotion && (
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
                  className="absolute -inset-1.5 rounded-full opacity-80"
                  style={{
                    background: `conic-gradient(from 0deg, ${venue.accentColor}, transparent 45%, ${hexToRgba(
                      venue.accentColor,
                      0.4
                    )}, transparent 85%, ${venue.accentColor})`,
                    maskImage:
                      'radial-gradient(farthest-side, transparent calc(100% - 2px), #000 calc(100% - 1.5px))',
                    WebkitMaskImage:
                      'radial-gradient(farthest-side, transparent calc(100% - 2px), #000 calc(100% - 1.5px))',
                  }}
                  aria-hidden="true"
                />
              )}
              <div
                className="relative flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border-2 font-display text-3xl font-extrabold tracking-tight shadow-dock"
                style={{
                  borderColor: surface.bg,
                  background: `radial-gradient(circle at 30% 25%, ${hexToRgba(
                    venue.accentColor,
                    0.32
                  )}, rgba(16,16,24,0.98) 72%)`,
                  color: venue.accentColor,
                }}
              >
                {venue.logoUrl ? (
                  <img
                    src={venue.logoUrl}
                    alt={venue.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  venue.initials
                )}
              </div>
            </div>

            <h1 className="font-display text-[25px] font-extrabold leading-tight tracking-tight text-white">
              {venue.name}
            </h1>
            <p className="mt-1.5 max-w-[330px] text-[13px] leading-relaxed text-moon-muted">
              {venue.tagline}
            </p>

            {/* Zone / Table Pill + Quick Action Icons */}
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
              {card.label && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-[10.5px] font-semibold uppercase tracking-wider text-white/85">
                  <Nfc className="h-3 w-3" style={{ color: venue.accentColor }} />
                  <span>{card.label}</span>
                </span>
              )}
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={() => setActiveSheet({ type: 'share' })}
                className="inline-flex h-7 items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-2.5 text-[11px] font-medium text-moon-muted hover:text-white"
                aria-label="Поделиться визиткой через QR"
              >
                <QrCode className="h-3 w-3" />
                <span>QR</span>
              </motion.button>
            </div>
          </motion.header>

          {/* Bento Action Grid */}
          <motion.main
            key={`blocks-${venue.id}-${visibleBlocks.length}`}
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="mt-5 space-y-2.5"
          >
            {firstHighlightIdx === -1 && promoNode}

            {bentoRows.map((row, rowIdx) => {
              if (row.kind === 'pair') {
                return (
                  <div key={`pair-${row.blocks[0].id}`} className="grid grid-cols-2 gap-2.5">
                    {row.blocks.map((block) => (
                      <motion.button
                        key={block.id}
                        type="button"
                        variants={staggerItem}
                        whileHover={shouldReduceMotion ? undefined : { y: -2 }}
                        whileTap={{ scale: 0.96 }}
                        onClick={() => handleBlockClick(block)}
                        className="group relative flex min-h-[104px] flex-col justify-between overflow-hidden rounded-[22px] border p-3.5 text-left transition-colors"
                        style={{
                          backgroundColor: surface.card,
                          borderColor: 'rgba(255, 255, 255, 0.09)',
                          color: '#F5F5F7',
                        }}
                      >
                        <div className="flex items-start justify-between gap-2">
                          {renderIconBadge(block, false, true)}
                          <ArrowUpRight className="h-4 w-4 text-moon-subtle transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
                        </div>

                        <div className="mt-3 min-w-0">
                          <div className="truncate font-display text-[14.5px] font-bold text-white">
                            {block.title}
                          </div>
                          {block.subtitle && (
                            <div className="mt-0.5 truncate text-[11.5px] text-moon-muted">
                              {block.subtitle}
                            </div>
                          )}
                        </div>
                      </motion.button>
                    ))}
                  </div>
                );
              }

              const block = row.block;
              const isHighlighted = Boolean(block.highlight);

              return (
                <div key={block.id} className="space-y-2.5">
                  <motion.button
                    type="button"
                    variants={staggerItem}
                    whileHover={shouldReduceMotion ? undefined : { y: -2 }}
                    whileTap={{ scale: 0.975 }}
                    onClick={() => handleBlockClick(block)}
                    className="group relative flex min-h-[60px] w-full items-center justify-between gap-3 overflow-hidden rounded-[20px] border px-3.5 py-2.5 text-left transition-colors"
                    style={
                      isHighlighted
                        ? {
                            background: `linear-gradient(135deg, ${venue.accentColor} 0%, ${hexToRgba(
                              venue.accentColor,
                              0.82
                            )} 100%)`,
                            borderColor: hexToRgba('#FFFFFF', 0.28),
                            color: accentContrast,
                            boxShadow: `0 12px 30px -8px ${hexToRgba(venue.accentColor, 0.45)}`,
                          }
                        : {
                            backgroundColor: surface.card,
                            borderColor: 'rgba(255, 255, 255, 0.09)',
                            color: '#F5F5F7',
                          }
                    }
                  >
                    {isHighlighted && !shouldReduceMotion && (
                      <span
                        className="animate-shimmer-sweep pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/35 to-transparent"
                        aria-hidden="true"
                      />
                    )}

                    <div className="relative z-10 flex min-w-0 items-center gap-3.5">
                      {renderIconBadge(block, isHighlighted, false)}

                      <div className="min-w-0">
                        <span className="block truncate font-display text-[15px] font-bold">
                          {block.title}
                        </span>
                        {block.subtitle && (
                          <p
                            className="mt-0.5 truncate text-xs"
                            style={{
                              color: isHighlighted
                                ? accentContrast === '#09090D'
                                  ? 'rgba(9,9,13,0.75)'
                                  : 'rgba(255,255,255,0.82)'
                                : '#9E9EAD',
                            }}
                          >
                            {block.subtitle}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="relative z-10 flex shrink-0 items-center gap-2">
                      {block.badge && (
                        <span
                          className="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                          style={
                            isHighlighted
                              ? {
                                  backgroundColor:
                                    accentContrast === '#09090D'
                                      ? 'rgba(9,9,13,0.14)'
                                      : 'rgba(255,255,255,0.2)',
                                  color: accentContrast,
                                }
                              : {
                                  backgroundColor: hexToRgba(venue.accentColor, 0.14),
                                  color: venue.accentColor,
                                }
                          }
                        >
                          {block.badge}
                        </span>
                      )}
                      <ChevronRight
                        className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                        style={{ opacity: isHighlighted ? 0.85 : 0.45 }}
                      />
                    </div>
                  </motion.button>

                  {/* Place Promo Callout right under the primary highlighted CTA */}
                  {rowIdx === firstHighlightIdx && promoNode}
                </div>
              );
            })}
          </motion.main>

          {/* Info Bento: Hours + Phone + Address */}
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...transitions.smooth, delay: 0.22 }}
            className="mt-4 space-y-2"
          >
            <div className="grid grid-cols-2 gap-2">
              <div
                className="rounded-[18px] border border-white/8 p-3"
                style={{ backgroundColor: surface.card }}
              >
                <div className="flex items-center gap-1.5 text-[10.5px] font-medium text-moon-muted">
                  <Clock className="h-3.5 w-3.5" style={{ color: venue.accentColor }} />
                  <span>Режим работы</span>
                </div>
                <div className="mt-1 truncate text-xs font-semibold text-white">
                  {venue.hours}
                </div>
              </div>

              <a
                href={`tel:${venue.phone.replace(/[^\d+]/g, '')}`}
                onClick={handlePhoneClick}
                className="group rounded-[18px] border border-white/8 p-3 transition-colors hover:border-white/20"
                style={{ backgroundColor: surface.card }}
              >
                <div className="flex items-center justify-between text-[10.5px] font-medium text-moon-muted">
                  <span className="flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5 text-emerald-400" />
                    <span>Телефон</span>
                  </span>
                  <ChevronRight className="h-3 w-3 opacity-45 transition-transform group-hover:translate-x-0.5" />
                </div>
                <div className="mt-1 truncate font-mono text-xs font-semibold text-white">
                  {venue.phone}
                </div>
              </a>
            </div>

            <a
              href={venue.reviews.yandexUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between gap-3 rounded-[18px] border border-white/8 px-3.5 py-3 transition-colors hover:border-white/20"
              style={{ backgroundColor: surface.card }}
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <MapPin className="h-4 w-4 shrink-0" style={{ color: venue.accentColor }} />
                <span className="truncate text-xs font-semibold text-white">
                  {venue.address}
                </span>
              </div>
              <ChevronRight className="h-4 w-4 shrink-0 text-moon-subtle transition-transform group-hover:translate-x-0.5" />
            </a>
          </motion.section>

          {/* Footer Signature */}
          <footer className="mt-6 flex flex-col items-center gap-2 text-center">
            {!guestLock && onOpenStudio ? (
              <button
                type="button"
                onClick={onOpenStudio}
                className="group inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1.5 text-[11px] text-moon-muted transition-all hover:border-white/20 hover:text-white"
              >
                <MoonLogo size={18} accent={venue.accentColor} animateWaves={false} />
                <span>
                  Платформа <strong className="font-semibold text-white">MoonWeb lab</strong>
                </span>
                <Sparkles className="h-3 w-3 opacity-60 transition-opacity group-hover:opacity-100" />
              </button>
            ) : (
              <div className="inline-flex items-center gap-2 text-[11px] text-moon-subtle">
                <MoonLogo size={16} accent={venue.accentColor} animateWaves={false} />
                <span>Powered by MoonWeb lab</span>
              </div>
            )}
          </footer>
        </div>
      </div>

      {/* Bottom Sheets */}
      <CardSheets
        sheet={activeSheet}
        venue={venue}
        card={card}
        onClose={() => setActiveSheet(null)}
        onNotify={onNotify}
      />
    </div>
  );
}
