import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  ChevronDown,
  Copy,
  Database,
  Layers,
  Nfc,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Smartphone,
  Trash2,
} from 'lucide-react';
import { hexToRgba } from '../../lib/color';
import { buildCardShareUrl } from '../../lib/storage';
import { staggerContainer, staggerItem, transitions } from '../../lib/transitions';
import { VenueCard } from '../../types/card';
import { MoonLogo } from '../ui/MoonLogo';

interface AdminDashboardProps {
  cards: VenueCard[];
  onOpenCard: (slug: string) => void;
  onEditCard: (slug: string) => void;
  onSimulateCard: (slug: string) => void;
  onCreateCard: () => void;
  onClearCard: (slug: string) => void;
  onResetAll: () => void;
  onNotify: (msg: string) => void;
}

export function AdminDashboard({
  cards,
  onOpenCard,
  onEditCard,
  onSimulateCard,
  onCreateCard,
  onClearCard,
  onResetAll,
  onNotify,
}: AdminDashboardProps) {
  const [showArch, setShowArch] = useState(true);

  const configuredCount = cards.filter((c) => c.configured).length;
  const totalTaps = cards.reduce((sum, c) => sum + c.taps, 0);

  const copyGuestLink = async (slug: string) => {
    const url = buildCardShareUrl(slug, true);
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Ignore clipboard failures in restricted environments
    }
    onNotify(`Ссылка гостя #${slug} скопирована`);
  };

  return (
    <div className="min-h-dvh bg-[#08080C] px-4 pb-32 pt-safe text-moon-text sm:px-6 sm:pt-8">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <div className="flex items-center gap-3">
            <MoonLogo size={36} accent="#E5B869" />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-display text-lg font-extrabold tracking-tight text-white sm:text-xl">
                  MoonWeb lab
                </h1>
                <span className="rounded-full border border-amber-400/30 bg-amber-400/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-300">
                  Demo Studio
                </span>
              </div>
              <p className="text-xs text-moon-muted">
                Единый кабинет управления NFC-картами заведений
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onResetAll}
              className="flex min-h-[42px] items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-semibold text-moon-muted transition-colors hover:bg-white/[0.08] hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Сбросить демо</span>
            </button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={onCreateCard}
              className="flex min-h-[42px] items-center gap-1.5 rounded-xl bg-amber-400 px-3.5 py-2 text-xs font-bold text-[#09090D] shadow-lg shadow-amber-400/20"
            >
              <Plus className="h-4 w-4" />
              <span>Новая карта</span>
            </motion.button>
          </div>
        </header>

        {/* Architecture Mini-Explainer */}
        <section className="mt-5 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-md">
          <button
            type="button"
            onClick={() => setShowArch((v) => !v)}
            className="flex w-full items-center justify-between px-4 py-3 text-left"
          >
            <div className="flex items-center gap-2.5">
              <Layers className="h-4 w-4 text-sky-400" />
              <span className="font-display text-xs font-bold uppercase tracking-wider text-white sm:text-sm sm:normal-case sm:tracking-normal">
                Как работает один сайт для всех кафе
              </span>
            </div>
            <ChevronDown
              className={`h-4 w-4 text-moon-muted transition-transform duration-200 ${
                showArch ? 'rotate-180' : ''
              }`}
            />
          </button>

          {showArch && (
            <div className="grid gap-2.5 border-t border-white/8 px-4 pb-4 pt-3 sm:grid-cols-3">
              <div className="rounded-xl border border-white/8 bg-[#0E0E15] p-3">
                <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
                  <Nfc className="h-4 w-4" />
                  <span>1. NFC-чип</span>
                </div>
                <p className="mt-1 text-[11.5px] leading-relaxed text-moon-muted">
                  На карту пишется только короткий адрес{' '}
                  <code className="font-mono text-white">#/c/0001</code>. Без сложных настроек.
                </p>
              </div>
              <div className="rounded-xl border border-white/8 bg-[#0E0E15] p-3">
                <div className="flex items-center gap-2 text-xs font-bold text-sky-300">
                  <Database className="h-4 w-4" />
                  <span>2. Единая база</span>
                </div>
                <p className="mt-1 text-[11.5px] leading-relaxed text-moon-muted">
                  Один сайт по коду <code className="font-mono text-white">0001</code> мгновенно
                  находит цвета, меню и ссылки нужного заведения.
                </p>
              </div>
              <div className="rounded-xl border border-white/8 bg-[#0E0E15] p-3">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-300">
                  <Smartphone className="h-4 w-4" />
                  <span>3. Готово за 2 мин</span>
                </div>
                <p className="mt-1 text-[11.5px] leading-relaxed text-moon-muted">
                  Новое заведение добавляется прямо с телефона через конструктор без написания кода.
                </p>
              </div>
            </div>
          )}
        </section>

        {/* KPI Bento Stats */}
        <div className="mt-4 grid grid-cols-3 gap-2.5 sm:gap-3">
          <div className="rounded-2xl border border-white/8 bg-[#12121A] p-3.5 sm:p-4">
            <div className="text-[11px] font-medium text-moon-muted">Всего карт</div>
            <div className="mt-1 font-display text-2xl font-extrabold text-white">
              {cards.length}
            </div>
          </div>
          <div className="rounded-2xl border border-white/8 bg-[#12121A] p-3.5 sm:p-4">
            <div className="text-[11px] font-medium text-moon-muted">Настроено</div>
            <div className="mt-1 font-display text-2xl font-extrabold text-emerald-400">
              {configuredCount}
            </div>
          </div>
          <div className="rounded-2xl border border-white/8 bg-[#12121A] p-3.5 sm:p-4">
            <div className="text-[11px] font-medium text-moon-muted">Касаний NFC</div>
            <div className="mt-1 font-display text-2xl font-extrabold text-amber-300">
              {totalTaps}
            </div>
          </div>
        </div>

        {/* Cards Grid */}
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="mt-5 grid gap-3 sm:grid-cols-2"
        >
          {cards.map((card) => (
            <motion.article
              key={card.id}
              variants={staggerItem}
              layout
              transition={transitions.spring}
              className="flex flex-col justify-between rounded-[22px] border border-white/10 bg-[#12121A] p-4 shadow-glass"
            >
              <div>
                {/* Card Top Meta */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-display text-base font-extrabold"
                      style={{
                        backgroundColor: hexToRgba(card.accentColor, 0.16),
                        color: card.accentColor,
                        border: `1px solid ${hexToRgba(card.accentColor, 0.35)}`,
                      }}
                    >
                      {card.initials}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-white">
                          № {card.serial}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            card.configured
                              ? 'bg-emerald-500/15 text-emerald-300'
                              : 'bg-white/10 text-moon-muted'
                          }`}
                        >
                          {card.configured ? 'Активна' : 'Свободна'}
                        </span>
                      </div>
                      <h2 className="mt-0.5 truncate font-display text-[15px] font-bold text-white">
                        {card.name}
                      </h2>
                    </div>
                  </div>

                  <div className="shrink-0 rounded-lg border border-white/8 bg-white/[0.03] px-2 py-1 text-right">
                    <div className="font-mono text-xs font-bold text-white">{card.taps}</div>
                    <div className="text-[9px] uppercase tracking-wider text-moon-subtle">
                      касаний
                    </div>
                  </div>
                </div>

                {/* Internal note & URL */}
                <p className="mt-3 line-clamp-1 text-xs text-moon-muted">{card.internalNote}</p>
                <div className="mt-2 flex items-center justify-between rounded-xl border border-white/6 bg-black/30 px-2.5 py-1.5 font-mono text-[11px] text-moon-muted">
                  <span className="truncate">/c/{card.slug}</span>
                  <button
                    type="button"
                    onClick={() => copyGuestLink(card.slug)}
                    className="ml-2 flex shrink-0 items-center gap-1 text-[10px] font-semibold text-sky-400 hover:text-sky-300"
                  >
                    <Copy className="h-3 w-3" />
                    <span>Копия</span>
                  </button>
                </div>
              </div>

              {/* Actions */}
              <div className="mt-3.5 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onOpenCard(card.slug)}
                  className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-white/10 px-3 text-xs font-semibold text-white transition-colors hover:bg-white/15"
                >
                  <span>Открыть</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onEditCard(card.slug)}
                  className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-bold text-[#09090D] transition-opacity hover:opacity-90"
                  style={{ backgroundColor: card.accentColor }}
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  <span>Настроить</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSimulateCard(card.slug)}
                  className="flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] px-3 text-xs font-medium text-moon-text hover:bg-white/[0.07]"
                >
                  <Nfc className="h-3.5 w-3.5 text-sky-400" />
                  <span>Тест NFC</span>
                </button>
                <button
                  type="button"
                  onClick={() => onClearCard(card.slug)}
                  className="flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] px-3 text-xs font-medium text-moon-muted hover:border-red-400/30 hover:text-red-300"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Очистить</span>
                </button>
              </div>
            </motion.article>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
