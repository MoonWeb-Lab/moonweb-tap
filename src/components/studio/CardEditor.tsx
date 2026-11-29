import { useState } from 'react';
import { LayoutGroup, motion } from 'framer-motion';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Check,
  Palette,
  Plus,
  Sparkles,
  Star,
  Trash2,
  UtensilsCrossed,
  Wifi,
} from 'lucide-react';
import { COLOR_SWATCHES, NICHE_PRESETS } from '../../data/presets';
import { getContrastText, hexToRgba } from '../../lib/color';
import { computeInitials } from '../../lib/storage';
import { transitions } from '../../lib/transitions';
import {
  ActionBlock,
  BlockKind,
  MenuItem,
  NicheKey,
  SurfaceTheme,
  VenueCard,
} from '../../types/card';
import { PublicCardView } from '../card/PublicCardView';
import { BLOCK_META } from '../ui/BlockIcon';
import { MoonLogo } from '../ui/MoonLogo';

interface CardEditorProps {
  card: VenueCard;
  onUpdateCard: (updated: VenueCard) => void;
  onOpenFullPreview: (slug: string) => void;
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

export function CardEditor({
  card,
  onUpdateCard,
  onOpenFullPreview,
  onNotify,
}: CardEditorProps) {
  const [mobileTab, setMobileTab] = useState<'edit' | 'preview'>('edit');
  const [newMenuName, setNewMenuName] = useState('');
  const [newMenuPrice, setNewMenuPrice] = useState('');

  const patchCard = (patch: Partial<VenueCard>) => {
    onUpdateCard({
      ...card,
      configured: true,
      ...patch,
    });
  };

  const applyNichePreset = (niche: NicheKey) => {
    const preset = NICHE_PRESETS[niche];
    onUpdateCard({
      ...card,
      configured: true,
      niche,
      accentColor: preset.defaultAccent,
      surface: preset.defaultSurface,
      statusLabel: preset.defaultStatus,
      menuTitle: preset.defaultMenuTitle,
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

  const moveBlock = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= card.blocks.length) return;
    const next = [...card.blocks];
    const [removed] = next.splice(index, 1);
    next.splice(target, 0, removed);
    patchCard({ blocks: next });
  };

  const updateBlock = (id: string, patch: Partial<ActionBlock>) => {
    patchCard({
      blocks: card.blocks.map((b) => (b.id === id ? { ...b, ...patch } : b)),
    });
  };

  const addBlock = (kind: BlockKind) => {
    const meta = BLOCK_META[kind];
    const newBlock: ActionBlock = {
      id: `blk-${Date.now()}`,
      kind,
      title: meta.label,
      subtitle: 'Нажмите для перехода',
      url: ['instagram', 'telegram', 'whatsapp', 'booking', 'map', 'website'].includes(kind)
        ? 'https://t.me'
        : undefined,
      enabled: true,
    };
    patchCard({ blocks: [...card.blocks, newBlock] });
    onNotify(`Кнопка «${meta.label}» добавлена`);
  };

  const removeBlock = (id: string) => {
    patchCard({ blocks: card.blocks.filter((b) => b.id !== id) });
  };

  const addMenuItem = () => {
    if (!newMenuName.trim()) return;
    const item: MenuItem = {
      id: `mi-${Date.now()}`,
      category: 'Новинки',
      name: newMenuName.trim(),
      description: 'Добавлено в демо-конструкторе',
      price: newMenuPrice.trim() || '12 BYN',
      popular: true,
    };
    patchCard({ menuItems: [item, ...card.menuItems] });
    setNewMenuName('');
    setNewMenuPrice('');
    onNotify('Позиция добавлена в меню');
  };

  const removeMenuItem = (id: string) => {
    patchCard({ menuItems: card.menuItems.filter((m) => m.id !== id) });
  };

  return (
    <div className="min-h-dvh bg-[#08080C] px-4 pb-32 pt-safe text-moon-text sm:px-6 sm:pt-6">
      <div className="mx-auto max-w-6xl">
        {/* Top Studio Bar */}
        <header className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <div className="flex items-center gap-2.5">
            <MoonLogo size={32} accent={card.accentColor} />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-display text-base font-extrabold text-white sm:text-lg">
                  Конструктор карты № {card.serial}
                </h1>
                <span className="hidden items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300 sm:inline-flex">
                  <Check className="h-3 w-3" />
                  Автосохранение
                </span>
              </div>
              <p className="text-[11px] text-moon-muted">
                Настройте под любое заведение за 1–2 минуты прямо на встрече
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenFullPreview(card.slug)}
            className="flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold text-[#09090D]"
            style={{ backgroundColor: card.accentColor }}
          >
            <span>Открыть визитку</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </header>

        {/* Mobile Mode Switcher (Edit vs Live Preview) */}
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
                      color: isActive ? getContrastText(card.accentColor) : '#D2D2DF',
                    }}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="editorTabPill"
                        transition={{ type: 'tween', duration: 0.18, ease: 'easeOut' }}
                        className="absolute inset-0 rounded-full"
                        style={{ backgroundColor: card.accentColor }}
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
          {/* Left Column: Editor Controls */}
          <div className={`min-w-0 space-y-4 ${mobileTab === 'preview' ? 'hidden lg:block' : 'block'}`}>
            {/* 1. Niche Presets */}
            <section className="rounded-[22px] border border-white/10 bg-[#12121A] p-4">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-amber-300" />
                <h2 className="font-display text-sm font-bold text-white">
                  1. Быстрый шаблон под нишу
                </h2>
              </div>
              <p className="mt-1 text-xs text-moon-muted">
                Нажмите на тип бизнеса — кнопки и стиль подставятся сами
              </p>

              <div className="mt-3 flex flex-wrap gap-2">
                {(Object.keys(NICHE_PRESETS) as NicheKey[]).map((key) => {
                  const preset = NICHE_PRESETS[key];
                  const active = card.niche === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => applyNichePreset(key)}
                      className="rounded-xl border px-3 py-2 text-xs font-semibold transition-all"
                      style={
                        active
                          ? {
                              backgroundColor: hexToRgba(card.accentColor, 0.16),
                              borderColor: card.accentColor,
                              color: card.accentColor,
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
            </section>

            {/* 2. Colors & Surface */}
            <section className="rounded-[22px] border border-white/10 bg-[#12121A] p-4">
              <div className="flex items-center gap-2">
                <Palette className="h-4 w-4 text-sky-400" />
                <h2 className="font-display text-sm font-bold text-white">
                  2. Цвет акцента и фон
                </h2>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2.5">
                {COLOR_SWATCHES.map((sw) => {
                  const selected = card.accentColor.toLowerCase() === sw.hex.toLowerCase();
                  return (
                    <button
                      key={sw.id}
                      type="button"
                      onClick={() => patchCard({ accentColor: sw.hex })}
                      title={sw.name}
                      aria-label={sw.name}
                      className="relative flex h-9 w-9 items-center justify-center rounded-full border-2 transition-transform hover:scale-105"
                      style={{
                        backgroundColor: sw.hex,
                        borderColor: selected ? '#FFFFFF' : 'transparent',
                      }}
                    >
                      {selected && <Check className="h-4 w-4 text-[#09090D]" />}
                    </button>
                  );
                })}

                <label className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-xs text-moon-muted">
                  <input
                    type="color"
                    value={card.accentColor}
                    onChange={(e) => patchCard({ accentColor: e.target.value })}
                    className="h-5 w-5 cursor-pointer border-0 bg-transparent p-0"
                    aria-label="Выбрать свой цвет"
                  />
                  <span className="font-mono text-[11px] uppercase">{card.accentColor}</span>
                </label>
              </div>

              <div className="mt-3.5 grid grid-cols-3 gap-2">
                {SURFACE_OPTIONS.map((surf) => {
                  const active = card.surface === surf.key;
                  return (
                    <button
                      key={surf.key}
                      type="button"
                      onClick={() => patchCard({ surface: surf.key })}
                      className="flex items-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-all"
                      style={
                        active
                          ? {
                              borderColor: card.accentColor,
                              backgroundColor: hexToRgba(card.accentColor, 0.12),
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

            {/* 3. Basic Venue Info */}
            <section className="rounded-[22px] border border-white/10 bg-[#12121A] p-4">
              <h2 className="font-display text-sm font-bold text-white">
                3. Данные заведения
              </h2>

              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <label className="block sm:col-span-2">
                  <span className="text-[11px] font-medium text-moon-muted">Название заведения</span>
                  <input
                    type="text"
                    value={card.name}
                    onChange={(e) =>
                      patchCard({
                        name: e.target.value,
                        initials: computeInitials(e.target.value),
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-white/10 bg-[#0B0B10] px-3.5 py-2.5 text-sm text-white outline-none transition-colors focus:border-amber-400/60"
                  />
                </label>

                <label className="block sm:col-span-2">
                  <span className="text-[11px] font-medium text-moon-muted">Короткое описание</span>
                  <input
                    type="text"
                    value={card.tagline}
                    onChange={(e) => patchCard({ tagline: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-[#0B0B10] px-3.5 py-2.5 text-sm text-white outline-none transition-colors focus:border-amber-400/60"
                  />
                </label>

                <label className="block">
                  <span className="text-[11px] font-medium text-moon-muted">Статус сверху</span>
                  <input
                    type="text"
                    value={card.statusLabel}
                    onChange={(e) => patchCard({ statusLabel: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-[#0B0B10] px-3.5 py-2.5 text-sm text-white outline-none transition-colors focus:border-amber-400/60"
                  />
                </label>

                <label className="block">
                  <span className="text-[11px] font-medium text-moon-muted">Телефон</span>
                  <input
                    type="text"
                    value={card.phone}
                    onChange={(e) => patchCard({ phone: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-[#0B0B10] px-3.5 py-2.5 text-sm text-white outline-none transition-colors focus:border-amber-400/60"
                  />
                </label>

                <label className="block">
                  <span className="text-[11px] font-medium text-moon-muted">Адрес</span>
                  <input
                    type="text"
                    value={card.address}
                    onChange={(e) => patchCard({ address: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-[#0B0B10] px-3.5 py-2.5 text-sm text-white outline-none transition-colors focus:border-amber-400/60"
                  />
                </label>

                <label className="block">
                  <span className="text-[11px] font-medium text-moon-muted">График работы</span>
                  <input
                    type="text"
                    value={card.hours}
                    onChange={(e) => patchCard({ hours: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-[#0B0B10] px-3.5 py-2.5 text-sm text-white outline-none transition-colors focus:border-amber-400/60"
                  />
                </label>
              </div>
            </section>

            {/* 4. Wi-Fi & Tips */}
            <section className="rounded-[22px] border border-white/10 bg-[#12121A] p-4">
              <div className="flex items-center gap-2">
                <Wifi className="h-4 w-4 text-sky-400" />
                <h2 className="font-display text-sm font-bold text-white">
                  4. Wi-Fi в 1 касание и чаевые
                </h2>
              </div>

              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="text-[11px] font-medium text-moon-muted">Имя сети Wi-Fi</span>
                  <input
                    type="text"
                    value={card.wifi.ssid}
                    onChange={(e) =>
                      patchCard({ wifi: { ...card.wifi, ssid: e.target.value } })
                    }
                    className="mt-1 w-full rounded-xl border border-white/10 bg-[#0B0B10] px-3.5 py-2.5 font-mono text-xs text-white outline-none focus:border-sky-400/60"
                  />
                </label>
                <label className="block">
                  <span className="text-[11px] font-medium text-moon-muted">Пароль Wi-Fi</span>
                  <input
                    type="text"
                    value={card.wifi.password}
                    onChange={(e) =>
                      patchCard({ wifi: { ...card.wifi, password: e.target.value } })
                    }
                    className="mt-1 w-full rounded-xl border border-white/10 bg-[#0B0B10] px-3.5 py-2.5 font-mono text-xs text-white outline-none focus:border-sky-400/60"
                  />
                </label>
                <label className="block">
                  <span className="text-[11px] font-medium text-moon-muted">Получатель чаевых</span>
                  <input
                    type="text"
                    value={card.tips.recipientName}
                    onChange={(e) =>
                      patchCard({ tips: { ...card.tips, recipientName: e.target.value } })
                    }
                    className="mt-1 w-full rounded-xl border border-white/10 bg-[#0B0B10] px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-400/60"
                  />
                </label>
                <label className="block">
                  <span className="text-[11px] font-medium text-moon-muted">Номер / карта чаевых</span>
                  <input
                    type="text"
                    value={card.tips.cardOrPhone}
                    onChange={(e) =>
                      patchCard({ tips: { ...card.tips, cardOrPhone: e.target.value } })
                    }
                    className="mt-1 w-full rounded-xl border border-white/10 bg-[#0B0B10] px-3.5 py-2.5 font-mono text-xs text-white outline-none focus:border-emerald-400/60"
                  />
                </label>
              </div>
            </section>

            {/* 5. Action Buttons List */}
            <section className="rounded-[22px] border border-white/10 bg-[#12121A] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-sm font-bold text-white">
                  5. Кнопки на странице ({card.blocks.length})
                </h2>
                <span className="text-[11px] text-moon-muted">
                  Звёздочка — выделить главной кнопкой
                </span>
              </div>

              <div className="mt-3 space-y-2.5">
                {card.blocks.map((block, index) => {
                  const Icon = BLOCK_META[block.kind].icon;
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
                            disabled={index === card.blocks.length - 1}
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
                          placeholder="Подпись"
                          onChange={(e) =>
                            updateBlock(block.id, { subtitle: e.target.value })
                          }
                          className="rounded-xl border border-white/8 bg-[#12121A] px-3 py-2 text-xs text-moon-muted outline-none focus:border-white/25"
                        />
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              {/* Quick Add Button Bar */}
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

            {/* 6. Quick Menu Items Editor */}
            <section className="rounded-[22px] border border-white/10 bg-[#12121A] p-4">
              <div className="flex items-center gap-2">
                <UtensilsCrossed className="h-4 w-4 text-amber-300" />
                <h2 className="font-display text-sm font-bold text-white">
                  6. Встроенное меню / прайс ({card.menuItems.length})
                </h2>
              </div>

              <div className="mt-3 flex gap-2">
                <input
                  type="text"
                  value={newMenuName}
                  onChange={(e) => setNewMenuName(e.target.value)}
                  placeholder="Название позиции (напр. Капучино)"
                  className="min-w-0 flex-1 rounded-xl border border-white/10 bg-[#0B0B10] px-3 py-2 text-xs text-white outline-none"
                />
                <input
                  type="text"
                  value={newMenuPrice}
                  onChange={(e) => setNewMenuPrice(e.target.value)}
                  placeholder="7 BYN"
                  className="w-24 rounded-xl border border-white/10 bg-[#0B0B10] px-3 py-2 font-mono text-xs text-white outline-none"
                />
                <button
                  type="button"
                  onClick={addMenuItem}
                  className="flex shrink-0 items-center justify-center rounded-xl bg-white/12 px-3 text-xs font-bold text-white hover:bg-white/20"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-3 space-y-1.5">
                {card.menuItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded-xl border border-white/6 bg-[#0B0B10] px-3 py-2 text-xs"
                  >
                    <div className="min-w-0 truncate">
                      <span className="font-semibold text-white">{item.name}</span>
                      <span className="ml-2 font-mono text-moon-muted">{item.price}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeMenuItem(item.id)}
                      aria-label={`Удалить ${item.name}`}
                      className="ml-2 text-moon-subtle hover:text-red-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Right Column: Sticky Phone Frame Preview (full-width clean card on mobile, phone bezel on desktop) */}
          <div
            className={`min-w-0 ${
              mobileTab === 'preview' ? 'block' : 'hidden lg:block'
            } lg:sticky lg:top-6`}
          >
            <div
              data-testid="editor-preview-frame"
              className="mx-auto w-full max-w-[410px] overflow-hidden rounded-2xl border border-white/10 bg-[#08080C] shadow-dock lg:rounded-[36px] lg:border-[6px] lg:border-[#1F1F2B]"
            >
              {/* Notch bar (desktop bezel only) */}
              <div className="hidden items-center justify-center bg-[#08080C] pb-1.5 pt-2.5 lg:flex">
                <div className="h-4 w-24 rounded-full bg-[#171722]" aria-hidden="true" />
              </div>

              <div className="no-scrollbar lg:max-h-[76dvh] lg:overflow-y-auto">
                <PublicCardView
                  card={card}
                  onNotify={onNotify}
                  embeddedPreview
                  guestLock
                />
              </div>
            </div>
            <p className="mt-2.5 hidden text-center font-mono text-[11px] text-moon-subtle lg:block">
              Живой предпросмотр • #/c/{card.slug}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
