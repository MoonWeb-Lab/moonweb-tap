export type NicheKey = 'cafe' | 'barber' | 'bistro' | 'beauty' | 'shop' | 'service';

export type SurfaceTheme = 'obsidian' | 'espresso' | 'midnight';

export type BlockKind =
  | 'review'
  | 'menu'
  | 'whatsapp'
  | 'telegram'
  | 'instagram'
  | 'wifi'
  | 'tips'
  | 'map'
  | 'booking'
  | 'website';

export interface ActionBlock {
  id: string;
  kind: BlockKind;
  title: string;
  subtitle?: string;
  badge?: string;
  url?: string;
  enabled: boolean;
  highlight?: boolean;
}

export interface MenuItem {
  id: string;
  category: string;
  name: string;
  description: string;
  price: string;
  popular?: boolean;
}

export interface WifiConfig {
  ssid: string;
  password: string;
}

export interface TipsConfig {
  recipientName: string;
  cardOrPhone: string;
  bankLabel: string;
  presets: string[];
}

export interface ReviewLinks {
  ratingLabel: string;
  yandexUrl: string;
  googleUrl: string;
  twoGisUrl: string;
}

export interface VenueCard {
  id: string;
  serial: string; // e.g. "0001"
  slug: string; // e.g. "0001" or "mesto-coffee"
  niche: NicheKey;
  configured: boolean;
  name: string;
  tagline: string;
  initials: string;
  accentColor: string;
  surface: SurfaceTheme;
  statusLabel: string;
  address: string;
  hours: string;
  phone: string;
  taps: number;
  internalNote: string;
  wifi: WifiConfig;
  tips: TipsConfig;
  reviews: ReviewLinks;
  blocks: ActionBlock[];
  menuTitle: string;
  menuItems: MenuItem[];
}

export type AppView = 'card' | 'admin' | 'editor';

export interface NichePresetTemplate {
  key: NicheKey;
  label: string;
  shortLabel: string;
  defaultAccent: string;
  defaultSurface: SurfaceTheme;
  defaultStatus: string;
  defaultMenuTitle: string;
  sampleBlocks: Omit<ActionBlock, 'id'>[];
  sampleMenu: Omit<MenuItem, 'id'>[];
}

export interface ColorSwatch {
  id: string;
  name: string;
  hex: string;
}

export type ActiveSheet =
  | null
  | { type: 'menu' }
  | { type: 'wifi' }
  | { type: 'tips' }
  | { type: 'review' }
  | { type: 'share' };
