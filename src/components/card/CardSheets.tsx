import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Check,
  Copy,
  ExternalLink,
  Flame,
  Heart,
  QrCode,
  Sparkles,
  Star,
  UtensilsCrossed,
  Wifi,
  X,
} from 'lucide-react';
import { copyTextToClipboard } from '../../lib/clipboard';
import {
  getContrastText,
  getReadableAccentOnSurface,
  getSurfacePalette,
  hexToRgba,
} from '../../lib/color';
import { resolveVenueNicheEditor } from '../../lib/niche';
import { buildWifiQrPayload } from '../../lib/qr';
import { buildCardShareUrl } from '../../lib/storage';
import { transitions } from '../../lib/transitions';
import { ActiveSheet, MenuItem, PhysicalCard, VenueProfile } from '../../types/card';
import { QrCodeDisplay } from '../ui/QrCodeDisplay';

interface CardSheetsProps {
  sheet: ActiveSheet;
  venue: VenueProfile;
  card: PhysicalCard;
  onClose: () => void;
  onNotify: (msg: string) => void;
}

function formatNutrition(item: MenuItem): string | null {
  const n = item.nutrition;
  if (!n) return null;
  const parts: string[] = [];
  if (n.calories) parts.push(`${n.calories} ккал`);
  if (n.protein) parts.push(`Б ${n.protein}`);
  if (n.fats) parts.push(`Ж ${n.fats}`);
  if (n.carbs) parts.push(`У ${n.carbs}`);
  return parts.length > 0 ? parts.join(' • ') : null;
}

export function CardSheets({ sheet, venue, card, onClose, onNotify }: CardSheetsProps) {
  const shouldReduceMotion = useReducedMotion();
  const [selectedMenuCat, setSelectedMenuCat] = useState<string>('Все');
  const [expandedItemId, setExpandedItemId] = useState<string | null>(null);
  const [selectedTip, setSelectedTip] = useState<string>(venue.tips.presets[1] || '5 BYN');
  const [tipCelebrated, setTipCelebrated] = useState(false);
  const [pickedStars, setPickedStars] = useState<number>(5);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    setSelectedMenuCat('Все');
    setExpandedItemId(null);
    setTipCelebrated(false);
    setCopiedKey(null);
    setSelectedTip(venue.tips.presets[1] || venue.tips.presets[0] || '5 BYN');
  }, [sheet?.type, venue.id, venue.tips.presets]);

  useEffect(() => {
    if (!sheet) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [sheet, onClose]);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(venue.menuItems.map((m) => m.category)));
    return ['Все', ...unique];
  }, [venue.menuItems]);

  const filteredMenu = useMemo(() => {
    if (selectedMenuCat === 'Все') return venue.menuItems;
    return venue.menuItems.filter((item) => item.category === selectedMenuCat);
  }, [venue.menuItems, selectedMenuCat]);

  const copyValue = async (val: string, label: string, keyId: string) => {
    await copyTextToClipboard(val);
    setCopiedKey(keyId);
    onNotify(`${label} скопирован`);
    setTimeout(() => setCopiedKey((prev) => (prev === keyId ? null : prev)), 2000);
  };

  const nicheEditor = resolveVenueNicheEditor(venue);
  const allowNutrition = nicheEditor.supportsNutrition && venue.showNutrition;
  const surface = getSurfacePalette(venue.surface);
  const accentText = getReadableAccentOnSurface(venue.accentColor, surface.isLight);
  const accentContrast = getContrastText(venue.accentColor);
  const shareUrl = buildCardShareUrl(card.slug, true);
  const wifiQr = buildWifiQrPayload(venue.wifi.ssid, venue.wifi.password);

  return (
    <AnimatePresence>
      {sheet && (
        <div
          className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
          />

          <motion.div
            key={sheet.type}
            initial={shouldReduceMotion ? { opacity: 0 } : { y: '100%', opacity: 0.4 }}
            animate={{ y: 0, opacity: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { y: '100%', opacity: 0 }}
            transition={transitions.sheet}
            drag={shouldReduceMotion ? false : 'y'}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0.04, bottom: 0.45 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 85 || info.velocity.y > 420) {
                onClose();
              }
            }}
            className="relative z-10 flex max-h-[88dvh] w-full max-w-[440px] flex-col overflow-hidden rounded-t-[28px] border shadow-dock sm:rounded-[28px]"
            style={{
              backgroundColor: surface.sheet,
              borderColor: surface.cardBorder,
              color: surface.textPrimary,
            }}
          >
            {/* Drag Handle */}
            <div className="flex shrink-0 items-center justify-between px-5 pb-3 pt-3">
              <div className="w-8" />
              <div
                className="h-1.5 w-11 rounded-full"
                style={{
                  backgroundColor: surface.isLight
                    ? 'rgba(18,18,24,0.18)'
                    : 'rgba(255,255,255,0.2)',
                }}
                aria-hidden="true"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Закрыть окно"
                className="flex h-8 w-8 items-center justify-center rounded-full transition-opacity hover:opacity-80"
                style={{
                  backgroundColor: surface.subtleSurface,
                  color: surface.textMuted,
                }}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="no-scrollbar overflow-y-auto px-5 pb-7 pt-1 pb-safe">
              {sheet.type === 'menu' && (
                <div>
                  <div className="mb-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider"
                        style={{
                          backgroundColor: hexToRgba(venue.accentColor, surface.isLight ? 0.14 : 0.16),
                          color: accentText,
                        }}
                      >
                        {nicheEditor.sheetBadge}
                      </span>
                      {allowNutrition && (
                        <span
                          className="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium"
                          style={{
                            borderColor: surface.cardBorder,
                            backgroundColor: surface.subtleSurface,
                            color: surface.textMuted,
                          }}
                        >
                          <Flame className="h-3 w-3" style={{ color: accentText }} />
                          <span>С КБЖУ</span>
                        </span>
                      )}
                    </div>
                    <h2
                      className="mt-2 font-display text-xl font-bold"
                      style={{ color: surface.textPrimary }}
                    >
                      {venue.menuTitle}
                    </h2>
                  </div>

                  {/* Category Filter Pills */}
                  {categories.length > 2 && (
                    <div className="no-scrollbar -mx-1 mb-4 flex gap-2 overflow-x-auto px-1 pb-1">
                      {categories.map((cat) => {
                        const active = cat === selectedMenuCat;
                        return (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => setSelectedMenuCat(cat)}
                            className="shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all"
                            style={
                              active
                                ? {
                                    backgroundColor: venue.accentColor,
                                    borderColor: venue.accentColor,
                                    color: accentContrast,
                                  }
                                : {
                                    backgroundColor: surface.subtleSurface,
                                    borderColor: surface.cardBorder,
                                    color: surface.textMuted,
                                  }
                            }
                          >
                            {cat}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Rich Dish / Service Cards */}
                  <div className="space-y-2.5">
                    {filteredMenu.map((item) => {
                      const nutritionText = allowNutrition ? formatNutrition(item) : null;
                      const isExpanded = expandedItemId === item.id;
                      const badgeText = item.tag || (item.popular ? 'Хит' : null);

                      return (
                        <motion.div
                          key={item.id}
                          layout
                          onClick={() =>
                            setExpandedItemId((prev) => (prev === item.id ? null : item.id))
                          }
                          className="cursor-pointer rounded-2xl border p-3 transition-colors"
                          style={{
                            borderColor: surface.cardBorder,
                            backgroundColor: surface.subtleSurface,
                          }}
                        >
                          <div className="flex items-start gap-3">
                            {/* Dish Image Thumbnail */}
                            <div
                              className="h-[68px] w-[68px] shrink-0 overflow-hidden rounded-xl border"
                              style={{
                                borderColor: surface.cardBorder,
                                backgroundColor: surface.bg,
                              }}
                            >
                              {item.imageUrl ? (
                                <img
                                  src={item.imageUrl}
                                  alt={item.name}
                                  className="h-full w-full object-cover"
                                  loading="lazy"
                                />
                              ) : (
                                <div
                                  className="flex h-full w-full items-center justify-center"
                                  style={{ color: surface.textSubtle }}
                                >
                                  <UtensilsCrossed className="h-5 w-5" />
                                </div>
                              )}
                            </div>

                            <div className="min-w-0 flex-1">
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <h3
                                      className="font-display text-[14.5px] font-bold leading-snug"
                                      style={{ color: surface.textPrimary }}
                                    >
                                      {item.name}
                                    </h3>
                                    {badgeText && (
                                      <span
                                        className="rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide"
                                        style={{
                                          backgroundColor: hexToRgba(venue.accentColor, 0.16),
                                          color: accentText,
                                        }}
                                      >
                                        {badgeText}
                                      </span>
                                    )}
                                  </div>
                                </div>
                                <div className="shrink-0 text-right">
                                  <div
                                    className="font-mono text-sm font-bold"
                                    style={{ color: accentText }}
                                  >
                                    {item.price}
                                  </div>
                                  {item.weight && (
                                    <div
                                      className="font-mono text-[10.5px]"
                                      style={{ color: surface.textSubtle }}
                                    >
                                      {item.weight}
                                    </div>
                                  )}
                                </div>
                              </div>

                              <p
                                className={`mt-1 text-xs leading-relaxed ${
                                  isExpanded ? '' : 'line-clamp-2'
                                }`}
                                style={{ color: surface.textMuted }}
                              >
                                {item.description}
                              </p>

                              {nutritionText && (
                                <div
                                  className="mt-2 inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 font-mono text-[10.5px]"
                                  style={{
                                    borderColor: surface.cardBorder,
                                    backgroundColor: surface.subtleSurface,
                                    color: surface.textMuted,
                                  }}
                                >
                                  <Flame className="h-3 w-3 shrink-0" style={{ color: accentText }} />
                                  <span>{nutritionText}</span>
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Expanded Large Photo & Detailed KBJU Breakdown */}
                          <AnimatePresence>
                            {isExpanded && (item.imageUrl || nutritionText) && (
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="overflow-hidden"
                              >
                                <div
                                  className="mt-3 border-t pt-3"
                                  style={{ borderColor: surface.cardBorder }}
                                >
                                  {item.imageUrl && (
                                    <div
                                      className="mb-2.5 h-44 w-full overflow-hidden rounded-xl border"
                                      style={{
                                        borderColor: surface.cardBorder,
                                        backgroundColor: surface.bg,
                                      }}
                                    >
                                      <img
                                        src={item.imageUrl}
                                        alt={item.name}
                                        className="h-full w-full object-cover"
                                      />
                                    </div>
                                  )}
                                  {allowNutrition && item.nutrition && (
                                    <div className="grid grid-cols-4 gap-1.5 text-center">
                                      {[
                                        { label: 'Ккал', val: item.nutrition.calories || '—' },
                                        { label: 'Белки', val: item.nutrition.protein ? `${item.nutrition.protein} г` : '—' },
                                        { label: 'Жиры', val: item.nutrition.fats ? `${item.nutrition.fats} г` : '—' },
                                        { label: 'Углев.', val: item.nutrition.carbs ? `${item.nutrition.carbs} г` : '—' },
                                      ].map((cell) => (
                                        <div
                                          key={cell.label}
                                          className="rounded-xl border px-2 py-1.5"
                                          style={{
                                            borderColor: surface.cardBorder,
                                            backgroundColor: surface.subtleSurface,
                                          }}
                                        >
                                          <div
                                            className="text-[10px]"
                                            style={{ color: surface.textSubtle }}
                                          >
                                            {cell.label}
                                          </div>
                                          <div
                                            className="font-mono text-xs font-bold"
                                            style={{ color: surface.textPrimary }}
                                          >
                                            {cell.val}
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </motion.div>
                      );
                    })}
                    {filteredMenu.length === 0 && (
                      <p
                        className="py-6 text-center text-sm"
                        style={{ color: surface.textMuted }}
                      >
                        {nicheEditor.emptyItemsMessage}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {sheet.type === 'wifi' && (
                <div className="text-center">
                  <div
                    className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl"
                    style={{
                      backgroundColor: hexToRgba(venue.accentColor, 0.15),
                      color: accentText,
                    }}
                  >
                    <Wifi className="h-6 w-6" />
                  </div>
                  <h2 className="font-display text-xl font-bold" style={{ color: surface.textPrimary }}>
                    Гостевой Wi-Fi
                  </h2>
                  <p className="mt-1 text-xs" style={{ color: surface.textMuted }}>
                    Скопируйте пароль или наведите камеру на QR-код
                  </p>

                  <div className="mt-5 flex justify-center">
                    <QrCodeDisplay value={wifiQr} size={168} label={`QR код Wi-Fi ${venue.wifi.ssid}`} />
                  </div>

                  <div className="mt-5 space-y-2.5 text-left">
                    <div
                      className="flex items-center justify-between rounded-2xl border px-4 py-3"
                      style={{
                        borderColor: surface.cardBorder,
                        backgroundColor: surface.subtleSurface,
                      }}
                    >
                      <div>
                        <div
                          className="text-[11px] uppercase tracking-wider"
                          style={{ color: surface.textSubtle }}
                        >
                          Сеть (SSID)
                        </div>
                        <div
                          className="font-mono text-sm font-semibold"
                          style={{ color: surface.textPrimary }}
                        >
                          {venue.wifi.ssid}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => copyValue(venue.wifi.ssid, 'Имя сети', 'ssid')}
                        className="flex h-9 w-9 items-center justify-center rounded-xl transition-opacity hover:opacity-80"
                        style={{
                          backgroundColor: surface.subtleSurface,
                          color: surface.textMuted,
                        }}
                        aria-label="Скопировать имя сети"
                      >
                        {copiedKey === 'ssid' ? (
                          <Check className="h-4 w-4 text-emerald-500" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </button>
                    </div>

                    <div
                      className="flex items-center justify-between rounded-2xl border px-4 py-3"
                      style={{
                        borderColor: surface.cardBorder,
                        backgroundColor: surface.subtleSurface,
                      }}
                    >
                      <div>
                        <div
                          className="text-[11px] uppercase tracking-wider"
                          style={{ color: surface.textSubtle }}
                        >
                          Пароль
                        </div>
                        <div
                          className="font-mono text-base font-semibold"
                          style={{ color: surface.textPrimary }}
                        >
                          {venue.wifi.password}
                        </div>
                      </div>
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.94 }}
                        onClick={() => copyValue(venue.wifi.password, 'Пароль Wi-Fi', 'pass')}
                        className="flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors"
                        style={{
                          backgroundColor: venue.accentColor,
                          color: accentContrast,
                        }}
                      >
                        {copiedKey === 'pass' ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            <span>Готово</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            <span>Копировать</span>
                          </>
                        )}
                      </motion.button>
                    </div>
                  </div>
                </div>
              )}

              {sheet.type === 'tips' && (
                <div>
                  <div className="text-center">
                    <div
                      className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl"
                      style={{
                        backgroundColor: hexToRgba(venue.accentColor, 0.15),
                        color: accentText,
                      }}
                    >
                      <Heart className="h-6 w-6" />
                    </div>
                    <h2 className="font-display text-xl font-bold" style={{ color: surface.textPrimary }}>
                      Оставить чаевые
                    </h2>
                    <p className="mt-1 text-xs" style={{ color: surface.textMuted }}>
                      {venue.tips.recipientName}
                    </p>
                  </div>

                  <div className="mt-5 grid grid-cols-3 gap-2.5">
                    {venue.tips.presets.map((amount) => {
                      const active = selectedTip === amount;
                      return (
                        <motion.button
                          key={amount}
                          type="button"
                          whileTap={{ scale: 0.95 }}
                          onClick={() => setSelectedTip(amount)}
                          className="rounded-2xl border py-3 font-mono text-sm font-bold transition-all"
                          style={
                            active
                              ? {
                                  backgroundColor: hexToRgba(venue.accentColor, 0.18),
                                  borderColor: venue.accentColor,
                                  color: accentText,
                                }
                              : {
                                  backgroundColor: surface.subtleSurface,
                                  borderColor: surface.cardBorder,
                                  color: surface.textPrimary,
                                }
                          }
                        >
                          {amount}
                        </motion.button>
                      );
                    })}
                  </div>

                  <div
                    className="mt-4 rounded-2xl border p-4"
                    style={{
                      borderColor: surface.cardBorder,
                      backgroundColor: surface.subtleSurface,
                    }}
                  >
                    <div
                      className="text-[11px] uppercase tracking-wider"
                      style={{ color: surface.textSubtle }}
                    >
                      {venue.tips.bankLabel}
                    </div>
                    <div className="mt-1 flex items-center justify-between gap-2">
                      <span
                        className="font-mono text-base font-bold"
                        style={{ color: surface.textPrimary }}
                      >
                        {venue.tips.cardOrPhone}
                      </span>
                      <span
                        className="rounded-lg px-2 py-0.5 font-mono text-xs font-semibold"
                        style={{
                          backgroundColor: hexToRgba(venue.accentColor, 0.14),
                          color: accentText,
                        }}
                      >
                        {selectedTip}
                      </span>
                    </div>
                  </div>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={() => {
                      setTipCelebrated(true);
                      copyValue(venue.tips.cardOrPhone, 'Номер для чаевых', 'tips');
                    }}
                    className="mt-4 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl px-4 py-3.5 text-sm font-bold shadow-lg"
                    style={{
                      backgroundColor: venue.accentColor,
                      color: accentContrast,
                    }}
                  >
                    {tipCelebrated ? (
                      <>
                        <Sparkles className="h-4 w-4" />
                        <span>Скопировано! Спасибо за поддержку ♥</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" />
                        <span>Скопировать номер для перевода</span>
                      </>
                    )}
                  </motion.button>
                </div>
              )}

              {sheet.type === 'review' && (
                <div className="text-center">
                  <h2 className="font-display text-xl font-bold" style={{ color: surface.textPrimary }}>
                    Как вам у нас сегодня?
                  </h2>
                  <p className="mt-1 text-xs" style={{ color: surface.textMuted }}>
                    Текущий рейтинг: {venue.reviews.ratingLabel}
                  </p>

                  <div className="my-5 flex justify-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => {
                      const active = star <= pickedStars;
                      return (
                        <motion.button
                          key={star}
                          type="button"
                          whileHover={{ scale: 1.12 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => setPickedStars(star)}
                          aria-label={`Оценка ${star} из 5`}
                          className="p-1"
                        >
                          <Star
                            className="h-9 w-9 transition-colors"
                            style={{
                              color: active ? '#F59E0B' : surface.isLight ? '#D4D4DD' : '#3A3A4A',
                              fill: active ? '#F59E0B' : 'transparent',
                            }}
                          />
                        </motion.button>
                      );
                    })}
                  </div>

                  <p className="mb-4 text-xs" style={{ color: surface.textMuted }}>
                    {pickedStars >= 4
                      ? 'Рады, что вам понравилось! Выберите удобные карты:'
                      : 'Спасибо за честность — выберите карту или напишите управляющему:'}
                  </p>

                  <div className="space-y-2.5 text-left">
                    {[
                      { label: 'Яндекс Карты', url: venue.reviews.yandexUrl, tag: 'Популярно' },
                      { label: 'Google Карты', url: venue.reviews.googleUrl, tag: 'Быстро' },
                      { label: '2ГИС', url: venue.reviews.twoGisUrl, tag: 'Отзывы' },
                    ].map((platform) => (
                      <a
                        key={platform.label}
                        href={platform.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => onNotify(`Открываем ${platform.label}...`)}
                        className="flex min-h-[52px] items-center justify-between rounded-2xl border px-4 py-3 text-sm font-semibold transition-opacity hover:opacity-85"
                        style={{
                          borderColor: surface.cardBorder,
                          backgroundColor: surface.subtleSurface,
                          color: surface.textPrimary,
                        }}
                      >
                        <div className="flex items-center gap-2.5">
                          <span>{platform.label}</span>
                          <span
                            className="rounded-md px-2 py-0.5 text-[10px]"
                            style={{
                              backgroundColor: surface.subtleSurface,
                              color: surface.textMuted,
                            }}
                          >
                            {platform.tag}
                          </span>
                        </div>
                        <ExternalLink className="h-4 w-4" style={{ color: surface.textMuted }} />
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {sheet.type === 'share' && (
                <div className="text-center">
                  <div
                    className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl"
                    style={{
                      backgroundColor: hexToRgba(venue.accentColor, 0.15),
                      color: accentText,
                    }}
                  >
                    <QrCode className="h-6 w-6" />
                  </div>
                  <h2 className="font-display text-xl font-bold" style={{ color: surface.textPrimary }}>
                    NFC-карта № {card.serial}
                  </h2>
                  <p className="mt-1 text-xs" style={{ color: surface.textMuted }}>
                    {card.label} • привязана к профилю «{venue.name}»
                  </p>

                  <div className="mt-5 flex justify-center">
                    <QrCodeDisplay
                      value={shareUrl}
                      size={184}
                      label={`QR код визитки ${venue.name}`}
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => copyValue(shareUrl, 'Ссылка на визитку', 'share')}
                    className="mt-4 w-full select-none rounded-xl border px-3 py-2 font-mono text-[11px] transition-opacity hover:opacity-85 break-all"
                    style={{
                      borderColor: surface.cardBorder,
                      backgroundColor: surface.subtleSurface,
                      color: surface.textMuted,
                    }}
                  >
                    {shareUrl}
                  </button>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={() => copyValue(shareUrl, 'Ссылка на визитку', 'share')}
                    className="mt-3 flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-bold"
                    style={{
                      backgroundColor: venue.accentColor,
                      color: accentContrast,
                    }}
                  >
                    <Copy className="h-4 w-4" />
                    <span>Скопировать ссылку карты</span>
                  </motion.button>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
