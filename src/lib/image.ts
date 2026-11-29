/**
 * Resizes and compresses an uploaded image file into a compact data URL
 * suitable for instant mobile preview and localStorage persistence.
 */
export function resizeImageFile(file: File, maxDimension = 420): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Не удалось прочитать файл'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Некорректное изображение'));
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas не поддерживается'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/webp', 0.82);
        resolve(dataUrl.startsWith('data:image/webp') ? dataUrl : canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Generates crisp, zero-network SVG food/service thumbnails for demo presets.
 */
export function makeDemoThumb(
  emoji: string,
  fromColor: string,
  toColor: string,
  ringColor: string
): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${fromColor}"/>
        <stop offset="100%" stop-color="${toColor}"/>
      </linearGradient>
    </defs>
    <rect width="160" height="160" rx="28" fill="url(#g)"/>
    <circle cx="80" cy="80" r="54" fill="none" stroke="${ringColor}" stroke-opacity="0.32" stroke-width="2"/>
    <text x="80" y="96" font-size="60" text-anchor="middle" font-family="Apple Color Emoji, Segoe UI Emoji, Noto Color Emoji, sans-serif">${emoji}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

/**
 * Generates atmospheric architectural mesh SVG covers for venue hero headers.
 */
export function makeDemoCover(
  baseDark: string,
  accentA: string,
  accentB: string
): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 340" preserveAspectRatio="xMidYMid slice">
    <defs>
      <radialGradient id="a" cx="25%" cy="20%" r="70%">
        <stop offset="0%" stop-color="${accentA}" stop-opacity="0.52"/>
        <stop offset="100%" stop-color="${baseDark}" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="b" cx="80%" cy="35%" r="65%">
        <stop offset="0%" stop-color="${accentB}" stop-opacity="0.38"/>
        <stop offset="100%" stop-color="${baseDark}" stop-opacity="0"/>
      </radialGradient>
      <pattern id="grid" width="44" height="44" patternUnits="userSpaceOnUse">
        <path d="M 44 0 L 0 0 0 44" fill="none" stroke="#ffffff" stroke-opacity="0.045" stroke-width="1"/>
      </pattern>
    </defs>
    <rect width="800" height="340" fill="${baseDark}"/>
    <rect width="800" height="340" fill="url(#grid)"/>
    <rect width="800" height="340" fill="url(#a)"/>
    <rect width="800" height="340" fill="url(#b)"/>
    <circle cx="400" cy="240" r="190" fill="none" stroke="${accentA}" stroke-opacity="0.16" stroke-width="1.5"/>
    <circle cx="400" cy="240" r="270" fill="none" stroke="#ffffff" stroke-opacity="0.06" stroke-width="1"/>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
