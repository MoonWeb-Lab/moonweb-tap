import { useEffect, useState } from 'react';
import { Check, Copy, Nfc, Plus, QrCode } from 'lucide-react';
import { copyTextToClipboard } from '../../lib/clipboard';
import { getContrastText, hexToRgba } from '../../lib/color';
import { buildCardShareUrl } from '../../lib/storage';
import { PhysicalCard } from '../../types/card';
import { QrCodeDisplay } from '../ui/QrCodeDisplay';

interface NfcLinkBoxProps {
  venueName: string;
  accentColor: string;
  boundCards: PhysicalCard[];
  isOwnerMode?: boolean;
  onCreateFirstCard: () => void;
  onNotify: (msg: string) => void;
}

export function NfcLinkBox({
  venueName,
  accentColor,
  boundCards,
  isOwnerMode = false,
  onCreateFirstCard,
  onNotify,
}: NfcLinkBoxProps) {
  const [selectedCardId, setSelectedCardId] = useState<string>(boundCards[0]?.id || '');
  const [guestOnly, setGuestOnly] = useState<boolean>(true);
  const [copied, setCopied] = useState<boolean>(false);
  const [showQr, setShowQr] = useState<boolean>(false);

  useEffect(() => {
    if (!boundCards.some((c) => c.id === selectedCardId)) {
      setSelectedCardId(boundCards[0]?.id || '');
    }
  }, [boundCards, selectedCardId]);

  const activeCard = boundCards.find((c) => c.id === selectedCardId) || boundCards[0] || null;
  const effectiveGuestOnly = isOwnerMode ? true : guestOnly;
  const nfcUrl = activeCard ? buildCardShareUrl(activeCard.slug, effectiveGuestOnly) : '';
  const contrastText = getContrastText(accentColor);

  const copyLink = async () => {
    if (!nfcUrl || !activeCard) return;
    await copyTextToClipboard(nfcUrl);
    setCopied(true);
    onNotify(`Ссылка для NFC-карты #${activeCard.serial} скопирована`);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section
      className="rounded-[22px] border p-4 shadow-glass"
      style={{
        borderColor: hexToRgba(accentColor, 0.32),
        background: `linear-gradient(135deg, ${hexToRgba(accentColor, 0.08)} 0%, rgba(18,18,26,0.96) 55%)`,
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div
            className="flex h-8 w-8 items-center justify-center rounded-xl"
            style={{
              backgroundColor: hexToRgba(accentColor, 0.16),
              color: accentColor,
            }}
          >
            <Nfc className="h-4 w-4" />
          </div>
          <div>
            <h2 className="font-display text-sm font-bold text-white">
              Ссылка для записи на NFC-карту
            </h2>
            <p className="text-[11px] text-moon-muted">
              Нажмите на ссылку или кнопку — скопируется для NFC Tools
            </p>
          </div>
        </div>

        {!isOwnerMode && (
          <div className="inline-flex rounded-xl border border-white/10 bg-[#0B0B10] p-0.5 text-[11px] font-semibold">
            <button
              type="button"
              onClick={() => setGuestOnly(true)}
              className="rounded-lg px-2.5 py-1 transition-colors"
              style={
                guestOnly
                  ? { backgroundColor: accentColor, color: contrastText }
                  : { color: '#9C9CAE' }
              }
            >
              Для гостя
            </button>
            <button
              type="button"
              onClick={() => setGuestOnly(false)}
              className="rounded-lg px-2.5 py-1 transition-colors"
              style={
                !guestOnly
                  ? { backgroundColor: accentColor, color: contrastText }
                  : { color: '#9C9CAE' }
              }
            >
              С панелью демо
            </button>
          </div>
        )}
      </div>

      {activeCard ? (
        <div className="mt-3 space-y-2.5">
          {boundCards.length > 1 && (
            <label className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#0B0B10] px-3 py-2 text-xs">
              <span className="shrink-0 text-moon-muted">Карта заведения:</span>
              <select
                value={activeCard.id}
                onChange={(e) => setSelectedCardId(e.target.value)}
                aria-label="Выбрать карту заведения для ссылки"
                className="min-w-0 bg-transparent text-right font-semibold text-white outline-none"
              >
                {boundCards.map((c) => (
                  <option key={c.id} value={c.id} className="bg-[#12121A] text-white">
                    #{c.serial} — {c.label}
                  </option>
                ))}
              </select>
            </label>
          )}

          {/* Non-editable click-to-copy URL box */}
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={copyLink}
              data-testid="nfc-url-box"
              title="Нажмите, чтобы скопировать ссылку"
              className="min-w-0 flex-1 select-none overflow-hidden rounded-xl border border-white/12 bg-[#09090E] px-3 py-2.5 text-left font-mono text-[11.5px] text-white/95 transition-colors hover:border-white/25 break-all"
            >
              {nfcUrl}
            </button>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={copyLink}
                className="flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-opacity hover:opacity-90 sm:flex-initial"
                style={{
                  backgroundColor: copied ? '#34D399' : accentColor,
                  color: copied ? '#09090D' : contrastText,
                }}
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>Скопировано</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Копировать для NFC</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => setShowQr((v) => !v)}
                aria-label="Показать QR для этой ссылки"
                title="Показать QR"
                className={`flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-xl border transition-colors ${
                  showQr
                    ? 'border-white/30 bg-white/15 text-white'
                    : 'border-white/12 bg-[#0B0B10] text-moon-muted hover:text-white'
                }`}
              >
                <QrCode className="h-4 w-4" />
              </button>
            </div>
          </div>

          {showQr && (
            <div className="flex flex-col items-center gap-2 rounded-xl border border-white/10 bg-[#0B0B10] p-3 text-center">
              <QrCodeDisplay
                value={nfcUrl}
                size={148}
                label={`QR код карты #${activeCard.serial} (${venueName})`}
              />
              <span className="text-[11px] text-moon-muted">
                Карта #{activeCard.serial} • {activeCard.label}
              </span>
            </div>
          )}
        </div>
      ) : (
        <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#0B0B10] p-3">
          <span className="text-xs text-moon-muted">
            {isOwnerMode
              ? 'К вашему заведению пока не привязана NFC-карта. Обратитесь в MoonWeb lab.'
              : 'У этого заведения пока нет выпущенных NFC-карт.'}
          </span>
          {!isOwnerMode && (
            <button
              type="button"
              onClick={onCreateFirstCard}
              className="inline-flex shrink-0 items-center gap-1 rounded-xl px-3 py-2 text-xs font-bold text-[#09090D]"
              style={{ backgroundColor: accentColor }}
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Выпустить карту</span>
            </button>
          )}
        </div>
      )}
    </section>
  );
}
