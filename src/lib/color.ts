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

export function getContrastText(hex: string): string {
  const { r, g, b } = hexToRgb(hex);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.62 ? '#09090D' : '#FFFFFF';
}

/**
 * Darkens overly bright accent colors when rendered as text/icons on light surfaces.
 */
export function getReadableAccentOnSurface(hex: string, isLight: boolean): string {
  if (!isLight) return hex;
  const { r, g, b } = hexToRgb(hex);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  if (luminance <= 0.52) return hex;
  const factor = 0.62;
  const dr = Math.round(r * factor);
  const dg = Math.round(g * factor);
  const db = Math.round(b * factor);
  return `rgb(${dr}, ${dg}, ${db})`;
}

export interface SurfacePalette {
  isLight: boolean;
  bg: string;
  card: string;
  cardSolid: string;
  cardBorder: string;
  sheet: string;
  textPrimary: string;
  textMuted: string;
  textSubtle: string;
  subtleSurface: string;
}

export function getSurfacePalette(surface: SurfaceTheme): SurfacePalette {
  switch (surface) {
    case 'espresso':
      return {
        isLight: false,
        bg: '#0E0B09',
        card: 'rgba(28, 22, 18, 0.82)',
        cardSolid: '#1B1511',
        cardBorder: 'rgba(255, 255, 255, 0.09)',
        sheet: '#16110E',
        textPrimary: '#F7F5F2',
        textMuted: '#B2A79E',
        textSubtle: '#7D726A',
        subtleSurface: 'rgba(255, 255, 255, 0.04)',
      };
    case 'midnight':
      return {
        isLight: false,
        bg: '#080B14',
        card: 'rgba(18, 24, 39, 0.78)',
        cardSolid: '#121828',
        cardBorder: 'rgba(255, 255, 255, 0.09)',
        sheet: '#101524',
        textPrimary: '#F5F7FB',
        textMuted: '#9EA8C2',
        textSubtle: '#6B748F',
        subtleSurface: 'rgba(255, 255, 255, 0.04)',
      };
    case 'graphite':
      return {
        isLight: false,
        bg: '#121318',
        card: 'rgba(28, 30, 38, 0.84)',
        cardSolid: '#1C1E26',
        cardBorder: 'rgba(255, 255, 255, 0.1)',
        sheet: '#171921',
        textPrimary: '#F5F6FA',
        textMuted: '#A5AAB8',
        textSubtle: '#717684',
        subtleSurface: 'rgba(255, 255, 255, 0.05)',
      };
    case 'pearl':
      return {
        isLight: true,
        bg: '#F4F5F8',
        card: 'rgba(255, 255, 255, 0.84)',
        cardSolid: '#FFFFFF',
        cardBorder: 'rgba(15, 23, 42, 0.09)',
        sheet: '#FFFFFF',
        textPrimary: '#111218',
        textMuted: '#575B6B',
        textSubtle: '#858A9B',
        subtleSurface: 'rgba(15, 23, 42, 0.04)',
      };
    case 'cream':
      return {
        isLight: true,
        bg: '#F9F5EE',
        card: 'rgba(255, 252, 246, 0.88)',
        cardSolid: '#FFFDF8',
        cardBorder: 'rgba(42, 30, 18, 0.1)',
        sheet: '#FFFDF8',
        textPrimary: '#1E1813',
        textMuted: '#6A5B4E',
        textSubtle: '#958476',
        subtleSurface: 'rgba(42, 30, 18, 0.045)',
      };
    case 'obsidian':
    default:
      return {
        isLight: false,
        bg: '#08080C',
        card: 'rgba(20, 20, 28, 0.78)',
        cardSolid: '#14141C',
        cardBorder: 'rgba(255, 255, 255, 0.09)',
        sheet: '#12121A',
        textPrimary: '#F5F5F7',
        textMuted: '#A1A1B0',
        textSubtle: '#6E6E7D',
        subtleSurface: 'rgba(255, 255, 255, 0.04)',
      };
  }
}
