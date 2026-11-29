export type NicheKey = 'cafe' | 'barber' | 'bistro' | 'beauty' | 'clinic' | 'shop' | 'service';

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
  menuMode?: 'builtin' | 'external';
  layout?: 'full' | 'tile';
  enabled: boolean;
  highlight?: boolean;
}

export interface NutritionInfo {
  calories?: string;
  protein?: string;
  fats?: string;
  carbs?: string;
}

export interface MenuItem {
  id: string;
  category: string;
  name: string;
  description: string;
  price: string;
  weight?: string;
  imageUrl?: string;
  nutrition?: NutritionInfo;
  tag?: string;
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

export interface VenueProfile {
  id: string;
  ownerToken: string;
  niche: NicheKey;
  name: string;
  tagline: string;
  initials: string;
  logoUrl?: string;
  coverUrl?: string;
  promoEnabled?: boolean;
  promoText?: string;
  accentColor: string;
  surface: SurfaceTheme;
  statusLabel: string;
  address: string;
  hours: string;
  phone: string;
  internalNote: string;
  wifi: WifiConfig;
  tips: TipsConfig;
  reviews: ReviewLinks;
  blocks: ActionBlock[];
  menuTitle: string;
  showNutrition: boolean;
  menuItems: MenuItem[];
}

export interface PhysicalCard {
  id: string;
  serial: string; // e.g. "0001"
  slug: string;   // e.g. "0001"
  venueId: string | null;
  label: string;  // e.g. "Столик № 1"
  taps: number;
}

export interface StudioState {
  venues: VenueProfile[];
  cards: PhysicalCard[];
}

export type AppView = 'card' | 'admin' | 'editor' | 'owner';

export interface NicheThumbOption {
  label: string;
  url: string;
}

export interface NicheEditorConfig {
  sectionTitle: string;
  sectionSubtitle: string;
  menuTitleLabel: string;
  sheetBadge: string;
  builtinMenuLabel: string;
  addItemPlaceholder: string;
  nameFieldLabel: string;
  descriptionPlaceholder: string;
  metricFieldLabel: string;
  metricPlaceholder: string;
  defaultMetric: string;
  supportsNutrition: boolean;
  quickTags: string[];
  photoPresets: NicheThumbOption[];
  tipsRecipientPlaceholder: string;
  emptyItemsMessage: string;
}

export interface NichePresetTemplate {
  key: NicheKey;
  label: string;
  shortLabel: string;
  defaultAccent: string;
  defaultSurface: SurfaceTheme;
  defaultStatus: string;
  defaultMenuTitle: string;
  defaultShowNutrition: boolean;
  editor: NicheEditorConfig;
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
