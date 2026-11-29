import { SurfaceTheme } from '../types/card';

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const cleaned = hex.replace('#', '').trim();
  const full =
    cleaned.length === 3
      ? cleaned
          .split('')
          .map((c) => c + c)
          .join('')
      : cleaned.padEnd(6, '0').slice(0, 6);

  const num = parseInt(full, 16);
  if (Number.isNaN(num)) {
    return { r: 229, g: 184, b: 105 };
  }
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

export function hexToRgba(hex: string, alpha: number): string {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/**
 * Returns dark or light foreground text color depending on accent luminance
 * to maintain strong contrast on highlight buttons.
 */
export function getContrastText(hex: string): string {
  const { r, g, b } = hexToRgb(hex);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.62 ? '#09090D' : '#FFFFFF';
}

export function getSurfacePalette(surface: SurfaceTheme): {
  bg: string;
  card: string;
  cardHover: string;
  sheet: string;
} {
  switch (surface) {
    case 'espresso':
      return {
        bg: '#0E0B09',
        card: 'rgba(28, 22, 18, 0.82)',
        cardHover: 'rgba(38, 30, 24, 0.94)',
        sheet: '#16110E',
      };
    case 'midnight':
      return {
        bg: '#080B14',
        card: 'rgba(18, 24, 39, 0.78)',
        cardHover: 'rgba(26, 34, 54, 0.92)',
        sheet: '#101524',
      };
    case 'obsidian':
    default:
      return {
        bg: '#08080C',
        card: 'rgba(20, 20, 28, 0.78)',
        cardHover: 'rgba(28, 28, 38, 0.92)',
        sheet: '#12121A',
      };
  }
}
