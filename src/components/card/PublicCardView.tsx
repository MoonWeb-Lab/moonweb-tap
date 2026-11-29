import { CSSProperties, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUpRight,
  BedDouble,
  Building2,
  Car,
  ChevronRight,
  ClipboardList,
  Clock,
  Croissant,
  Dumbbell,
  Flame,
  Flower2,
  Gift,
  MapPin,
  Nfc,
  Phone,
  QrCode,
  Scissors,
  ShoppingBag,
  Sparkles,
  Stethoscope,
  Wrench,
  type LucideIcon,
} from 'lucide-react';
import { DEMO_COVERS } from '../../data/presets';
import { copyTextToClipboard } from '../../lib/clipboard';
import {
  getContrastText,
  getReadableAccentOnSurface,
  getSurfacePalette,
  hexToRgba,
  SurfacePalette,
} from '../../lib/color';
import { resolveBuiltinNicheKey } from '../../lib/storage';
import { staggerContainer, staggerItem, transitions } from '../../lib/transitions';
import {
  ActionBlock,
  ActiveSheet,
  AvatarShape,
  BgPattern,
  BuiltinNicheKey,
  CardVisualStyle,
  CornerStyle,
  FontStyle,
  HeroStyle,
  PhysicalCard,
  VenueProfile,
} from '../../types/card';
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

function getCornerClasses(corner: CornerStyle) {
  if (corner === 'pill') {
    return {
      tile: 'rounded-[28px]',
      row: 'rounded-[26px]',
      promo: 'rounded-[22px]',
      info: 'rounded-[22px]',
      iconLg: 'rounded-full',
      iconSm: 'rounded-full',
    };
  }
  if (corner === 'sharp') {
    return {
      tile: 'rounded-xl',
      row: 'rounded-xl',
      promo: 'rounded-xl',
      info: 'rounded-xl',
      iconLg: 'rounded-lg',
      iconSm: 'rounded-lg',
    };
  }
  return {
    tile: 'rounded-[22px]',
    row: 'rounded-[20px]',
    promo: 'rounded-2xl',
    info: 'rounded-[18px]',
    iconLg: 'rounded-2xl',
    iconSm: 'rounded-xl',
  };
}

function getHeadingFontClass(fontStyle: FontStyle): string {
  if (fontStyle === 'editorial') return 'font-editorial tracking-normal';
  if (fontStyle === 'bold') return 'font-boldwide tracking-tight';
  return 'font-display tracking-tight';
}

function getCardAppearance(
  cardStyle: CardVisualStyle,
  surface: SurfacePalette,
  accentColor: string,
  isHighlighted: boolean,
  accentContrast: string
): CSSProperties {
  if (isHighlighted) {
    return {
      background: `linear-gradient(135deg, ${accentColor} 0%, ${hexToRgba(accentColor, 0.84)} 100%)`,
      borderColor: surface.isLight ? hexToRgba('#000000', 0.14) : hexToRgba('#FFFFFF', 0.28),
      color: accentContrast,
      boxShadow: `0 12px 30px -8px ${hexToRgba(accentColor, surface.isLight ? 0.35 : 0.45)}`,
    };
  }

  if (cardStyle === 'solid') {
    return {
      backgroundColor: surface.cardSolid,
      borderColor: surface.cardBorder,
      color: surface.textPrimary,
      boxShadow: surface.isLight
        ? '0 4px 16px -4px rgba(15, 16, 22, 0.06)'
        : '0 6px 20px -6px rgba(0, 0, 0, 0.35)',
    };
  }

  if (cardStyle === 'outline') {
    return {
      backgroundColor: 'transparent',
      borderColor: surface.isLight ? 'rgba(18, 18, 26, 0.24)' : 'rgba(255, 255, 255, 0.22)',
      borderWidth: '1.5px',
      color: surface.textPrimary,
    };
  }

  if (cardStyle === 'soft') {
    return {
      backgroundColor: hexToRgba(accentColor, surface.isLight ? 0.08 : 0.09),
      borderColor: hexToRgba(accentColor, surface.isLight ? 0.24 : 0.26),
      color: surface.textPrimary,
    };
  }

  // Default 'glass'
  return {
    backgroundColor: surface.card,
    borderColor: surface.cardBorder,
    backdropFilter: 'blur(14px)',
    color: surface.textPrimary,
  };
}

function getBgPatternStyle(pattern: BgPattern, surface: SurfacePalette, accentColor: string): CSSProperties | undefined {
  if (pattern === 'grid') {
    const lineColor = surface.isLight
      ? 'rgba(18, 18, 26, 0.045)'
      : hexToRgba(accentColor, 0.07);
    return {
      backgroundImage: `linear-gradient(${lineColor} 1px, transparent 1px), linear-gradient(90deg, ${lineColor} 1px, transparent 1px)`,
      backgroundSize: '28px 28px',
    };
  }
  if (pattern === 'dots') {
    const dotColor = surface.isLight
      ? 'rgba(18, 18, 26, 0.1)'
      : hexToRgba(accentColor, 0.16);
    return {
      backgroundImage: `radial-gradient(${dotColor} 1.2px, transparent 1.2px)`,
      backgroundSize: '18px 18px',
    };
  }
  return undefined;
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
  const accentText = getReadableAccentOnSurface(venue.accentColor, surface.isLight);

  const cardStyle: CardVisualStyle = venue.cardStyle || 'glass';
  const cornerStyle: CornerStyle = venue.cornerStyle || 'rounded';
  const fontStyle: FontStyle = venue.fontStyle || 'modern';
  const heroStyle: HeroStyle = venue.heroStyle || 'cover';
  const avatarShape: AvatarShape = venue.avatarShape || 'circle';
  const bgPattern: BgPattern = venue.bgPattern || 'aurora';

  const corners = getCornerClasses(cornerStyle);
  const headingFontClass = getHeadingFontClass(fontStyle);

  const visibleBlocks = useMemo(() => venue.blocks.filter((b) => b.enabled), [venue.blocks]);
  const bentoRows = useMemo(() => groupBlocksForBento(visibleBlocks), [visibleBlocks]);
  const coverImage =
    venue.coverUrl || DEMO_COVERS[resolveBuiltinNicheKey(venue.niche, venue.customNicheMode)];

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
    const builtinMenuIcons: Record<BuiltinNicheKey, LucideIcon> = {
      cafe: meta.icon,
      bistro: meta.icon,
      bakery: Croissant,
      hookah: Flame,
      barber: Scissors,
      beauty: Sparkles,
      clinic: Stethoscope,
      fitness: Dumbbell,
      auto: Car,
      flowers: Flower2,
      hotel: BedDouble,
      shop: ShoppingBag,
      realestate: Building2,
      service: Wrench,
    };

    const Icon =
      block.kind === 'menu'
        ? venue.niche === 'custom'
          ? venue.customNicheMode === 'food'
            ? meta.icon
            : venue.customNicheMode === 'shop'
              ? ShoppingBag
              : ClipboardList
          : builtinMenuIcons[venue.niche]
        : meta.icon;

    const radiusClass = compact ? corners.iconSm : corners.iconLg;
    const sizeClass = compact ? `h-10 w-10 ${radiusClass}` : `h-11 w-11 ${radiusClass}`;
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

    const useAccentTint = block.kind === 'menu';
    return (
      <div
        className={`flex ${sizeClass} shrink-0 items-center justify-center shadow-sm transition-transform duration-200 group-hover:scale-105`}
        style={
          useAccentTint
            ? {
                backgroundColor: hexToRgba(venue.accentColor, surface.isLight ? 0.14 : 0.16),
                border: `1px solid ${hexToRgba(venue.accentColor, 0.28)}`,
                color: accentText,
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
        className={`group relative flex w-full items-center justify-between gap-3 overflow-hidden border px-3.5 py-2.5 text-left transition-colors ${corners.promo}`}
        style={{
          borderColor: hexToRgba(venue.accentColor, surface.isLight ? 0.32 : 0.3),
          background: `linear-gradient(90deg, ${hexToRgba(
            venue.accentColor,
            surface.isLight ? 0.12 : 0.14
          )} 0%, ${surface.subtleSurface} 65%, ${hexToRgba(
            venue.accentColor,
            surface.isLight ? 0.08 : 0.1
          )} 100%)`,
        }}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className={`flex h-7 w-7 shrink-0 items-center justify-center ${
              cornerStyle === 'sharp' ? 'rounded-md' : 'rounded-lg'
            }`}
            style={{
              backgroundColor: hexToRgba(venue.accentColor, 0.2),
              color: accentText,
            }}
          >
            <Gift className="h-3.5 w-3.5" />
          </span>
          <span
            className="text-xs font-semibold leading-snug"
            style={{ color: surface.textPrimary }}
          >
            {venue.promoText}
          </span>
        </div>
        <Sparkles
          className="h-3.5 w-3.5 shrink-0 opacity-75 transition-opacity group-hover:opacity-100"
          style={{ color: accentText }}
        />
      </motion.button>
    ) : null;

  const firstHighlightIdx = bentoRows.findIndex(
    (r) => r.kind === 'single' && r.block.highlight
  );

  const avatarRadiusClass = avatarShape === 'squircle' ? 'rounded-[24px]' : 'rounded-full';
  const auraRadiusClass = avatarShape === 'squircle' ? 'rounded-[28px]' : 'rounded-full';

  const statusPillOnCover = heroStyle === 'cover';
  const topBarPillStyle: CSSProperties = statusPillOnCover
    ? {
        backgroundColor: 'rgba(9, 9, 13, 0.48)',
        borderColor: 'rgba(255, 255, 255, 0.16)',
        color: '#F5F5F7',
      }
    : {
        backgroundColor: surface.subtleSurface,
        borderColor: surface.cardBorder,
        color: surface.textPrimary,
      };

  const renderTopPills = () => (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={transitions.smooth}
      className="relative z-10 flex items-center justify-between gap-2 px-4 pt-safe sm:pt-4"
    >
      <div
        className="inline-flex min-w-0 items-center gap-2 rounded-full border px-3 py-1.5 backdrop-blur-md"
        style={topBarPillStyle}
      >
        <span className="relative flex h-2 w-2 shrink-0">
          {!shouldReduceMotion && (
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
          )}
          <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
        </span>
        <span className="truncate text-[11px] font-medium">{venue.statusLabel}</span>
      </div>

      <button
        type="button"
        onClick={() => setActiveSheet({ type: 'share' })}
        className="inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1.5 font-mono text-[11px] backdrop-blur-md transition-opacity hover:opacity-85"
        style={topBarPillStyle}
        aria-label="Показать QR-код карты"
      >
        <Nfc className="h-3.5 w-3.5" style={{ color: statusPillOnCover ? venue.accentColor : accentText }} />
        <span>#{card.serial}</span>
      </button>
    </motion.div>
  );

  const renderAvatar = (compact = false) => (
    <div className={`relative shrink-0 ${compact ? '' : 'mb-3'}`}>
      {avatarShape === 'circle' && !shouldReduceMotion ? (
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
          className={`absolute -inset-1.5 opacity-80 ${auraRadiusClass}`}
          style={{
            background: `conic-gradient(from 0deg, ${venue.accentColor}, transparent 45%, ${hexToRgba(
              venue.accentColor,
              0.45
            )}, transparent 85%, ${venue.accentColor})`,
            maskImage:
              'radial-gradient(farthest-side, transparent calc(100% - 2px), #000 calc(100% - 1.5px))',
            WebkitMaskImage:
              'radial-gradient(farthest-side, transparent calc(100% - 2px), #000 calc(100% - 1.5px))',
          }}
          aria-hidden="true"
        />
      ) : (
        <div
          className={`pointer-events-none absolute -inset-1 opacity-75 ${auraRadiusClass}`}
          style={{
            border: `1.5px solid ${hexToRgba(venue.accentColor, 0.45)}`,
          }}
          aria-hidden="true"
        />
      )}
      <div
        className={`relative flex items-center justify-center overflow-hidden border-2 font-extrabold tracking-tight shadow-dock ${
          compact ? 'h-16 w-16 text-2xl' : 'h-20 w-20 text-3xl'
        } ${avatarRadiusClass} ${headingFontClass}`}
        style={{
          borderColor: surface.bg,
          background: surface.isLight
            ? `radial-gradient(circle at 30% 25%, ${hexToRgba(
                venue.accentColor,
                0.28
              )}, ${surface.cardSolid} 78%)`
            : `radial-gradient(circle at 30% 25%, ${hexToRgba(
                venue.accentColor,
                0.32
              )}, rgba(16,16,24,0.98) 72%)`,
          color: accentText,
        }}
      >
        {venue.logoUrl ? (
          <img src={venue.logoUrl} alt={venue.name} className="h-full w-full object-cover" />
        ) : (
          venue.initials
        )}
      </div>
    </div>
  );

  const renderZoneAndQrPills = (alignLeft = false) => (
    <div className={`mt-3 flex flex-wrap items-center gap-2 ${alignLeft ? 'justify-start' : 'justify-center'}`}>
      {card.label && (
        <span
          className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[10.5px] font-semibold uppercase tracking-wider"
          style={{
            borderColor: surface.cardBorder,
            backgroundColor: surface.subtleSurface,
            color: surface.textPrimary,
          }}
        >
          <Nfc className="h-3 w-3" style={{ color: accentText }} />
          <span>{card.label}</span>
        </span>
      )}
      <motion.button
        type="button"
        whileTap={{ scale: 0.92 }}
        onClick={() => setActiveSheet({ type: 'share' })}
        className="inline-flex h-7 items-center gap-1 rounded-full border px-2.5 text-[11px] font-medium transition-opacity hover:opacity-80"
        style={{
          borderColor: surface.cardBorder,
          backgroundColor: surface.subtleSurface,
          color: surface.textMuted,
        }}
        aria-label="Поделиться визиткой через QR"
      >
        <QrCode className="h-3 w-3" />
        <span>QR</span>
      </motion.button>
    </div>
  );

  const patternStyle = getBgPatternStyle(bgPattern, surface, venue.accentColor);
  const nameSizeClass = fontStyle === 'bold' ? 'text-[21px]' : 'text-[25px]';

  return (
    <div
      className="relative flex w-full flex-col items-center overflow-hidden transition-colors duration-500"
      style={{
        backgroundColor: surface.bg,
        color: surface.textPrimary,
        minHeight: embeddedPreview ? '100%' : '100dvh',
        ...patternStyle,
      }}
    >
      {/* Subtle Ambient Aura */}
      {bgPattern !== 'clean' && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <motion.div
            animate={
              shouldReduceMotion
                ? undefined
                : {
                    scale: [1, 1.07, 1],
                    opacity: surface.isLight ? [0.16, 0.25, 0.16] : [0.22, 0.36, 0.22],
                  }
            }
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -top-24 left-1/2 h-[360px] w-[420px] -translate-x-1/2 rounded-full blur-[95px]"
            style={{
              background: `radial-gradient(circle, ${hexToRgba(venue.accentColor, 0.5)} 0%, transparent 72%)`,
            }}
          />
        </div>
      )}

      {/* Main Mobile Column */}
      <div
        className={`relative z-10 flex w-full max-w-[430px] flex-1 flex-col ${
          embeddedPreview ? 'pb-8' : guestLock ? 'pb-10' : 'pb-32'
        }`}
      >
        {/* Top Hero Layout Switch */}
        {heroStyle === 'cover' ? (
          <>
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
              {renderTopPills()}
            </div>

            <div className="px-4">
              <motion.header
                key={`${venue.id}-${venue.name}-${heroStyle}-${venue.logoUrl || ''}`}
                initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={transitions.spring}
                className="relative z-10 -mt-11 flex flex-col items-center text-center"
              >
                {renderAvatar(false)}
                <h1
                  className={`${headingFontClass} ${nameSizeClass} font-extrabold leading-tight`}
                  style={{ color: surface.textPrimary }}
                >
                  {venue.name}
                </h1>
                <p
                  className="mt-1.5 max-w-[330px] text-[13px] leading-relaxed"
                  style={{ color: surface.textMuted }}
                >
                  {venue.tagline}
                </p>
                {renderZoneAndQrPills(false)}
              </motion.header>
            </div>
          </>
        ) : (
          <div className="pt-2">
            {renderTopPills()}
            <div className="px-4 pt-5">
              {heroStyle === 'left' ? (
                <motion.header
                  key={`${venue.id}-${venue.name}-${heroStyle}-${venue.logoUrl || ''}`}
                  initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={transitions.spring}
                  className="flex items-start gap-3.5 text-left"
                >
                  {renderAvatar(true)}
                  <div className="min-w-0 flex-1">
                    <h1
                      className={`${headingFontClass} text-[21px] font-extrabold leading-tight`}
                      style={{ color: surface.textPrimary }}
                    >
                      {venue.name}
                    </h1>
                    <p
                      className="mt-1 text-[12.5px] leading-relaxed"
                      style={{ color: surface.textMuted }}
                    >
                      {venue.tagline}
                    </p>
                    {renderZoneAndQrPills(true)}
                  </div>
                </motion.header>
              ) : (
                <motion.header
                  key={`${venue.id}-${venue.name}-${heroStyle}-${venue.logoUrl || ''}`}
                  initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={transitions.spring}
                  className="flex flex-col items-center text-center"
                >
                  {renderAvatar(false)}
                  <h1
                    className={`${headingFontClass} ${nameSizeClass} font-extrabold leading-tight`}
                    style={{ color: surface.textPrimary }}
                  >
                    {venue.name}
                  </h1>
                  <p
                    className="mt-1.5 max-w-[330px] text-[13px] leading-relaxed"
                    style={{ color: surface.textMuted }}
                  >
                    {venue.tagline}
                  </p>
                  {renderZoneAndQrPills(false)}
                </motion.header>
              )}
            </div>
          </div>
        )}

        {/* Main Content Container */}
        <div className="px-4">
          {/* Bento Action Grid */}
          <motion.main
            key={`blocks-${venue.id}-${visibleBlocks.length}-${cardStyle}-${cornerStyle}`}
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
                        className={`group relative flex min-h-[104px] flex-col justify-between overflow-hidden border p-3.5 text-left transition-colors ${corners.tile}`}
                        style={getCardAppearance(
                          cardStyle,
                          surface,
                          venue.accentColor,
                          false,
                          accentContrast
                        )}
                      >
                        <div className="flex items-start justify-between gap-2">
                          {renderIconBadge(block, false, true)}
                          <ArrowUpRight
                            className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                            style={{ color: surface.textSubtle }}
                          />
                        </div>

                        <div className="mt-3 min-w-0">
                          <div
                            className={`truncate ${headingFontClass} text-[14.5px] font-bold`}
                            style={{ color: surface.textPrimary }}
                          >
                            {block.title}
                          </div>
                          {block.subtitle && (
                            <div
                              className="mt-0.5 truncate text-[11.5px]"
                              style={{ color: surface.textMuted }}
                            >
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
                    className={`group relative flex min-h-[60px] w-full items-center justify-between gap-3 overflow-hidden border px-3.5 py-2.5 text-left transition-colors ${corners.row}`}
                    style={getCardAppearance(
                      cardStyle,
                      surface,
                      venue.accentColor,
                      isHighlighted,
                      accentContrast
                    )}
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
                        <span className={`block truncate ${headingFontClass} text-[15px] font-bold`}>
                          {block.title}
                        </span>
                        {block.subtitle && (
                          <p
                            className="mt-0.5 truncate text-xs"
                            style={{
                              color: isHighlighted
                                ? accentContrast === '#09090D'
                                  ? 'rgba(9,9,13,0.75)'
                                  : 'rgba(255,255,255,0.85)'
                                : surface.textMuted,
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
                                      : 'rgba(255,255,255,0.22)',
                                  color: accentContrast,
                                }
                              : {
                                  backgroundColor: hexToRgba(venue.accentColor, 0.14),
                                  color: accentText,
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
                className={`border p-3 ${corners.info}`}
                style={getCardAppearance(cardStyle, surface, venue.accentColor, false, accentContrast)}
              >
                <div
                  className="flex items-center gap-1.5 text-[10.5px] font-medium"
                  style={{ color: surface.textMuted }}
                >
                  <Clock className="h-3.5 w-3.5" style={{ color: accentText }} />
                  <span>Режим работы</span>
                </div>
                <div
                  className="mt-1 truncate text-xs font-semibold"
                  style={{ color: surface.textPrimary }}
                >
                  {venue.hours}
                </div>
              </div>

              <a
                href={`tel:${venue.phone.replace(/[^\d+]/g, '')}`}
                onClick={handlePhoneClick}
                className={`group border p-3 transition-opacity hover:opacity-90 ${corners.info}`}
                style={getCardAppearance(cardStyle, surface, venue.accentColor, false, accentContrast)}
              >
                <div
                  className="flex items-center justify-between text-[10.5px] font-medium"
                  style={{ color: surface.textMuted }}
                >
                  <span className="flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5 text-emerald-500" />
                    <span>Телефон</span>
                  </span>
                  <ChevronRight className="h-3 w-3 opacity-45 transition-transform group-hover:translate-x-0.5" />
                </div>
                <div
                  className="mt-1 truncate font-mono text-xs font-semibold"
                  style={{ color: surface.textPrimary }}
                >
                  {venue.phone}
                </div>
              </a>
            </div>

            <a
              href={venue.reviews.yandexUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`group flex items-center justify-between gap-3 border px-3.5 py-3 transition-opacity hover:opacity-90 ${corners.info}`}
              style={getCardAppearance(cardStyle, surface, venue.accentColor, false, accentContrast)}
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <MapPin className="h-4 w-4 shrink-0" style={{ color: accentText }} />
                <span
                  className="truncate text-xs font-semibold"
                  style={{ color: surface.textPrimary }}
                >
                  {venue.address}
                </span>
              </div>
              <ChevronRight
                className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5"
                style={{ color: surface.textSubtle }}
              />
            </a>
          </motion.section>

          {/* Footer Signature */}
          <footer className="mt-6 flex flex-col items-center gap-2 text-center">
            {!guestLock && onOpenStudio ? (
              <button
                type="button"
                onClick={onOpenStudio}
                className="group inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[11px] transition-opacity hover:opacity-90"
                style={{
                  borderColor: surface.cardBorder,
                  backgroundColor: surface.subtleSurface,
                  color: surface.textMuted,
                }}
              >
                <MoonLogo size={18} accent={accentText} animateWaves={false} />
                <span>
                  Платформа{' '}
                  <strong className="font-semibold" style={{ color: surface.textPrimary }}>
                    MoonWeb lab
                  </strong>
                </span>
                <Sparkles className="h-3 w-3 opacity-60 transition-opacity group-hover:opacity-100" />
              </button>
            ) : (
              <div
                className="inline-flex items-center gap-2 text-[11px]"
                style={{ color: surface.textSubtle }}
              >
                <MoonLogo size={16} accent={accentText} animateWaves={false} />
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
