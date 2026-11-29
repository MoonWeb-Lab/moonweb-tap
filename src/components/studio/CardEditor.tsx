import { useState } from 'react';
import { LayoutGroup, motion } from 'framer-motion';
import {
  ArrowUpRight,
  Check,
  Copy,
  ImagePlus,
  KeyRound,
  Nfc,
  Palette,
  Plus,
  RefreshCw,
  Sparkles,
  Wifi,
  X,
} from 'lucide-react';
import { COLOR_SWATCHES, DEMO_COVERS, NICHE_PRESETS } from '../../data/presets';
import { copyTextToClipboard } from '../../lib/clipboard';
import { getContrastText, hexToRgba } from '../../lib/color';
import { resizeImageFile } from '../../lib/image';
import {
  buildCardShareUrl,
  buildOwnerPortalUrl,
  computeInitials,
} from '../../lib/storage';
import {
  ActionBlock,
  BlockKind,
  NicheKey,
  PhysicalCard,
  SurfaceTheme,
  VenueProfile,
} from '../../types/card';
import { PublicCardView } from '../card/PublicCardView';
import { BLOCK_META } from '../ui/BlockIcon';
import { MoonLogo } from '../ui/MoonLogo';
import { ActionButtonEditor } from './ActionButtonEditor';
import { DishEditorList } from './DishEditorList';
import { NfcLinkBox } from './NfcLinkBox';

interface CardEditorProps {
  venue: VenueProfile;
  boundCards: PhysicalCard[];
  isOwnerMode?: boolean;
  onUpdateVenue: (updated: VenueProfile) => void;
  onUpdateCardLabel: (cardId: string, label: string) => void;
  onIssueBatchCards: (venueId: string, count: number) => void;
  onRotateOwnerToken?: (venueId: string) => void;
  onOpenOwnerPortal?: (ownerToken: string) => void;
  onOpenFullPreview: (cardSlug: string) => void;
  onNotify: (msg: string) => void;
}

const SURFACE_OPTIONS: { key: SurfaceTheme; label: string; color: string }[] = [
  { key: 'obsidian', label: 'Обсидиан', color: '#08080C' },
  { key: 'espresso', label: 'Эспрессо', color: '#140F0B' },
  { key: 'midnight', label: 'Полночь', color: '#0A1020' },
];

const ADDABLE_KINDS: BlockKind[] = [
  'review',
  'menu',
  'booking',
  'wifi',
  'tips',
  'instagram',
  'telegram',
  'whatsapp',
  'map',
  'website',
];

const LINK_BLOCK_KINDS: BlockKind[] = [
  'booking',
  'instagram',
  'telegram',
  'whatsapp',
  'map',
  'website',
];

export function CardEditor({
  venue,
  boundCards,
  isOwnerMode = false,
  onUpdateVenue,
  onUpdateCardLabel,
  onIssueBatchCards,
  onRotateOwnerToken,
  onOpenOwnerPortal,
  onOpenFullPreview,
  onNotify,
}: CardEditorProps) {
  const [mobileTab, setMobileTab] = useState<'edit' | 'preview'>('edit');
  const [expandedBlockId, setExpandedBlockId] = useState<string | null>(
    venue.blocks[0]?.id || null
  );

  const nichePreset = NICHE_PRESETS[venue.niche];
  const nicheEditor = nichePreset.editor;

  const primaryCard: PhysicalCard = boundCards[0] || {
    id: 'preview-card',
    serial: '0001',
    slug: '0001',
    venueId: venue.id,
    label: 'Предпросмотр',
    taps: 0,
  };

  const patchVenue = (patch: Partial<VenueProfile>) => {
    onUpdateVenue({ ...venue, ...patch });
  };

  const applyNichePreset = (niche: NicheKey) => {
    const preset = NICHE_PRESETS[niche];
    const newBlocks = preset.sampleBlocks.map((b, i) => ({
      ...b,
      id: `preset-${niche}-${i}-${Date.now()}`,
    }));
    onUpdateVenue({
      ...venue,
      niche,
      coverUrl: venue.coverUrl?.startsWith('data:image/svg')
        ? DEMO_COVERS[niche]
        : venue.coverUrl || DEMO_COVERS[niche],
      accentColor: preset.defaultAccent,
      surface: preset.defaultSurface,
      statusLabel: preset.defaultStatus,
      menuTitle: preset.defaultMenuTitle,
      showNutrition: preset.defaultShowNutrition,
      blocks: newBlocks,
      menuItems: preset.sampleMenu.map((m, i) => ({
        ...m,
        id: `preset-m-${niche}-${i}-${Date.now()}`,
      })),
    });
    setExpandedBlockId(newBlocks[0]?.id || null);
    onNotify(`Настроена ниша: ${preset.label}`);
  };

  const handleLogoUpload = async (file: File | undefined) => {
    if (!file) return;
    try {
      const dataUrl = await resizeImageFile(file, 256);
      patchVenue({ logoUrl: dataUrl });
      onNotify('Логотип обновлён');
    } catch {
      onNotify('Не удалось загрузить логотип');
    }
  };

  const handleCoverUpload = async (file: File | undefined) => {
    if (!file) return;
    try {
      const dataUrl = await resizeImageFile(file, 900);
      patchVenue({ coverUrl: dataUrl });
      onNotify('Обложка шапки обновлена');
    } catch {
      onNotify('Не удалось загрузить обложку');
    }
  };

  const moveBlock = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= venue.blocks.length) return;
    const next = [...venue.blocks];
    const [removed] = next.splice(index, 1);
    next.splice(target, 0, removed);
    patchVenue({ blocks: next });
  };

  const updateBlock = (id: string, patch: Partial<ActionBlock>) => {
    patchVenue({
      blocks: venue.blocks.map((b) => (b.id === id ? { ...b, ...patch } : b)),
    });
  };

  const addBlock = (kind: BlockKind) => {
    const meta = BLOCK_META[kind];
    const newBlock: ActionBlock = {
      id: `blk-${Date.now()}`,
      kind,
      title: kind === 'menu' ? nicheEditor.builtinMenuLabel : meta.label,
      subtitle: 'Нажмите для перехода',
      menuMode: kind === 'menu' ? 'builtin' : undefined,
      url: LINK_BLOCK_KINDS.includes(kind) ? 'https://t.me/moonweb_lab' : undefined,
      enabled: true,
    };
    patchVenue({ blocks: [...venue.blocks, newBlock] });
    setExpandedBlockId(newBlock.id);
    onNotify(`Кнопка «${newBlock.title}» добавлена — настройте её ниже`);
  };

  const removeBlock = (id: string) => {
    patchVenue({ blocks: venue.blocks.filter((b) => b.id !== id) });
    if (expandedBlockId === id) setExpandedBlockId(null);
  };

  const copyCardUrl = async (slug: string) => {
    const url = buildCardShareUrl(slug, true);
    await copyTextToClipboard(url);
    onNotify(`Ссылка гостя #${slug} скопирована`);
  };

  const ownerPortalUrl = buildOwnerPortalUrl(venue.ownerToken);

  const copyOwnerAccess = async () => {
    await copyTextToClipboard(ownerPortalUrl);
    onNotify(`Ссылка кабинета владельца для «${venue.name}» скопирована`);
  };

  return (
    <div
      className={`${
        isOwnerMode ? 'pb-28 pt-2' : 'min-h-dvh bg-[#08080C] px-4 pb-32 pt-safe sm:px-6 sm:pt-6'
      } text-moon-text`}
    >
      <div className="mx-auto max-w-6xl">
        {/* Top Studio Bar (Superadmin mode only; OwnerPortal renders its own header) */}
        {!isOwnerMode && (
          <header className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="flex items-center gap-2.5">
              <MoonLogo size={32} accent={venue.accentColor} />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-display text-base font-extrabold text-white sm:text-lg">
                    Настройка: {venue.name}
                  </h1>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                    <Check className="h-3 w-3" />
                    Ниша: {nichePreset.shortLabel}
                  </span>
                </div>
                <p className="text-[11px] text-moon-muted">
                  Изменения обновляют сразу {boundCards.length} привязанных NFC-карт
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onOpenFullPreview(primaryCard.slug)}
              className="flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold text-[#09090D]"
              style={{ backgroundColor: venue.accentColor }}
            >
              <span>Открыть визитку</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </header>
        )}

        {/* Mobile Mode Switcher */}
        <div className="sticky top-2 z-40 mt-4 flex justify-center lg:hidden">
          <LayoutGroup id={`editor-mobile-tabs-${isOwnerMode ? 'owner' : 'admin'}`}>
            <div className="inline-flex rounded-full border border-white/12 bg-[#12121A]/95 p-1 shadow-dock backdrop-blur-xl">
              {[
                { key: 'edit' as const, label: 'Редактор' },
                { key: 'preview' as const, label: 'Живой вид' },
              ].map((t) => {
                const isActive = mobileTab === t.key;
                return (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setMobileTab(t.key)}
                    className="relative rounded-full px-5 py-2 text-xs font-bold transition-colors duration-150"
                    style={{
                      color: isActive ? getContrastText(venue.accentColor) : '#D2D2DF',
                    }}
                  >
                    {isActive && (
                      <motion.span
                        layoutId={`editorTabPill-${isOwnerMode ? 'owner' : 'admin'}`}
                        transition={{ type: 'tween', duration: 0.18, ease: 'easeOut' }}
                        className="absolute inset-0 rounded-full"
                        style={{ backgroundColor: venue.accentColor }}
                      />
                    )}
                    <span className="relative z-10">{t.label}</span>
                  </button>
                );
              })}
            </div>
          </LayoutGroup>
        </div>

        {/* Main Split Layout */}
        <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_410px] lg:items-start">
          {/* Left Column */}
          <div className={`min-w-0 space-y-4 ${mobileTab === 'preview' ? 'hidden lg:block' : 'block'}`}>
            {/* Instant NFC Link Copy Box */}
            <NfcLinkBox
              venueName={venue.name}
              accentColor={venue.accentColor}
              boundCards={boundCards}
              isOwnerMode={isOwnerMode}
              onCreateFirstCard={() => onIssueBatchCards(venue.id, 1)}
              onNotify={onNotify}
            />

            {/* Owner Portal Access Box (Superadmin only) */}
            {!isOwnerMode && (
              <section className="rounded-[22px] border border-emerald-400/25 bg-[#111516] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-400/15 text-emerald-300">
                      <KeyRound className="h-4 w-4" />
                    </div>
                    <div>
                      <h2 className="font-display text-sm font-bold text-white">
                        Доступ в личный кабинет владельца
                      </h2>
                      <p className="text-[11px] text-moon-muted">
                        По этой ссылке владелец видит только «{venue.name}» и свои карты — без
                        других заведений
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
                  <button
                    type="button"
                    onClick={copyOwnerAccess}
                    data-testid="owner-portal-url-box"
                    className="min-w-0 flex-1 select-none overflow-hidden rounded-xl border border-white/10 bg-[#090B0C] px-3 py-2.5 text-left font-mono text-[11px] text-emerald-200 transition-colors hover:border-emerald-400/40 break-all"
                  >
                    {ownerPortalUrl}
                  </button>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={copyOwnerAccess}
                      className="flex min-h-[38px] items-center gap-1.5 rounded-xl bg-emerald-400 px-3 py-2 text-xs font-bold text-[#09090D]"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      <span>Скопировать доступ</span>
                    </button>
                    {onOpenOwnerPortal && (
                      <button
                        type="button"
                        onClick={() => onOpenOwnerPortal(venue.ownerToken)}
                        className="flex min-h-[38px] items-center gap-1 rounded-xl border border-white/12 bg-white/[0.05] px-3 py-2 text-xs font-semibold text-white hover:bg-white/10"
                      >
                        <span>Открыть</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    )}
                    {onRotateOwnerToken && (
                      <button
                        type="button"
                        onClick={() => onRotateOwnerToken(venue.id)}
                        title="Сменить секретную ссылку (отозвать старую)"
                        aria-label="Сменить ключ доступа владельца"
                        className="flex min-h-[38px] items-center gap-1 rounded-xl border border-white/12 bg-white/[0.04] px-2.5 py-2 text-xs text-moon-muted hover:text-white"
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </section>
            )}

            {/* Step 1: Niche & Colors */}
            <section className="rounded-[22px] border border-white/10 bg-[#12121A] p-4">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-amber-300" />
                <h2 className="font-display text-sm font-bold text-white">
                  1. Ниша бизнеса и стиль
                </h2>
              </div>
              <p className="mt-1 text-xs text-moon-muted">
                Под выбранную нишу сразу перестраиваются все блоки, кнопки и редактор прайса/меню
              </p>

              <div className="mt-3 flex flex-wrap gap-2">
                {(Object.keys(NICHE_PRESETS) as NicheKey[]).map((key) => {
                  const preset = NICHE_PRESETS[key];
                  const active = venue.niche === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => applyNichePreset(key)}
                      className="rounded-xl border px-3 py-2 text-xs font-semibold transition-all"
                      style={
                        active
                          ? {
                              backgroundColor: hexToRgba(venue.accentColor, 0.16),
                              borderColor: venue.accentColor,
                              color: venue.accentColor,
                            }
                          : {
                              backgroundColor: 'rgba(255,255,255,0.03)',
                              borderColor: 'rgba(255,255,255,0.09)',
                              color: '#C7C7D4',
                            }
                      }
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2.5 border-t border-white/8 pt-3.5">
                <Palette className="h-4 w-4 text-sky-400" />
                {COLOR_SWATCHES.map((sw) => {
                  const selected = venue.accentColor.toLowerCase() === sw.hex.toLowerCase();
                  return (
                    <button
                      key={sw.id}
                      type="button"
                      onClick={() => patchVenue({ accentColor: sw.hex })}
                      title={sw.name}
                      aria-label={sw.name}
                      className="relative flex h-8 w-8 items-center justify-center rounded-full border-2 transition-transform hover:scale-105"
                      style={{
                        backgroundColor: sw.hex,
                        borderColor: selected ? '#FFFFFF' : 'transparent',
                      }}
                    >
                      {selected && <Check className="h-3.5 w-3.5 text-[#09090D]" />}
                    </button>
                  );
                })}

                <label className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-xs text-moon-muted">
                  <input
                    type="color"
                    value={venue.accentColor}
                    onChange={(e) => patchVenue({ accentColor: e.target.value })}
                    className="h-5 w-5 cursor-pointer border-0 bg-transparent p-0"
                    aria-label="Свой цвет акцента"
                  />
                  <span className="font-mono text-[11px] uppercase">{venue.accentColor}</span>
                </label>
              </div>

              <div className="mt-3 grid grid-cols-3 gap-2">
                {SURFACE_OPTIONS.map((surf) => {
                  const active = venue.surface === surf.key;
                  return (
                    <button
                      key={surf.key}
                      type="button"
                      onClick={() => patchVenue({ surface: surf.key })}
                      className="flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition-all"
                      style={
                        active
                          ? {
                              borderColor: venue.accentColor,
                              backgroundColor: hexToRgba(venue.accentColor, 0.12),
                              color: '#FFFFFF',
                            }
                          : {
                              borderColor: 'rgba(255,255,255,0.08)',
                              backgroundColor: 'rgba(255,255,255,0.02)',
                              color: '#9E9EAD',
                            }
                      }
                    >
                      <span
                        className="h-3.5 w-3.5 rounded-full border border-white/25"
                        style={{ backgroundColor: surf.color }}
                      />
                      <span>{surf.label}</span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Step 2: Venue Info, Logo, Cover & Promo */}
            <section className="rounded-[22px] border border-white/10 bg-[#12121A] p-4">
              <h2 className="font-display text-sm font-bold text-white">
                2. Профиль, обложка и промо-бонус
              </h2>

              <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {/* Logo Upload */}
                <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-white/8 bg-[#0B0B10] p-3">
                  <div
                    className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/15 font-display text-base font-extrabold"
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
                  <div className="flex flex-wrap items-center gap-1.5">
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/15">
                      <ImagePlus className="h-3.5 w-3.5" />
                      <span>Логотип</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleLogoUpload(e.target.files?.[0])}
                        className="hidden"
                      />
                    </label>
                    {venue.logoUrl && (
                      <button
                        type="button"
                        onClick={() => patchVenue({ logoUrl: undefined })}
                        aria-label="Убрать логотип"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-white/10 text-moon-muted hover:text-white"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Cover Photo Upload */}
                <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-white/8 bg-[#0B0B10] p-3">
                  <div className="h-11 w-16 shrink-0 overflow-hidden rounded-xl border border-white/15 bg-[#12121A]">
                    <img
                      src={venue.coverUrl || DEMO_COVERS[venue.niche]}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/15">
                      <ImagePlus className="h-3.5 w-3.5" />
                      <span>Обложка</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleCoverUpload(e.target.files?.[0])}
                        className="hidden"
                      />
                    </label>
                    {venue.coverUrl && !venue.coverUrl.startsWith('data:image/svg') && (
                      <button
                        type="button"
                        onClick={() => patchVenue({ coverUrl: DEMO_COVERS[venue.niche] })}
                        aria-label="Сбросить обложку"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-white/10 text-moon-muted hover:text-white"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Promo Bonus Strip Toggle & Input */}
              <div className="mt-3 rounded-2xl border border-white/8 bg-[#0B0B10] p-3">
                <label className="flex cursor-pointer items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-white">
                    Промо-плашка под главной кнопкой
                  </span>
                  <input
                    type="checkbox"
                    checked={Boolean(venue.promoEnabled)}
                    onChange={(e) => patchVenue({ promoEnabled: e.target.checked })}
                    className="h-4 w-4 accent-amber-400"
                  />
                </label>
                {venue.promoEnabled && (
                  <input
                    type="text"
                    value={venue.promoText || ''}
                    placeholder="Напр. Комплимент к кофе за отзыв"
                    onChange={(e) => patchVenue({ promoText: e.target.value })}
                    className="mt-2 w-full rounded-xl border border-white/10 bg-[#12121A] px-3 py-2 text-xs text-white outline-none focus:border-amber-400/60"
                  />
                )}
              </div>

              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <label className="block sm:col-span-2">
                  <span className="text-[11px] font-medium text-moon-muted">Название заведения</span>
                  <input
                    type="text"
                    value={venue.name}
                    onChange={(e) =>
                      patchVenue({
                        name: e.target.value,
                        initials: computeInitials(e.target.value),
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-white/10 bg-[#0B0B10] px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400/60"
                  />
                </label>

                <label className="block sm:col-span-2">
                  <span className="text-[11px] font-medium text-moon-muted">Короткое описание</span>
                  <input
                    type="text"
                    value={venue.tagline}
                    onChange={(e) => patchVenue({ tagline: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-[#0B0B10] px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400/60"
                  />
                </label>

                <label className="block">
                  <span className="text-[11px] font-medium text-moon-muted">Статус сверху</span>
                  <input
                    type="text"
                    value={venue.statusLabel}
                    onChange={(e) => patchVenue({ statusLabel: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-[#0B0B10] px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400/60"
                  />
                </label>

                <label className="block">
                  <span className="text-[11px] font-medium text-moon-muted">Телефон</span>
                  <input
                    type="text"
                    value={venue.phone}
                    onChange={(e) => patchVenue({ phone: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-[#0B0B10] px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400/60"
                  />
                </label>

                <label className="block">
                  <span className="text-[11px] font-medium text-moon-muted">Адрес</span>
                  <input
                    type="text"
                    value={venue.address}
                    onChange={(e) => patchVenue({ address: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-[#0B0B10] px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400/60"
                  />
                </label>

                <label className="block">
                  <span className="text-[11px] font-medium text-moon-muted">График работы</span>
                  <input
                    type="text"
                    value={venue.hours}
                    onChange={(e) => patchVenue({ hours: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-[#0B0B10] px-3.5 py-2.5 text-sm text-white outline-none focus:border-amber-400/60"
                  />
                </label>
              </div>
            </section>

            {/* Step 3: Full Button Customization */}
            <section className="rounded-[22px] border border-white/10 bg-[#12121A] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-sm font-bold text-white">
                  3. Кнопки на странице ({venue.blocks.length})
                </h2>
                <span className="text-[11px] text-moon-muted">
                  Нажмите на кнопку — меняются тип, текст, бейдж и ссылка
                </span>
              </div>

              <div className="mt-3 space-y-2">
                {venue.blocks.map((block, index) => (
                  <ActionButtonEditor
                    key={block.id}
                    block={block}
                    index={index}
                    total={venue.blocks.length}
                    isExpanded={expandedBlockId === block.id}
                    venue={venue}
                    onToggleExpand={() =>
                      setExpandedBlockId((prev) => (prev === block.id ? null : block.id))
                    }
                    onUpdateBlock={(patch) => updateBlock(block.id, patch)}
                    onUpdateVenue={patchVenue}
                    onMove={(dir) => moveBlock(index, dir)}
                    onRemove={() => removeBlock(block.id)}
                  />
                ))}
              </div>

              <div className="mt-3 border-t border-white/8 pt-3">
                <div className="mb-2 text-[11px] font-medium text-moon-muted">
                  + Добавить кнопку:
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {ADDABLE_KINDS.map((kind) => (
                    <button
                      key={kind}
                      type="button"
                      onClick={() => addBlock(kind)}
                      className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-[11px] font-semibold text-moon-text hover:bg-white/10"
                    >
                      <Plus className="h-3 w-3" />
                      <span>
                        {kind === 'menu' ? nicheEditor.builtinMenuLabel : BLOCK_META[kind].label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* Step 4: Niche-Tailored Services / Menu / Catalog */}
            <DishEditorList
              niche={venue.niche}
              menuTitle={venue.menuTitle}
              showNutrition={venue.showNutrition}
              items={venue.menuItems}
              accentColor={venue.accentColor}
              onChangeMenuTitle={(menuTitle) => patchVenue({ menuTitle })}
              onToggleShowNutrition={(showNutrition) => patchVenue({ showNutrition })}
              onChangeItems={(menuItems) => patchVenue({ menuItems })}
              onNotify={onNotify}
            />

            {/* Step 5: Wi-Fi & Tips Quick Block */}
            <section className="rounded-[22px] border border-white/10 bg-[#12121A] p-4">
              <div className="flex items-center gap-2">
                <Wifi className="h-4 w-4 text-sky-400" />
                <h2 className="font-display text-sm font-bold text-white">
                  5. Wi-Fi и чаевые
                </h2>
              </div>

              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="text-[11px] font-medium text-moon-muted">Имя сети Wi-Fi</span>
                  <input
                    type="text"
                    value={venue.wifi.ssid}
                    onChange={(e) =>
                      patchVenue({ wifi: { ...venue.wifi, ssid: e.target.value } })
                    }
                    className="mt-1 w-full rounded-xl border border-white/10 bg-[#0B0B10] px-3.5 py-2 font-mono text-xs text-white outline-none"
                  />
                </label>
                <label className="block">
                  <span className="text-[11px] font-medium text-moon-muted">Пароль Wi-Fi</span>
                  <input
                    type="text"
                    value={venue.wifi.password}
                    onChange={(e) =>
                      patchVenue({ wifi: { ...venue.wifi, password: e.target.value } })
                    }
                    className="mt-1 w-full rounded-xl border border-white/10 bg-[#0B0B10] px-3.5 py-2 font-mono text-xs text-white outline-none"
                  />
                </label>
                <label className="block">
                  <span className="text-[11px] font-medium text-moon-muted">Получатель чаевых</span>
                  <input
                    type="text"
                    value={venue.tips.recipientName}
                    placeholder={nicheEditor.tipsRecipientPlaceholder}
                    onChange={(e) =>
                      patchVenue({ tips: { ...venue.tips, recipientName: e.target.value } })
                    }
                    className="mt-1 w-full rounded-xl border border-white/10 bg-[#0B0B10] px-3.5 py-2 text-xs text-white outline-none"
                  />
                </label>
                <label className="block">
                  <span className="text-[11px] font-medium text-moon-muted">Номер / карта чаевых</span>
                  <input
                    type="text"
                    value={venue.tips.cardOrPhone}
                    onChange={(e) =>
                      patchVenue({ tips: { ...venue.tips, cardOrPhone: e.target.value } })
                    }
                    className="mt-1 w-full rounded-xl border border-white/10 bg-[#0B0B10] px-3.5 py-2 font-mono text-xs text-white outline-none"
                  />
                </label>
              </div>
            </section>

            {/* Step 6: Cards of THIS venue only */}
            <section className="rounded-[22px] border border-white/10 bg-[#12121A] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Nfc className="h-4 w-4" style={{ color: venue.accentColor }} />
                  <h2 className="font-display text-sm font-bold text-white">
                    6. NFC-карты заведения ({boundCards.length} шт.)
                  </h2>
                </div>

                {!isOwnerMode && (
                  <div className="flex items-center gap-1.5">
                    {[1, 5, 10].map((cnt) => (
                      <button
                        key={cnt}
                        type="button"
                        onClick={() => onIssueBatchCards(venue.id, cnt)}
                        className="rounded-lg border border-white/12 bg-white/[0.05] px-2.5 py-1.5 text-[11px] font-bold text-white transition-colors hover:bg-white/15"
                      >
                        +{cnt} {cnt === 1 ? 'карта' : 'карт'}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <p className="mt-1.5 text-xs text-moon-muted">
                {isOwnerMode
                  ? 'Здесь только ваши карты: можно переименовать подписи столиков или скопировать ссылки. Для выпуска новых карт обратитесь в MoonWeb lab.'
                  : 'Если заведению нужно 10 карт (на каждый столик или рабочее место), нажмите «+10 карт» — все они обновятся из этого одного профиля.'}
              </p>

              <div className="mt-3 space-y-2">
                {boundCards.map((c) => (
                  <div
                    key={c.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/8 bg-[#0B0B10] px-3 py-2"
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-2">
                      <span
                        className="shrink-0 rounded-md px-2 py-0.5 font-mono text-[11px] font-bold"
                        style={{
                          backgroundColor: hexToRgba(venue.accentColor, 0.14),
                          color: venue.accentColor,
                        }}
                      >
                        #{c.serial}
                      </span>
                      <input
                        type="text"
                        value={c.label}
                        onChange={(e) => onUpdateCardLabel(c.id, e.target.value)}
                        className="min-w-0 flex-1 bg-transparent text-xs font-medium text-white outline-none focus:underline"
                        aria-label={`Метка карты ${c.serial}`}
                      />
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] text-moon-muted">
                        {c.taps} тап.
                      </span>
                      <button
                        type="button"
                        onClick={() => copyCardUrl(c.slug)}
                        aria-label={`Скопировать ссылку карты ${c.serial}`}
                        className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/5 text-sky-300 hover:bg-white/12"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenFullPreview(c.slug)}
                        aria-label={`Открыть карту ${c.serial}`}
                        className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/5 text-white hover:bg-white/12"
                      >
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Right Column: Live Mobile Preview */}
          <div
            className={`min-w-0 ${
              mobileTab === 'preview' ? 'block' : 'hidden lg:block'
            } lg:sticky lg:top-6`}
          >
            <div
              data-testid="editor-preview-frame"
              className="mx-auto w-full max-w-[410px] overflow-hidden rounded-2xl border border-white/10 bg-[#08080C] shadow-dock lg:rounded-[36px] lg:border-[6px] lg:border-[#1F1F2B]"
            >
              <div className="hidden items-center justify-center bg-[#08080C] pb-1.5 pt-2.5 lg:flex">
                <div className="h-4 w-24 rounded-full bg-[#171722]" aria-hidden="true" />
              </div>

              <div className="no-scrollbar lg:max-h-[76dvh] lg:overflow-y-auto">
                <PublicCardView
                  venue={venue}
                  card={primaryCard}
                  onNotify={onNotify}
                  embeddedPreview
                  guestLock
                />
              </div>
            </div>
            <p className="mt-2.5 hidden text-center font-mono text-[11px] text-moon-subtle lg:block">
              Живой предпросмотр • #/c/{primaryCard.slug}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
