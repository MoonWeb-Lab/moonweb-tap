export type BuiltinNicheKey =
  | 'cafe'
  | 'bistro'
  | 'bakery'
  | 'hookah'
  | 'barber'
  | 'beauty'
  | 'clinic'
  | 'fitness'
  | 'auto'
  | 'flowers'
  | 'hotel'
  | 'shop'
  | 'realestate'
  | 'service';

export type NicheKey = BuiltinNicheKey | 'custom';

export type CustomNicheMode = 'food' | 'service' | 'shop';

export interface CustomNicheDef {
  id: string;
  label: string;
  mode: CustomNicheMode;
}

export type SurfaceTheme =
  | 'obsidian'
  | 'espresso'
  | 'midnight'
  | 'graphite'
  | 'pearl'
  | 'cream';

export type CardVisualStyle = 'glass' | 'solid' | 'outline' | 'soft';
export type CornerStyle = 'pill' | 'rounded' | 'sharp';
export type FontStyle = 'modern' | 'editorial' | 'bold';
export type HeroStyle = 'cover' | 'minimal' | 'left';
export type AvatarShape = 'circle' | 'squircle';
export type BgPattern = 'aurora' | 'grid' | 'dots' | 'clean';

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
  customNicheId?: string;
  customNicheLabel?: string;
  customNicheMode?: CustomNicheMode;
  name: string;
  tagline: string;
  initials: string;
  logoUrl?: string;
  coverUrl?: string;
  promoEnabled?: boolean;
  promoText?: string;
  accentColor: string;
  surface: SurfaceTheme;
  cardStyle?: CardVisualStyle;
  cornerStyle?: CornerStyle;
  fontStyle?: FontStyle;
  heroStyle?: HeroStyle;
  avatarShape?: AvatarShape;
  bgPattern?: BgPattern;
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
  serial: string;
  slug: string;
  venueId: string | null;
  label: string;
  taps: number;
}

export interface StudioState {
  venues: VenueProfile[];
  cards: PhysicalCard[];
  customNiches?: CustomNicheDef[];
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

export interface DesignVibePreset {
  id: string;
  name: string;
  surface: SurfaceTheme;
  accentColor: string;
  cardStyle: CardVisualStyle;
  cornerStyle: CornerStyle;
  fontStyle: FontStyle;
  heroStyle: HeroStyle;
  avatarShape: AvatarShape;
  bgPattern: BgPattern;
}

export type ActiveSheet =
  | null
  | { type: 'menu' }
  | { type: 'wifi' }
  | { type: 'tips' }
  | { type: 'review' }
  | { type: 'share' };
