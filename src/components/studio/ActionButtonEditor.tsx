import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  Star,
  Trash2,
} from 'lucide-react';
import { hexToRgba } from '../../lib/color';
import { resolveVenueNicheEditor } from '../../lib/niche';
import { transitions } from '../../lib/transitions';
import { ActionBlock, BlockKind, VenueProfile } from '../../types/card';
import { BLOCK_META } from '../ui/BlockIcon';

interface ActionButtonEditorProps {
  block: ActionBlock;
  index: number;
  total: number;
  isExpanded: boolean;
  venue: VenueProfile;
  onToggleExpand: () => void;
  onUpdateBlock: (patch: Partial<ActionBlock>) => void;
  onUpdateVenue: (patch: Partial<VenueProfile>) => void;
  onMove: (dir: -1 | 1) => void;
  onRemove: () => void;
}

const ALL_KINDS: BlockKind[] = [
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

const EXTERNAL_LINK_KINDS: BlockKind[] = [
  'booking',
  'instagram',
  'telegram',
  'whatsapp',
  'map',
  'website',
];

export function ActionButtonEditor({
  block,
  index,
  total,
  isExpanded,
  venue,
  onToggleExpand,
  onUpdateBlock,
  onUpdateVenue,
  onMove,
  onRemove,
}: ActionButtonEditorProps) {
  const Icon = BLOCK_META[block.kind].icon;
  const nicheEditor = resolveVenueNicheEditor(venue);
  const isLinkKind = EXTERNAL_LINK_KINDS.includes(block.kind);
  const isExternalMenu = block.kind === 'menu' && block.menuMode === 'external';

  return (
    <motion.div
      layout
      transition={transitions.springSnappy}
      className="overflow-hidden rounded-2xl border border-white/8 bg-[#0B0B10]"
    >
      {/* Top Row */}
      <div className="flex items-center justify-between gap-2 p-3">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <input
            type="checkbox"
            checked={block.enabled}
            onChange={(e) => onUpdateBlock({ enabled: e.target.checked })}
            className="h-4 w-4 shrink-0 accent-amber-400"
            aria-label={`Включить кнопку ${block.title}`}
          />
          <button
            type="button"
            onClick={onToggleExpand}
            className="flex min-w-0 flex-1 items-center gap-2 text-left"
          >
            <Icon className="h-4 w-4 shrink-0" style={{ color: venue.accentColor }} />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="truncate text-xs font-bold text-white">
                  {block.title || BLOCK_META[block.kind].label}
                </span>
                {block.badge && (
                  <span
                    className="shrink-0 rounded px-1.5 py-0.5 text-[9.5px] font-bold"
                    style={{
                      backgroundColor: hexToRgba(venue.accentColor, 0.14),
                      color: venue.accentColor,
                    }}
                  >
                    {block.badge}
                  </span>
                )}
              </div>
              <div className="truncate text-[10.5px] text-moon-subtle">
                {BLOCK_META[block.kind].label}
                {block.subtitle ? ` • ${block.subtitle}` : ''}
              </div>
            </div>
          </button>
        </div>

        <div className="flex shrink-0 items-center gap-0.5">
          <button
            type="button"
            onClick={() => onUpdateBlock({ highlight: !block.highlight })}
            title="Выделить главным цветом"
            aria-label={`Выделить кнопку ${block.title}`}
            className={`flex h-7 w-7 items-center justify-center rounded-lg transition-colors ${
              block.highlight
                ? 'bg-amber-400/20 text-amber-300'
                : 'text-moon-subtle hover:bg-white/5 hover:text-white'
            }`}
          >
            <Star className="h-3.5 w-3.5" fill={block.highlight ? 'currentColor' : 'none'} />
          </button>
          <button
            type="button"
            disabled={index === 0}
            onClick={() => onMove(-1)}
            aria-label="Поднять выше"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-moon-muted hover:bg-white/5 hover:text-white disabled:opacity-25"
          >
            <ArrowUp className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            disabled={index === total - 1}
            onClick={() => onMove(1)}
            aria-label="Опустить ниже"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-moon-muted hover:bg-white/5 hover:text-white disabled:opacity-25"
          >
            <ArrowDown className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onToggleExpand}
            aria-label={`Настроить кнопку ${block.title}`}
            className="flex h-7 w-7 items-center justify-center rounded-lg text-moon-muted hover:bg-white/5 hover:text-white"
          >
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
            />
          </button>
          <button
            type="button"
            onClick={onRemove}
            aria-label="Удалить кнопку"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-moon-subtle hover:bg-red-500/15 hover:text-red-300"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Full Button Customization Panel */}
      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
            className="overflow-hidden border-t border-white/8"
          >
            <div className="space-y-2.5 p-3">
              <div className="grid gap-2 sm:grid-cols-2">
                <label className="block">
                  <span className="text-[10.5px] text-moon-muted">Тип и иконка кнопки</span>
                  <select
                    value={block.kind}
                    onChange={(e) => {
                      const nextKind = e.target.value as BlockKind;
                      onUpdateBlock({
                        kind: nextKind,
                        menuMode: nextKind === 'menu' ? 'builtin' : undefined,
                      });
                    }}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-[#12121A] px-2.5 py-2 text-xs text-white outline-none"
                  >
                    {ALL_KINDS.map((k) => (
                      <option key={k} value={k}>
                        {BLOCK_META[k].label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="text-[10.5px] text-moon-muted">
                    Бейдж справа (необязательно)
                  </span>
                  <input
                    type="text"
                    value={block.badge || ''}
                    placeholder="Напр. ★ 5.0, 24/7, 1 тап"
                    onChange={(e) => onUpdateBlock({ badge: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-[#12121A] px-2.5 py-2 text-xs text-white outline-none"
                  />
                </label>

                <label className="block">
                  <span className="text-[10.5px] text-moon-muted">Название кнопки</span>
                  <input
                    type="text"
                    value={block.title}
                    placeholder="Текст на кнопке"
                    onChange={(e) => onUpdateBlock({ title: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-[#12121A] px-2.5 py-2 text-xs font-medium text-white outline-none"
                  />
                </label>

                <label className="block">
                  <span className="text-[10.5px] text-moon-muted">Подпись под названием</span>
                  <input
                    type="text"
                    value={block.subtitle || ''}
                    placeholder="Короткое пояснение"
                    onChange={(e) => onUpdateBlock({ subtitle: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-[#12121A] px-2.5 py-2 text-xs text-moon-muted outline-none"
                  />
                </label>

                {!block.highlight && (
                  <div className="sm:col-span-2">
                    <span className="text-[10.5px] text-moon-muted">
                      Размер кнопки (два соседних «1/2» встают рядом в ряд)
                    </span>
                    <div className="mt-1 grid grid-cols-2 gap-1.5">
                      {[
                        { val: 'full' as const, label: 'Широкая (на весь экран)' },
                        { val: 'tile' as const, label: 'Плитка 1/2 (рядом в ряд)' },
                      ].map((opt) => {
                        const active = (block.layout || 'full') === opt.val;
                        return (
                          <button
                            key={opt.val}
                            type="button"
                            onClick={() => onUpdateBlock({ layout: opt.val })}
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
                  </div>
                )}
              </div>

              {/* Action-Specific Controls */}
              {block.kind === 'menu' && (
                <div className="space-y-2 rounded-xl border border-white/8 bg-[#12121A] p-2.5">
                  <div className="text-[10.5px] font-semibold text-white">
                    Что открывает эта кнопка?
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {[
                      { mode: 'builtin' as const, label: nicheEditor.builtinMenuLabel },
                      { mode: 'external' as const, label: 'Ссылка на свой сайт' },
                    ].map((opt) => {
                      const active = (block.menuMode || 'builtin') === opt.mode;
                      return (
                        <button
                          key={opt.mode}
                          type="button"
                          onClick={() => onUpdateBlock({ menuMode: opt.mode })}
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
                      placeholder="https://site.ru/price (ссылка на сайт заведения)"
                      onChange={(e) => onUpdateBlock({ url: e.target.value })}
                      className="w-full rounded-lg border border-white/10 bg-[#0B0B10] px-2.5 py-1.5 font-mono text-[11px] text-sky-300 outline-none"
                    />
                  )}
                </div>
              )}

              {isLinkKind && (
                <label className="block">
                  <span className="text-[10.5px] text-moon-muted">
                    Ссылка перехода (URL)
                  </span>
                  <input
                    type="url"
                    value={block.url || ''}
                    placeholder="https://..."
                    onChange={(e) => onUpdateBlock({ url: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-[#12121A] px-3 py-2 font-mono text-[11px] text-sky-300 outline-none"
                  />
                </label>
              )}

              {block.kind === 'review' && (
                <div className="space-y-2 rounded-xl border border-white/8 bg-[#12121A] p-2.5">
                  <div className="text-[10.5px] font-semibold text-white">
                    Куда отправлять отзывы
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    <label className="block">
                      <span className="text-[10px] text-moon-muted">Рейтинг в окне</span>
                      <input
                        type="text"
                        value={venue.reviews.ratingLabel}
                        onChange={(e) =>
                          onUpdateVenue({
                            reviews: { ...venue.reviews, ratingLabel: e.target.value },
                          })
                        }
                        className="mt-0.5 w-full rounded-lg border border-white/10 bg-[#0B0B10] px-2.5 py-1.5 text-xs text-white outline-none"
                      />
                    </label>
                    <label className="block">
                      <span className="text-[10px] text-moon-muted">Яндекс Карты</span>
                      <input
                        type="url"
                        value={venue.reviews.yandexUrl}
                        onChange={(e) =>
                          onUpdateVenue({
                            reviews: { ...venue.reviews, yandexUrl: e.target.value },
                          })
                        }
                        className="mt-0.5 w-full rounded-lg border border-white/10 bg-[#0B0B10] px-2.5 py-1.5 font-mono text-[11px] text-sky-300 outline-none"
                      />
                    </label>
                    <label className="block">
                      <span className="text-[10px] text-moon-muted">Google Карты</span>
                      <input
                        type="url"
                        value={venue.reviews.googleUrl}
                        onChange={(e) =>
                          onUpdateVenue({
                            reviews: { ...venue.reviews, googleUrl: e.target.value },
                          })
                        }
                        className="mt-0.5 w-full rounded-lg border border-white/10 bg-[#0B0B10] px-2.5 py-1.5 font-mono text-[11px] text-sky-300 outline-none"
                      />
                    </label>
                    <label className="block">
                      <span className="text-[10px] text-moon-muted">2ГИС</span>
                      <input
                        type="url"
                        value={venue.reviews.twoGisUrl}
                        onChange={(e) =>
                          onUpdateVenue({
                            reviews: { ...venue.reviews, twoGisUrl: e.target.value },
                          })
                        }
                        className="mt-0.5 w-full rounded-lg border border-white/10 bg-[#0B0B10] px-2.5 py-1.5 font-mono text-[11px] text-sky-300 outline-none"
                      />
                    </label>
                  </div>
                </div>
              )}

              {block.kind === 'wifi' && (
                <div className="grid gap-2 rounded-xl border border-white/8 bg-[#12121A] p-2.5 sm:grid-cols-2">
                  <label className="block">
                    <span className="text-[10px] text-moon-muted">Имя сети (SSID)</span>
                    <input
                      type="text"
                      value={venue.wifi.ssid}
                      onChange={(e) =>
                        onUpdateVenue({ wifi: { ...venue.wifi, ssid: e.target.value } })
                      }
                      className="mt-0.5 w-full rounded-lg border border-white/10 bg-[#0B0B10] px-2.5 py-1.5 font-mono text-xs text-white outline-none"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[10px] text-moon-muted">Пароль Wi-Fi</span>
                    <input
                      type="text"
                      value={venue.wifi.password}
                      onChange={(e) =>
                        onUpdateVenue({
                          wifi: { ...venue.wifi, password: e.target.value },
                        })
                      }
                      className="mt-0.5 w-full rounded-lg border border-white/10 bg-[#0B0B10] px-2.5 py-1.5 font-mono text-xs text-white outline-none"
                    />
                  </label>
                </div>
              )}

              {block.kind === 'tips' && (
                <div className="grid gap-2 rounded-xl border border-white/8 bg-[#12121A] p-2.5 sm:grid-cols-2">
                  <label className="block">
                    <span className="text-[10px] text-moon-muted">Получатель чаевых</span>
                    <input
                      type="text"
                      value={venue.tips.recipientName}
                      placeholder={nicheEditor.tipsRecipientPlaceholder}
                      onChange={(e) =>
                        onUpdateVenue({
                          tips: { ...venue.tips, recipientName: e.target.value },
                        })
                      }
                      className="mt-0.5 w-full rounded-lg border border-white/10 bg-[#0B0B10] px-2.5 py-1.5 text-xs text-white outline-none"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[10px] text-moon-muted">Номер / карта</span>
                    <input
                      type="text"
                      value={venue.tips.cardOrPhone}
                      onChange={(e) =>
                        onUpdateVenue({
                          tips: { ...venue.tips, cardOrPhone: e.target.value },
                        })
                      }
                      className="mt-0.5 w-full rounded-lg border border-white/10 bg-[#0B0B10] px-2.5 py-1.5 font-mono text-xs text-white outline-none"
                    />
                  </label>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
