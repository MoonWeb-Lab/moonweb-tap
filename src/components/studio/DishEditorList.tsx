import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown,
  Flame,
  ImagePlus,
  Plus,
  Trash2,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { DEMO_THUMBS } from '../../data/presets';
import { hexToRgba } from '../../lib/color';
import { resizeImageFile } from '../../lib/image';
import { MenuItem } from '../../types/card';

interface DishEditorListProps {
  menuTitle: string;
  showNutrition: boolean;
  items: MenuItem[];
  accentColor: string;
  onChangeMenuTitle: (title: string) => void;
  onToggleShowNutrition: (show: boolean) => void;
  onChangeItems: (items: MenuItem[]) => void;
  onNotify: (msg: string) => void;
}

const PRESET_THUMB_OPTIONS = [
  { label: 'Кофе', url: DEMO_THUMBS.coffee },
  { label: 'Десерт', url: DEMO_THUMBS.croissant },
  { label: 'Завтрак', url: DEMO_THUMBS.breakfast },
  { label: 'Боул', url: DEMO_THUMBS.bowl },
  { label: 'Паста', url: DEMO_THUMBS.pasta },
  { label: 'Бьюти', url: DEMO_THUMBS.beauty },
];

const QUICK_TAGS = ['', 'Хит', 'Новинка', 'Веган', 'Острое'];

export function DishEditorList({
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
  const [newDishName, setNewDishName] = useState('');
  const [newDishPrice, setNewDishPrice] = useState('');

  const updateItem = (id: string, patch: Partial<MenuItem>) => {
    onChangeItems(items.map((m) => (m.id === id ? { ...m, ...patch } : m)));
  };

  const addDish = () => {
    if (!newDishName.trim()) return;
    const created: MenuItem = {
      id: `mi-${Date.now()}`,
      category: 'Новинки',
      name: newDishName.trim(),
      description: 'Добавьте состав и описание блюда',
      price: newDishPrice.trim() || '12 BYN',
      weight: '250 г',
      imageUrl: DEMO_THUMBS.coffee,
      nutrition: { calories: '280', protein: '8', fats: '12', carbs: '34' },
      tag: 'Новинка',
      popular: true,
    };
    onChangeItems([created, ...items]);
    setNewDishName('');
    setNewDishPrice('');
    setExpandedId(created.id);
    onNotify('Позиция добавлена — раскройте её для фото и КБЖУ');
  };

  const removeDish = (id: string) => {
    onChangeItems(items.filter((m) => m.id !== id));
    if (expandedId === id) setExpandedId(null);
  };

  const handlePhotoUpload = async (itemId: string, file: File | undefined) => {
    if (!file) return;
    try {
      const dataUrl = await resizeImageFile(file, 420);
      updateItem(itemId, { imageUrl: dataUrl });
      onNotify('Фото блюда загружено');
    } catch {
      onNotify('Не удалось загрузить картинку');
    }
  };

  return (
    <section className="rounded-[22px] border border-white/10 bg-[#12121A] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <UtensilsCrossed className="h-4 w-4 text-amber-300" />
          <h2 className="font-display text-sm font-bold text-white">
            4. Встроенное меню ({items.length})
          </h2>
        </div>

        {/* Toggle КБЖУ */}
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
      </div>

      <p className="mt-1.5 text-xs text-moon-muted">
        Добавьте фото, вес и КБЖУ — клиент открывает меню прямо внутри визитки.
      </p>

      {/* Menu Title */}
      <label className="mt-3 block">
        <span className="text-[11px] font-medium text-moon-muted">Заголовок меню</span>
        <input
          type="text"
          value={menuTitle}
          onChange={(e) => onChangeMenuTitle(e.target.value)}
          className="mt-1 w-full rounded-xl border border-white/10 bg-[#0B0B10] px-3 py-2 text-xs text-white outline-none focus:border-white/25"
        />
      </label>

      {/* Quick Add Dish */}
      <div className="mt-3 flex gap-2">
        <input
          type="text"
          value={newDishName}
          onChange={(e) => setNewDishName(e.target.value)}
          placeholder="Новое блюдо или услуга"
          className="min-w-0 flex-1 rounded-xl border border-white/10 bg-[#0B0B10] px-3 py-2 text-xs text-white outline-none focus:border-white/25"
        />
        <input
          type="text"
          value={newDishPrice}
          onChange={(e) => setNewDishPrice(e.target.value)}
          placeholder="12 BYN"
          className="w-24 rounded-xl border border-white/10 bg-[#0B0B10] px-3 py-2 font-mono text-xs text-white outline-none focus:border-white/25"
        />
        <button
          type="button"
          onClick={addDish}
          aria-label="Добавить блюдо"
          className="flex shrink-0 items-center justify-center rounded-xl px-3 text-xs font-bold text-[#09090D]"
          style={{ backgroundColor: accentColor }}
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>

      {/* Dish Rows */}
      <div className="mt-3 space-y-2">
        {items.map((item) => {
          const isOpen = expandedId === item.id;
          return (
            <div
              key={item.id}
              className="overflow-hidden rounded-2xl border border-white/8 bg-[#0B0B10]"
            >
              {/* Summary Row */}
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
                        <UtensilsCrossed className="h-4 w-4" />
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
                      {showNutrition && item.nutrition?.calories && (
                        <span className="text-amber-300">• {item.nutrition.calories} ккал</span>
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
                  onClick={() => removeDish(item.id)}
                  aria-label={`Удалить ${item.name}`}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-moon-subtle hover:bg-red-500/15 hover:text-red-300"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Expanded Dish Detail Form */}
              <AnimatePresence>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden border-t border-white/8"
                  >
                    <div className="space-y-3 p-3">
                      <div className="grid gap-2 sm:grid-cols-2">
                        <label className="block">
                          <span className="text-[10.5px] text-moon-muted">Название</span>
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
                          <span className="text-[10.5px] text-moon-muted">Вес / объём</span>
                          <input
                            type="text"
                            value={item.weight || ''}
                            placeholder="300 мл / 250 г"
                            onChange={(e) => updateItem(item.id, { weight: e.target.value })}
                            className="mt-1 w-full rounded-xl border border-white/10 bg-[#12121A] px-2.5 py-2 font-mono text-xs text-white outline-none"
                          />
                        </label>
                      </div>

                      <label className="block">
                        <span className="text-[10.5px] text-moon-muted">Описание / состав</span>
                        <input
                          type="text"
                          value={item.description}
                          onChange={(e) => updateItem(item.id, { description: e.target.value })}
                          className="mt-1 w-full rounded-xl border border-white/10 bg-[#12121A] px-2.5 py-2 text-xs text-white outline-none"
                        />
                      </label>

                      {/* Tag selector */}
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[10.5px] text-moon-muted">Метка:</span>
                        {QUICK_TAGS.map((tagVal) => {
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

                      {/* Image upload + URL + quick gallery */}
                      <div className="space-y-2 rounded-xl border border-white/8 bg-[#12121A] p-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-[10.5px] font-semibold text-white">
                            Картинка блюда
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
                          {PRESET_THUMB_OPTIONS.map((preset) => (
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

                      {/* KBJU Inputs */}
                      {showNutrition && (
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
