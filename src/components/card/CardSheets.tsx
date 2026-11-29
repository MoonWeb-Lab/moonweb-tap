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
import { NICHE_PRESETS } from '../../data/presets';
import { copyTextToClipboard } from '../../lib/clipboard';
import { getContrastText, hexToRgba } from '../../lib/color';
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

  const nicheEditor = NICHE_PRESETS[venue.niche].editor;
  const allowNutrition = nicheEditor.supportsNutrition && venue.showNutrition;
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
            className="relative z-10 flex max-h-[88dvh] w-full max-w-[440px] flex-col overflow-hidden rounded-t-[28px] border border-white/12 bg-[#12121A] text-moon-text shadow-dock sm:rounded-[28px]"
          >
            {/* Drag Handle */}
            <div className="flex shrink-0 items-center justify-between px-5 pb-3 pt-3">
              <div className="w-8" />
              <div className="h-1.5 w-11 rounded-full bg-white/20" aria-hidden="true" />
              <button
                type="button"
                onClick={onClose}
                aria-label="Закрыть окно"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/8 text-moon-muted transition-colors hover:bg-white/15 hover:text-white"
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
                          backgroundColor: hexToRgba(venue.accentColor, 0.14),
                          color: venue.accentColor,
                        }}
                      >
                        {nicheEditor.sheetBadge}
                      </span>
                      {allowNutrition && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[11px] font-medium text-moon-muted">
                          <Flame className="h-3 w-3 text-amber-300" />
                          <span>С КБЖУ</span>
                        </span>
                      )}
                    </div>
                    <h2 className="mt-2 font-display text-xl font-bold text-white">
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
                                    backgroundColor: 'rgba(255,255,255,0.04)',
                                    borderColor: 'rgba(255,255,255,0.09)',
                                    color: '#B8B8C6',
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
                          className="cursor-pointer rounded-2xl border border-white/8 bg-white/[0.03] p-3 transition-colors hover:border-white/15"
                        >
                          <div className="flex items-start gap-3">
                            {/* Dish Image Thumbnail */}
                            <div className="h-[68px] w-[68px] shrink-0 overflow-hidden rounded-xl border border-white/10 bg-[#0A0A10]">
                              {item.imageUrl ? (
                                <img
                                  src={item.imageUrl}
                                  alt={item.name}
                                  className="h-full w-full object-cover"
                                  loading="lazy"
                                />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center text-moon-subtle">
                                  <UtensilsCrossed className="h-5 w-5" />
                                </div>
                              )}
                            </div>

                            <div className="min-w-0 flex-1">
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <h3 className="font-display text-[14.5px] font-bold leading-snug text-white">
                                      {item.name}
                                    </h3>
                                    {badgeText && (
                                      <span
                                        className="rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide"
                                        style={{
                                          backgroundColor: hexToRgba(venue.accentColor, 0.16),
                                          color: venue.accentColor,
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
                                    style={{ color: venue.accentColor }}
                                  >
                                    {item.price}
                                  </div>
                                  {item.weight && (
                                    <div className="font-mono text-[10.5px] text-moon-subtle">
                                      {item.weight}
                                    </div>
                                  )}
                                </div>
                              </div>

                              <p
                                className={`mt-1 text-xs leading-relaxed text-moon-muted ${
                                  isExpanded ? '' : 'line-clamp-2'
                                }`}
                              >
                                {item.description}
                              </p>

                              {nutritionText && (
                                <div className="mt-2 inline-flex items-center gap-1 rounded-lg border border-white/8 bg-black/25 px-2 py-0.5 font-mono text-[10.5px] text-moon-muted">
                                  <Flame className="h-3 w-3 shrink-0 text-amber-300" />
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
                                <div className="mt-3 border-t border-white/8 pt-3">
                                  {item.imageUrl && (
                                    <div className="mb-2.5 h-44 w-full overflow-hidden rounded-xl border border-white/10 bg-[#0A0A10]">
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
                                          className="rounded-xl border border-white/8 bg-black/30 px-2 py-1.5"
                                        >
                                          <div className="text-[10px] text-moon-subtle">{cell.label}</div>
                                          <div className="font-mono text-xs font-bold text-white">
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
                      <p className="py-6 text-center text-sm text-moon-muted">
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
                      color: venue.accentColor,
                    }}
                  >
                    <Wifi className="h-6 w-6" />
                  </div>
                  <h2 className="font-display text-xl font-bold text-white">Гостевой Wi-Fi</h2>
                  <p className="mt-1 text-xs text-moon-muted">
                    Скопируйте пароль или наведите камеру на QR-код
                  </p>

                  <div className="mt-5 flex justify-center">
                    <QrCodeDisplay value={wifiQr} size={168} label={`QR код Wi-Fi ${venue.wifi.ssid}`} />
                  </div>

                  <div className="mt-5 space-y-2.5 text-left">
                    <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3">
                      <div>
                        <div className="text-[11px] uppercase tracking-wider text-moon-subtle">
                          Сеть (SSID)
                        </div>
                        <div className="font-mono text-sm font-semibold text-white">
                          {venue.wifi.ssid}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => copyValue(venue.wifi.ssid, 'Имя сети', 'ssid')}
                        className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/8 text-moon-muted hover:text-white"
                        aria-label="Скопировать имя сети"
                      >
                        {copiedKey === 'ssid' ? (
                          <Check className="h-4 w-4 text-emerald-400" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </button>
                    </div>

                    <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3">
                      <div>
                        <div className="text-[11px] uppercase tracking-wider text-moon-subtle">
                          Пароль
                        </div>
                        <div className="font-mono text-base font-semibold text-white">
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
                        color: venue.accentColor,
                      }}
                    >
                      <Heart className="h-6 w-6" />
                    </div>
                    <h2 className="font-display text-xl font-bold text-white">
                      Оставить чаевые
                    </h2>
                    <p className="mt-1 text-xs text-moon-muted">{venue.tips.recipientName}</p>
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
                                  color: venue.accentColor,
                                }
                              : {
                                  backgroundColor: 'rgba(255,255,255,0.03)',
                                  borderColor: 'rgba(255,255,255,0.09)',
                                  color: '#E5E5ED',
                                }
                          }
                        >
                          {amount}
                        </motion.button>
                      );
                    })}
                  </div>

                  <div className="mt-4 rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                    <div className="text-[11px] uppercase tracking-wider text-moon-subtle">
                      {venue.tips.bankLabel}
                    </div>
                    <div className="mt-1 flex items-center justify-between gap-2">
                      <span className="font-mono text-base font-bold text-white">
                        {venue.tips.cardOrPhone}
                      </span>
                      <span
                        className="rounded-lg px-2 py-0.5 font-mono text-xs font-semibold"
                        style={{
                          backgroundColor: hexToRgba(venue.accentColor, 0.14),
                          color: venue.accentColor,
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
                  <h2 className="font-display text-xl font-bold text-white">
                    Как вам у нас сегодня?
                  </h2>
                  <p className="mt-1 text-xs text-moon-muted">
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
                              color: active ? '#F59E0B' : '#3A3A4A',
                              fill: active ? '#F59E0B' : 'transparent',
                            }}
                          />
                        </motion.button>
                      );
                    })}
                  </div>

                  <p className="mb-4 text-xs text-moon-muted">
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
                        className="flex min-h-[52px] items-center justify-between rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/[0.08]"
                      >
                        <div className="flex items-center gap-2.5">
                          <span>{platform.label}</span>
                          <span className="rounded-md bg-white/8 px-2 py-0.5 text-[10px] text-moon-muted">
                            {platform.tag}
                          </span>
                        </div>
                        <ExternalLink className="h-4 w-4 text-moon-muted" />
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
                      color: venue.accentColor,
                    }}
                  >
                    <QrCode className="h-6 w-6" />
                  </div>
                  <h2 className="font-display text-xl font-bold text-white">
                    NFC-карта № {card.serial}
                  </h2>
                  <p className="mt-1 text-xs text-moon-muted">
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
                    className="mt-4 w-full select-none rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 font-mono text-[11px] text-moon-muted transition-colors hover:border-white/25 hover:text-white break-all"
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
