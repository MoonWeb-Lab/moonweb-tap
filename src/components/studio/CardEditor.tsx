import { useState } from 'react';
import { LayoutGroup, motion } from 'framer-motion';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Check,
  Copy,
  ImagePlus,
  Nfc,
  Palette,
  Plus,
  Sparkles,
  Star,
  Trash2,
  Wifi,
  X,
} from 'lucide-react';
import { COLOR_SWATCHES, NICHE_PRESETS } from '../../data/presets';
import { getContrastText, hexToRgba } from '../../lib/color';
import { resizeImageFile } from '../../lib/image';
import { buildCardShareUrl, computeInitials } from '../../lib/storage';
import { transitions } from '../../lib/transitions';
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
import { DishEditorList } from './DishEditorList';

interface CardEditorProps {
  venue: VenueProfile;
  boundCards: PhysicalCard[];
  onUpdateVenue: (updated: VenueProfile) => void;
  onUpdateCardLabel: (cardId: string, label: string) => void;
  onIssueBatchCards: (venueId: string, count: number) => void;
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
  'wifi',
  'tips',
  'booking',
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
  onUpdateVenue,
  onUpdateCardLabel,
  onIssueBatchCards,
  onOpenFullPreview,
  onNotify,
}: CardEditorProps) {
  const [mobileTab, setMobileTab] = useState<'edit' | 'preview'>('edit');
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
    onUpdateVenue({
      ...venue,
      niche,
      accentColor: preset.defaultAccent,
      surface: preset.defaultSurface,
      statusLabel: preset.defaultStatus,
      menuTitle: preset.defaultMenuTitle,
      showNutrition: preset.defaultShowNutrition,
      blocks: preset.sampleBlocks.map((b, i) => ({
        ...b,
        id: `preset-${niche}-${i}-${Date.now()}`,
      })),
      menuItems: preset.sampleMenu.map((m, i) => ({
        ...m,
        id: `preset-m-${niche}-${i}-${Date.now()}`,
      })),
    });
    onNotify(`Применён шаблон: ${preset.label}`);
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
      title: meta.label,
      subtitle: 'Нажмите для перехода',
      menuMode: kind === 'menu' ? 'builtin' : undefined,
      url: LINK_BLOCK_KINDS.includes(kind) ? 'https://t.me/moonweb_lab' : undefined,
      enabled: true,
    };
    patchVenue({ blocks: [...venue.blocks, newBlock] });
    onNotify(`Кнопка «${meta.label}» добавлена`);
  };

  const removeBlock = (id: string) => {
    patchVenue({ blocks: venue.blocks.filter((b) => b.id !== id) });
  };

  const copyCardUrl = async (slug: string) => {
    const url = buildCardShareUrl(slug, true);
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Ignore clipboard failures
    }
    onNotify(`Ссылка гостя #${slug} скопирована`);
  };

  return (
    <div className="min-h-dvh bg-[#08080C] px-4 pb-32 pt-safe text-moon-text sm:px-6 sm:pt-6">
      <div className="mx-auto max-w-6xl">
        {/* Top Studio Bar */}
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
                  Обновит {boundCards.length} карт(ы) сразу
                </span>
              </div>
              <p className="text-[11px] text-moon-muted">
                Все изменения мгновенно применяются ко всем NFC-картам этого заведения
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

        {/* Mobile Mode Switcher */}
        <div className="sticky top-2 z-40 mt-4 flex justify-center lg:hidden">
          <LayoutGroup id="editor-mobile-tabs">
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
                        layoutId="editorTabPill"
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
            {/* Step 1: Niche & Colors */}
            <section className="rounded-[22px] border border-white/10 bg-[#12121A] p-4">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-amber-300" />
                <h2 className="font-display text-sm font-bold text-white">
                  1. Шаблон ниши и палитра
                </h2>
              </div>
              <p className="mt-1 text-xs text-moon-muted">
                Выберите сферу бизнеса — кнопки, иконки и цвета подставятся автоматически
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

            {/* Step 2: Venue Info & Logo Upload */}
            <section className="rounded-[22px] border border-white/10 bg-[#12121A] p-4">
              <h2 className="font-display text-sm font-bold text-white">
                2. Карточка заведения и логотип
              </h2>

              <div className="mt-3 flex flex-wrap items-center gap-3 rounded-2xl border border-white/8 bg-[#0B0B10] p-3">
                <div
                  className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/15 font-display text-lg font-extrabold"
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
                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-white/10 px-3 py-2 text-xs font-semibold text-white hover:bg-white/15">
                    <ImagePlus className="h-3.5 w-3.5" />
                    <span>Загрузить логотип</span>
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
                      className="inline-flex items-center gap-1 rounded-xl border border-white/10 px-2.5 py-2 text-xs text-moon-muted hover:text-white"
                    >
                      <X className="h-3.5 w-3.5" />
                      <span>Убрать</span>
                    </button>
                  )}
                </div>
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

            {/* Step 3: Action Buttons + Menu Mode Switcher + URLs */}
            <section className="rounded-[22px] border border-white/10 bg-[#12121A] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-sm font-bold text-white">
                  3. Кнопки и ссылки ({venue.blocks.length})
                </h2>
                <span className="text-[11px] text-moon-muted">
                  Звёздочка — главная акцентная кнопка
                </span>
              </div>

              <div className="mt-3 space-y-2.5">
                {venue.blocks.map((block, index) => {
                  const Icon = BLOCK_META[block.kind].icon;
                  const isLinkKind = LINK_BLOCK_KINDS.includes(block.kind);
                  const isExternalMenu = block.kind === 'menu' && block.menuMode === 'external';

                  return (
                    <motion.div
                      key={block.id}
                      layout
                      transition={transitions.springSnappy}
                      className="rounded-2xl border border-white/8 bg-[#0B0B10] p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={block.enabled}
                            onChange={(e) =>
                              updateBlock(block.id, { enabled: e.target.checked })
                            }
                            className="h-4 w-4 accent-amber-400"
                            aria-label={`Включить кнопку ${block.title}`}
                          />
                          <Icon className="h-4 w-4 text-moon-muted" />
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-moon-subtle">
                            {BLOCK_META[block.kind].label}
                          </span>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() =>
                              updateBlock(block.id, { highlight: !block.highlight })
                            }
                            title="Выделить главным цветом"
                            className={`flex h-7 w-7 items-center justify-center rounded-lg transition-colors ${
                              block.highlight
                                ? 'bg-amber-400/20 text-amber-300'
                                : 'text-moon-subtle hover:bg-white/5 hover:text-white'
                            }`}
                          >
                            <Star
                              className="h-3.5 w-3.5"
                              fill={block.highlight ? 'currentColor' : 'none'}
                            />
                          </button>
                          <button
                            type="button"
                            disabled={index === 0}
                            onClick={() => moveBlock(index, -1)}
                            aria-label="Поднять выше"
                            className="flex h-7 w-7 items-center justify-center rounded-lg text-moon-muted hover:bg-white/5 hover:text-white disabled:opacity-25"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={index === venue.blocks.length - 1}
                            onClick={() => moveBlock(index, 1)}
                            aria-label="Опустить ниже"
                            className="flex h-7 w-7 items-center justify-center rounded-lg text-moon-muted hover:bg-white/5 hover:text-white disabled:opacity-25"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeBlock(block.id)}
                            aria-label="Удалить кнопку"
                            className="flex h-7 w-7 items-center justify-center rounded-lg text-moon-subtle hover:bg-red-500/15 hover:text-red-300"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                        <input
                          type="text"
                          value={block.title}
                          placeholder="Название кнопки"
                          onChange={(e) => updateBlock(block.id, { title: e.target.value })}
                          className="rounded-xl border border-white/8 bg-[#12121A] px-3 py-2 text-xs font-medium text-white outline-none focus:border-white/25"
                        />
                        <input
                          type="text"
                          value={block.subtitle || ''}
                          placeholder="Подпись под кнопкой"
                          onChange={(e) =>
                            updateBlock(block.id, { subtitle: e.target.value })
                          }
                          className="rounded-xl border border-white/8 bg-[#12121A] px-3 py-2 text-xs text-moon-muted outline-none focus:border-white/25"
                        />
                      </div>

                      {/* Menu Mode Switcher (Built-in vs External Menu URL) */}
                      {block.kind === 'menu' && (
                        <div className="mt-2.5 space-y-2 rounded-xl border border-white/8 bg-[#12121A] p-2.5">
                          <div className="grid grid-cols-2 gap-1.5">
                            {[
                              { mode: 'builtin' as const, label: 'Встроенное меню' },
                              { mode: 'external' as const, label: 'Ссылка на своё меню' },
                            ].map((opt) => {
                              const active = (block.menuMode || 'builtin') === opt.mode;
                              return (
                                <button
                                  key={opt.mode}
                                  type="button"
                                  onClick={() => updateBlock(block.id, { menuMode: opt.mode })}
                                  className="rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition-all"
                                  style={
                                    active
                                      ? {
                                          backgroundColor: hexToRgba(venue.accentColor, 0.16),
                                          borderColor: venue.accentColor,
                                          color: venue.accentColor,
                                        }
                                      : {
                                          borderColor: 'rgba(255,255,255,0.08)',
                                          color: '#9C9CAE',
                                        }
                                  }
                                >
                                  {opt.label}
                                </button>
                              );
                            })}
                          </div>
                          {isExternalMenu && (
                            <input
                              type="url"
                              value={block.url || ''}
                              placeholder="https://site.ru/menu (ссылка на меню заведения)"
                              onChange={(e) => updateBlock(block.id, { url: e.target.value })}
                              className="w-full rounded-lg border border-white/10 bg-[#0B0B10] px-2.5 py-1.5 font-mono text-[11px] text-white outline-none focus:border-white/25"
                            />
                          )}
                        </div>
                      )}

                      {/* Direct URL Input for Link Blocks */}
                      {isLinkKind && (
                        <input
                          type="url"
                          value={block.url || ''}
                          placeholder="Ссылка (https://...)"
                          onChange={(e) => updateBlock(block.id, { url: e.target.value })}
                          className="mt-2 w-full rounded-xl border border-white/8 bg-[#12121A] px-3 py-1.5 font-mono text-[11px] text-sky-300 outline-none focus:border-white/25"
                        />
                      )}
                    </motion.div>
                  );
                })}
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
                      <span>{BLOCK_META[kind].label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* Step 4: Rich Built-in Menu (Photos, Weight, KBJU) */}
            <DishEditorList
              menuTitle={venue.menuTitle}
              showNutrition={venue.showNutrition}
              items={venue.menuItems}
              accentColor={venue.accentColor}
              onChangeMenuTitle={(menuTitle) => patchVenue({ menuTitle })}
              onToggleShowNutrition={(showNutrition) => patchVenue({ showNutrition })}
              onChangeItems={(menuItems) => patchVenue({ menuItems })}
              onNotify={onNotify}
            />

            {/* Step 5: Wi-Fi & Tips */}
            <section className="rounded-[22px] border border-white/10 bg-[#12121A] p-4">
              <div className="flex items-center gap-2">
                <Wifi className="h-4 w-4 text-sky-400" />
                <h2 className="font-display text-sm font-bold text-white">
                  5. Wi-Fi, чаевые и ссылки отзывов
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

            {/* Step 6: Multi-Card Manager for this Venue (1 -> 10 cards!) */}
            <section className="rounded-[22px] border border-white/10 bg-[#12121A] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Nfc className="h-4 w-4" style={{ color: venue.accentColor }} />
                  <h2 className="font-display text-sm font-bold text-white">
                    6. NFC-карты заведения ({boundCards.length} шт.)
                  </h2>
                </div>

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
              </div>

              <p className="mt-1.5 text-xs text-moon-muted">
                Если заведению нужно 10 карт (на каждый столик), нажмите «+10 карт» — все они
                подтянутся к этому профилю, но каждая считает свои касания отдельно.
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
