import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ChevronRight,
  Clock,
  MapPin,
  Nfc,
  Phone,
  QrCode,
  Sparkles,
} from 'lucide-react';
import { getContrastText, getSurfacePalette, hexToRgba } from '../../lib/color';
import { staggerContainer, staggerItem, transitions } from '../../lib/transitions';
import { ActionBlock, ActiveSheet, PhysicalCard, VenueProfile } from '../../types/card';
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
  const visibleBlocks = venue.blocks.filter((b) => b.enabled);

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

  return (
    <div
      className="relative flex w-full flex-col items-center overflow-hidden transition-colors duration-500"
      style={{
        backgroundColor: surface.bg,
        minHeight: embeddedPreview ? '100%' : '100dvh',
      }}
    >
      {/* Dynamic Ambient Mesh Glow */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <motion.div
          animate={
            shouldReduceMotion
              ? undefined
              : {
                  scale: [1, 1.08, 1],
                  opacity: [0.28, 0.42, 0.28],
                }
          }
          transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -top-28 left-1/2 h-[340px] w-[380px] -translate-x-1/2 rounded-full blur-[90px]"
          style={{
            background: `radial-gradient(circle, ${hexToRgba(venue.accentColor, 0.55)} 0%, transparent 72%)`,
          }}
        />
        <div
          className="absolute bottom-0 left-1/2 h-[220px] w-[320px] -translate-x-1/2 rounded-full opacity-20 blur-[100px]"
          style={{
            background: `radial-gradient(circle, ${hexToRgba(venue.accentColor, 0.35)} 0%, transparent 75%)`,
          }}
        />
      </div>

      {/* Main Mobile Column */}
      <div
        className={`relative z-10 flex w-full max-w-[430px] flex-1 flex-col px-4 ${
          embeddedPreview
            ? 'pb-8 pt-4'
            : guestLock
            ? 'pb-10 pt-safe sm:pt-8'
            : 'pb-32 pt-safe sm:pt-8'
        }`}
      >
        {/* Top NFC Live Badge */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={transitions.smooth}
          className="mb-5 flex items-center justify-between gap-2 pt-1"
        >
          <div className="inline-flex min-w-0 items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 backdrop-blur-md">
            <span className="relative flex h-2 w-2 shrink-0">
              {!shouldReduceMotion && (
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              )}
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
            <span className="truncate text-[11px] font-medium text-moon-text/90">
              {venue.statusLabel}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setActiveSheet({ type: 'share' })}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1.5 font-mono text-[11px] text-moon-muted backdrop-blur-md transition-colors hover:border-white/20 hover:text-white"
            aria-label="Показать QR-код карты"
          >
            <Nfc className="h-3.5 w-3.5" style={{ color: venue.accentColor }} />
            <span>#{card.serial}</span>
          </button>
        </motion.div>

        {/* Hero Identity */}
        <motion.header
          key={venue.id + venue.name + (venue.logoUrl || '')}
          initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={transitions.spring}
          className="flex flex-col items-center text-center"
        >
          <div className="relative mb-4">
            {!shouldReduceMotion && (
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
                className="absolute -inset-1.5 rounded-full opacity-75"
                style={{
                  background: `conic-gradient(from 0deg, ${venue.accentColor}, transparent 45%, ${hexToRgba(
                    venue.accentColor,
                    0.4
                  )}, transparent 85%, ${venue.accentColor})`,
                  maskImage: 'radial-gradient(farthest-side, transparent calc(100% - 2px), #000 calc(100% - 1.5px))',
                  WebkitMaskImage:
                    'radial-gradient(farthest-side, transparent calc(100% - 2px), #000 calc(100% - 1.5px))',
                }}
                aria-hidden="true"
              />
            )}
            <div
              className="relative flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border border-white/15 font-display text-3xl font-extrabold tracking-tight shadow-glass"
              style={{
                background: `radial-gradient(circle at 30% 25%, ${hexToRgba(
                  venue.accentColor,
                  0.26
                )}, rgba(16,16,24,0.96) 72%)`,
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

          <h1 className="font-display text-[26px] font-extrabold leading-tight tracking-tight text-white">
            {venue.name}
          </h1>
          <p className="mt-1.5 max-w-[330px] text-[13.5px] leading-relaxed text-moon-muted">
            {venue.tagline}
          </p>

          {/* Quick Utility Actions */}
          <div className="mt-4 flex items-center gap-3">
            <motion.a
              whileTap={{ scale: 0.92 }}
              href={`tel:${venue.phone.replace(/[^\d+]/g, '')}`}
              onClick={() => onNotify(`Вызов ${venue.phone}`)}
              className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.05] text-white/90 transition-colors hover:bg-white/10"
              aria-label="Позвонить"
            >
              <Phone className="h-4 w-4" />
            </motion.a>
            <motion.a
              whileTap={{ scale: 0.92 }}
              href={venue.reviews.yandexUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.05] text-white/90 transition-colors hover:bg-white/10"
              aria-label="Открыть на карте"
            >
              <MapPin className="h-4 w-4" />
            </motion.a>
            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={() => setActiveSheet({ type: 'share' })}
              className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.05] text-white/90 transition-colors hover:bg-white/10"
              aria-label="Поделиться визиткой через QR"
            >
              <QrCode className="h-4 w-4" />
            </motion.button>
          </div>
        </motion.header>

        {/* Action Stack */}
        <motion.main
          key={`blocks-${venue.id}-${visibleBlocks.length}`}
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="mt-6 space-y-2.5"
        >
          {visibleBlocks.map((block) => {
            const meta = BLOCK_META[block.kind];
            const Icon = meta.icon;
            const isHighlighted = Boolean(block.highlight);

            return (
              <motion.button
                key={block.id}
                type="button"
                variants={staggerItem}
                whileHover={shouldReduceMotion ? undefined : { y: -2 }}
                whileTap={{ scale: 0.975 }}
                onClick={() => handleBlockClick(block)}
                className="group relative flex min-h-[62px] w-full items-center justify-between gap-3 overflow-hidden rounded-[20px] border px-3.5 py-3 text-left transition-colors"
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
                  <div
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl transition-transform duration-200 group-hover:scale-105"
                    style={
                      isHighlighted
                        ? {
                            backgroundColor:
                              accentContrast === '#09090D'
                                ? 'rgba(9,9,13,0.12)'
                                : 'rgba(255,255,255,0.18)',
                            color: accentContrast,
                          }
                        : {
                            backgroundColor: hexToRgba(venue.accentColor, 0.13),
                            color: venue.accentColor,
                          }
                    }
                  >
                    <Icon className="h-5 w-5" />
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="truncate font-display text-[15px] font-bold">
                        {block.title}
                      </span>
                    </div>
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
                    style={{
                      opacity: isHighlighted ? 0.85 : 0.45,
                    }}
                  />
                </div>
              </motion.button>
            );
          })}
        </motion.main>

        {/* Address & Hours Box */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...transitions.smooth, delay: 0.25 }}
          className="mt-5 rounded-[20px] border border-white/8 bg-white/[0.03] p-4 backdrop-blur-md"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0" style={{ color: venue.accentColor }} />
              <div className="text-xs leading-relaxed">
                <div className="font-semibold text-white">{venue.address}</div>
                <div className="mt-1 flex items-center gap-1.5 text-moon-muted">
                  <Clock className="h-3.5 w-3.5" />
                  <span>{venue.hours}</span>
                </div>
              </div>
            </div>
            {card.label && (
              <span className="shrink-0 rounded-lg border border-white/8 bg-white/[0.04] px-2 py-1 text-[10.5px] font-medium text-moon-muted">
                {card.label}
              </span>
            )}
          </div>
        </motion.section>

        {/* MoonWeb Lab Footer Signature */}
        <footer className="mt-6 flex flex-col items-center gap-2 text-center">
          {!guestLock && onOpenStudio ? (
            <button
              type="button"
              onClick={onOpenStudio}
              className="group inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1.5 text-[11px] text-moon-muted transition-all hover:border-white/20 hover:text-white"
            >
              <MoonLogo size={18} accent={venue.accentColor} animateWaves={false} />
              <span>
                Создано на платформе <strong className="font-semibold text-white">MoonWeb lab</strong>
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
