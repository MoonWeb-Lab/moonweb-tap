import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown,
  Flame,
  ImagePlus,
  Plus,
  Scissors,
  Sparkles,
  Trash2,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { hexToRgba } from '../../lib/color';
import { resizeImageFile } from '../../lib/image';
import { getBasePresetForNiche } from '../../lib/niche';
import { CustomNicheMode, MenuItem, NicheKey } from '../../types/card';

interface DishEditorListProps {
  niche: NicheKey;
  customNicheMode?: CustomNicheMode;
  menuTitle: string;
  showNutrition: boolean;
  items: MenuItem[];
  accentColor: string;
  onChangeMenuTitle: (title: string) => void;
  onToggleShowNutrition: (show: boolean) => void;
  onChangeItems: (items: MenuItem[]) => void;
  onNotify: (msg: string) => void;
}

export function DishEditorList({
  niche,
  customNicheMode,
  menuTitle,
  showNutrition,
  items,
  accentColor,
  onChangeMenuTitle,
  onToggleShowNutrition,
  onChangeItems,
  onNotify,
}: DishEditorListProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [newItemName, setNewItemName] = useState('');
  const [newItemPrice, setNewItemPrice] = useState('');

  const nicheEditor = getBasePresetForNiche(niche, customNicheMode).editor;
  const allowNutrition = nicheEditor.supportsNutrition;

  const updateItem = (id: string, patch: Partial<MenuItem>) => {
    onChangeItems(items.map((m) => (m.id === id ? { ...m, ...patch } : m)));
  };

  const addItem = () => {
    if (!newItemName.trim()) return;
    const created: MenuItem = {
      id: `mi-${Date.now()}`,
      category: 'Основное',
      name: newItemName.trim(),
      description: nicheEditor.descriptionPlaceholder,
      price: newItemPrice.trim() || '25 BYN',
      weight: nicheEditor.defaultMetric,
      imageUrl: nicheEditor.photoPresets[0]?.url,
      nutrition: allowNutrition
        ? { calories: '280', protein: '8', fats: '12', carbs: '34' }
        : undefined,
      tag: nicheEditor.quickTags[1] || undefined,
      popular: true,
    };
    onChangeItems([created, ...items]);
    setNewItemName('');
    setNewItemPrice('');
    setExpandedId(created.id);
    onNotify('Позиция добавлена — раскройте карточку для настройки');
  };

  const removeItem = (id: string) => {
    onChangeItems(items.filter((m) => m.id !== id));
    if (expandedId === id) setExpandedId(null);
  };

  const handlePhotoUpload = async (itemId: string, file: File | undefined) => {
    if (!file) return;
    try {
      const dataUrl = await resizeImageFile(file, 420);
      updateItem(itemId, { imageUrl: dataUrl });
      onNotify('Картинка загружена');
    } catch {
      onNotify('Не удалось загрузить картинку');
    }
  };

  const SectionIcon =
    niche === 'barber' ? Scissors : allowNutrition ? UtensilsCrossed : Sparkles;

  return (
    <section className="rounded-[22px] border border-white/10 bg-[#12121A] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <SectionIcon className="h-4 w-4" style={{ color: accentColor }} />
          <h2 className="font-display text-sm font-bold text-white">
            4. {nicheEditor.sectionTitle} ({items.length})
          </h2>
        </div>

        {/* Show KBJU toggle ONLY for food niches (cafe, bistro) */}
        {allowNutrition && (
          <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-white/10 bg-[#0B0B10] px-3 py-1.5 text-xs">
            <input
              type="checkbox"
              checked={showNutrition}
              onChange={(e) => onToggleShowNutrition(e.target.checked)}
              className="h-4 w-4 accent-amber-400"
            />
            <Flame className="h-3.5 w-3.5 text-amber-300" />
            <span className="font-semibold text-white">Показывать КБЖУ</span>
          </label>
        )}
      </div>

      <p className="mt-1.5 text-xs text-moon-muted">{nicheEditor.sectionSubtitle}</p>

      {/* Section Title Input */}
      <label className="mt-3 block">
        <span className="text-[11px] font-medium text-moon-muted">
          {nicheEditor.menuTitleLabel}
        </span>
        <input
          type="text"
          value={menuTitle}
          onChange={(e) => onChangeMenuTitle(e.target.value)}
          className="mt-1 w-full rounded-xl border border-white/10 bg-[#0B0B10] px-3 py-2 text-xs text-white outline-none focus:border-white/25"
        />
      </label>

      {/* Quick Add Item */}
      <div className="mt-3 flex gap-2">
        <input
          type="text"
          value={newItemName}
          onChange={(e) => setNewItemName(e.target.value)}
          placeholder={nicheEditor.addItemPlaceholder}
          className="min-w-0 flex-1 rounded-xl border border-white/10 bg-[#0B0B10] px-3 py-2 text-xs text-white outline-none focus:border-white/25"
        />
        <input
          type="text"
          value={newItemPrice}
          onChange={(e) => setNewItemPrice(e.target.value)}
          placeholder="Цена"
          className="w-24 rounded-xl border border-white/10 bg-[#0B0B10] px-3 py-2 font-mono text-xs text-white outline-none focus:border-white/25"
        />
        <button
          type="button"
          onClick={addItem}
          aria-label="Добавить позицию"
          className="flex shrink-0 items-center justify-center rounded-xl px-3 text-xs font-bold text-[#09090D]"
          style={{ backgroundColor: accentColor }}
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>

      {/* Items List */}
      <div className="mt-3 space-y-2">
        {items.map((item) => {
          const isOpen = expandedId === item.id;
          return (
            <div
              key={item.id}
              className="overflow-hidden rounded-2xl border border-white/8 bg-[#0B0B10]"
            >
              <div className="flex items-center justify-between gap-2 p-2.5">
                <button
                  type="button"
                  onClick={() => setExpandedId(isOpen ? null : item.id)}
                  className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                >
                  <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-[#14141E]">
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-moon-subtle">
                        <SectionIcon className="h-4 w-4" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-xs font-semibold text-white">
                      {item.name}
                    </div>
                    <div className="flex items-center gap-2 font-mono text-[11px] text-moon-muted">
                      <span>{item.price}</span>
                      {item.weight && <span>• {item.weight}</span>}
                      {allowNutrition && showNutrition && item.nutrition?.calories && (
                        <span className="text-amber-300">
                          • {item.nutrition.calories} ккал
                        </span>
                      )}
                    </div>
                  </div>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-moon-muted transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  aria-label={`Удалить ${item.name}`}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-moon-subtle hover:bg-red-500/15 hover:text-red-300"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.16, ease: 'easeOut' }}
                    className="overflow-hidden border-t border-white/8"
                  >
                    <div className="space-y-3 p-3">
                      <div className="grid gap-2 sm:grid-cols-2">
                        <label className="block">
                          <span className="text-[10.5px] text-moon-muted">
                            {nicheEditor.nameFieldLabel}
                          </span>
                          <input
                            type="text"
                            value={item.name}
                            onChange={(e) => updateItem(item.id, { name: e.target.value })}
                            className="mt-1 w-full rounded-xl border border-white/10 bg-[#12121A] px-2.5 py-2 text-xs text-white outline-none"
                          />
                        </label>
                        <label className="block">
                          <span className="text-[10.5px] text-moon-muted">Категория</span>
                          <input
                            type="text"
                            value={item.category}
                            onChange={(e) => updateItem(item.id, { category: e.target.value })}
                            className="mt-1 w-full rounded-xl border border-white/10 bg-[#12121A] px-2.5 py-2 text-xs text-white outline-none"
                          />
                        </label>
                        <label className="block">
                          <span className="text-[10.5px] text-moon-muted">Цена</span>
                          <input
                            type="text"
                            value={item.price}
                            onChange={(e) => updateItem(item.id, { price: e.target.value })}
                            className="mt-1 w-full rounded-xl border border-white/10 bg-[#12121A] px-2.5 py-2 font-mono text-xs text-white outline-none"
                          />
                        </label>
                        <label className="block">
                          <span className="text-[10.5px] text-moon-muted">
                            {nicheEditor.metricFieldLabel}
                          </span>
                          <input
                            type="text"
                            value={item.weight || ''}
                            placeholder={nicheEditor.metricPlaceholder}
                            onChange={(e) => updateItem(item.id, { weight: e.target.value })}
                            className="mt-1 w-full rounded-xl border border-white/10 bg-[#12121A] px-2.5 py-2 font-mono text-xs text-white outline-none"
                          />
                        </label>
                      </div>

                      <label className="block">
                        <span className="text-[10.5px] text-moon-muted">Описание</span>
                        <input
                          type="text"
                          value={item.description}
                          placeholder={nicheEditor.descriptionPlaceholder}
                          onChange={(e) => updateItem(item.id, { description: e.target.value })}
                          className="mt-1 w-full rounded-xl border border-white/10 bg-[#12121A] px-2.5 py-2 text-xs text-white outline-none"
                        />
                      </label>

                      {/* Niche-tailored tags */}
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[10.5px] text-moon-muted">Метка:</span>
                        {nicheEditor.quickTags.map((tagVal) => {
                          const active = (item.tag || '') === tagVal;
                          return (
                            <button
                              key={tagVal || 'none'}
                              type="button"
                              onClick={() => updateItem(item.id, { tag: tagVal || undefined })}
                              className="rounded-lg border px-2 py-1 text-[10.5px] font-semibold"
                              style={
                                active
                                  ? {
                                      backgroundColor: hexToRgba(accentColor, 0.16),
                                      borderColor: accentColor,
                                      color: accentColor,
                                    }
                                  : {
                                      borderColor: 'rgba(255,255,255,0.08)',
                                      color: '#9C9CAE',
                                    }
                              }
                            >
                              {tagVal || 'Без метки'}
                            </button>
                          );
                        })}
                      </div>

                      {/* Image upload + URL + niche-specific quick icons */}
                      <div className="space-y-2 rounded-xl border border-white/8 bg-[#12121A] p-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-[10.5px] font-semibold text-white">
                            Фото / иконка
                          </span>
                          <div className="flex items-center gap-1.5">
                            <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-white/15">
                              <ImagePlus className="h-3.5 w-3.5" />
                              <span>Загрузить фото</span>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => handlePhotoUpload(item.id, e.target.files?.[0])}
                                className="hidden"
                              />
                            </label>
                            {item.imageUrl && (
                              <button
                                type="button"
                                onClick={() => updateItem(item.id, { imageUrl: undefined })}
                                aria-label="Удалить фото"
                                className="flex h-6 w-6 items-center justify-center rounded-md bg-white/5 text-moon-muted hover:text-red-300"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        </div>

                        <input
                          type="url"
                          value={item.imageUrl?.startsWith('data:') ? '' : item.imageUrl || ''}
                          placeholder="Или вставьте ссылку на фото (https://...)"
                          onChange={(e) => updateItem(item.id, { imageUrl: e.target.value })}
                          className="w-full rounded-lg border border-white/10 bg-[#0B0B10] px-2.5 py-1.5 text-[11px] text-white outline-none"
                        />

                        <div className="flex flex-wrap gap-1.5">
                          {nicheEditor.photoPresets.map((preset) => (
                            <button
                              key={preset.label}
                              type="button"
                              onClick={() => updateItem(item.id, { imageUrl: preset.url })}
                              className="rounded-lg border border-white/8 bg-white/[0.03] px-2 py-1 text-[10px] text-moon-muted hover:text-white"
                            >
                              {preset.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* KBJU Inputs — ONLY for food niches */}
                      {allowNutrition && showNutrition && (
                        <div className="rounded-xl border border-white/8 bg-[#12121A] p-2.5">
                          <div className="mb-2 flex items-center gap-1.5 text-[10.5px] font-semibold text-amber-300">
                            <Flame className="h-3.5 w-3.5" />
                            <span>КБЖУ на порцию (необязательно)</span>
                          </div>
                          <div className="grid grid-cols-4 gap-1.5">
                            {[
                              { key: 'calories' as const, label: 'Ккал' },
                              { key: 'protein' as const, label: 'Белки (г)' },
                              { key: 'fats' as const, label: 'Жиры (г)' },
                              { key: 'carbs' as const, label: 'Углев. (г)' },
                            ].map((field) => (
                              <label key={field.key} className="block">
                                <span className="text-[10px] text-moon-muted">{field.label}</span>
                                <input
                                  type="text"
                                  value={item.nutrition?.[field.key] || ''}
                                  placeholder="0"
                                  onChange={(e) =>
                                    updateItem(item.id, {
                                      nutrition: {
                                        ...item.nutrition,
                                        [field.key]: e.target.value,
                                      },
                                    })
                                  }
                                  className="mt-0.5 w-full rounded-lg border border-white/10 bg-[#0B0B10] px-2 py-1.5 font-mono text-xs text-white outline-none"
                                />
                              </label>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </section>
  );
}
