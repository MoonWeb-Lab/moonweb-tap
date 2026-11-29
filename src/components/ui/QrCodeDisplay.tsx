import { useEffect, useState } from 'react';
import { generateQrDataUrl } from '../../lib/qr';

interface QrCodeDisplayProps {
  value: string;
  size?: number;
  label?: string;
}

export function QrCodeDisplay({ value, size = 180, label = 'QR код' }: QrCodeDisplayProps) {
  const [dataUrl, setDataUrl] = useState<string>('');

  useEffect(() => {
    let active = true;
    generateQrDataUrl(value)
      .then((url) => {
        if (active) setDataUrl(url);
      })
      .catch(() => {
        if (active) setDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [value]);

  if (!dataUrl) {
    return (
      <div
        style={{ width: size, height: size }}
        className="animate-pulse rounded-2xl bg-white/10"
        aria-label={label}
      />
    );
  }

  return (
    <div
      style={{ width: size, height: size }}
      className="overflow-hidden rounded-2xl bg-white p-1.5 shadow-lg ring-1 ring-black/10"
    >
      <img
        src={dataUrl}
        alt={label}
        width={size}
        height={size}
        className="h-full w-full rounded-xl object-contain"
      />
    </div>
  );
}
