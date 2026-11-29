import { DEMO_COVERS, INITIAL_STUDIO_STATE } from '../data/presets';
import {
  AppView,
  BuiltinNicheKey,
  CustomNicheMode,
  NicheKey,
  PhysicalCard,
  StudioState,
  VenueProfile,
} from '../types/card';
import { getBasePresetForNiche } from './niche';

export function resolveBuiltinNicheKey(
  niche: NicheKey,
  customMode: CustomNicheMode = 'service'
): BuiltinNicheKey {
  if (niche !== 'custom') return niche;
  if (customMode === 'food') return 'bistro';
  if (customMode === 'shop') return 'shop';
  return 'service';
}

const STORAGE_KEY = 'moonweb_tap_studio_v3';

export function generateOwnerToken(): string {
  const alphabet = 'abcdefghijklmnopqrstuvwxyz0123456789';
  const bytes = new Uint8Array(12);
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    window.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  let suffix = '';
  for (let i = 0; i < bytes.length; i += 1) {
    suffix += alphabet[bytes[i] % alphabet.length];
  }
  return `mwl_${suffix}`;
}

export function loadStudioState(): StudioState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STUDIO_STATE;
    const parsed = JSON.parse(raw) as Partial<StudioState> | null;
    if (
      !parsed ||
      !Array.isArray(parsed.venues) ||
      !Array.isArray(parsed.cards) ||
      parsed.venues.length === 0 ||
      parsed.cards.length === 0
    ) {
      return INITIAL_STUDIO_STATE;
    }

    const venuesWithTokens: VenueProfile[] = parsed.venues.map((v, idx) => ({
      ...v,
      cardStyle: v.cardStyle || 'glass',
      cornerStyle: v.cornerStyle || 'rounded',
      fontStyle: v.fontStyle || 'modern',
      heroStyle: v.heroStyle || 'cover',
      avatarShape: v.avatarShape || 'circle',
      bgPattern: v.bgPattern || 'aurora',
      ownerToken:
        typeof v.ownerToken === 'string' && v.ownerToken.trim().length > 0
          ? v.ownerToken
          : INITIAL_STUDIO_STATE.venues[idx]?.ownerToken || generateOwnerToken(),
    }));

    return {
      venues: venuesWithTokens,
      cards: parsed.cards,
      customNiches: Array.isArray(parsed.customNiches) ? parsed.customNiches : [],
    };
  } catch {
    return INITIAL_STUDIO_STATE;
  }
}

export function saveStudioState(state: StudioState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota issues in private browsing modes
  }
}

export function resetStudioState(): StudioState {
  saveStudioState(INITIAL_STUDIO_STATE);
  return INITIAL_STUDIO_STATE;
}

export function computeInitials(name: string): string {
  const cleaned = name.replace(/[«»"']/g, '').trim();
  if (!cleaned) return 'M';
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    const second = words[1];
    if (second && /^[A-Za-zА-Яа-яЁё]/.test(second)) {
      return second[0].toUpperCase();
    }
  }
  return cleaned[0].toUpperCase();
}

export function getNextSerialNumber(cards: PhysicalCard[]): number {
  return (
    cards.reduce((max, c) => {
      const n = parseInt(c.serial, 10);
      return Number.isNaN(n) ? max : Math.max(max, n);
    }, 0) + 1
  );
}

export function createBatchPhysicalCards(
  existingCards: PhysicalCard[],
  venueId: string | null,
  count: number,
  labelPrefix = 'Столик №'
): PhysicalCard[] {
  const startNum = getNextSerialNumber(existingCards);
  const existingVenueCount = venueId
    ? existingCards.filter((c) => c.venueId === venueId).length
    : 0;

  return Array.from({ length: count }, (_, idx) => {
    const serial = String(startNum + idx).padStart(4, '0');
    const tableNum = existingVenueCount + idx + 1;
    return {
      id: `pc-${serial}-${Date.now()}-${idx}`,
      serial,
      slug: serial,
      venueId,
      label: venueId ? `${labelPrefix} ${tableNum}` : `Резерв #${serial}`,
      taps: 0,
    };
  });
}

export function createNewVenueWithCards(
  existingVenues: VenueProfile[],
  existingCards: PhysicalCard[],
  niche: NicheKey = 'cafe',
  cardCount = 1,
  customLabel?: string,
  customMode: CustomNicheMode = 'service'
): { venue: VenueProfile; newCards: PhysicalCard[] } {
  const preset = getBasePresetForNiche(niche, customMode);
  const coverKey = resolveBuiltinNicheKey(niche, customMode);
  const venueNum = existingVenues.length + 1;
  const venueId = `venue-${Date.now()}`;

  const venue: VenueProfile = {
    id: venueId,
    ownerToken: generateOwnerToken(),
    niche,
    customNicheLabel: niche === 'custom' ? customLabel?.trim() || 'Своё дело' : undefined,
    customNicheMode: niche === 'custom' ? customMode : undefined,
    name: `Новое заведение #${venueNum}`,
    tagline: 'Уютная атмосфера, сервис и удобные ссылки в одно касание',
    initials: 'Н',
    coverUrl: DEMO_COVERS[coverKey],
    promoEnabled: true,
    promoText: 'Приятный комплимент за честный отзыв',
    accentColor: preset.defaultAccent,
    surface: preset.defaultSurface,
    cardStyle: 'glass',
    cornerStyle: 'rounded',
    fontStyle: 'modern',
    heroStyle: 'cover',
    avatarShape: 'circle',
    bgPattern: 'aurora',
    statusLabel: preset.defaultStatus,
    address: 'Укажите ваш адрес',
    hours: 'Пн–Вс: 09:00 – 22:00',
    phone: '+375 29 000-00-00',
    internalNote: `Создано в демо (${cardCount} шт.)`,
    wifi: {
      ssid: `Guest_${venueNum}`,
      password: 'welcome2026',
    },
    tips: {
      recipientName: 'Команда заведения',
      cardOrPhone: '+375 29 000-00-00',
      bankLabel: 'Быстрый перевод по номеру',
      presets: ['3 BYN', '5 BYN', '10 BYN'],
    },
    reviews: {
      ratingLabel: '5.0',
      yandexUrl: 'https://yandex.ru/maps',
      googleUrl: 'https://maps.google.com',
      twoGisUrl: 'https://2gis.by',
    },
    menuTitle: preset.defaultMenuTitle,
    showNutrition: preset.defaultShowNutrition,
    blocks: preset.sampleBlocks.map((b, idx) => ({
      ...b,
      id: `blk-${venueId}-${idx + 1}`,
    })),
    menuItems: preset.sampleMenu.map((m, idx) => ({
      ...m,
      id: `mi-${venueId}-${idx + 1}`,
    })),
  };

  const newCards = createBatchPhysicalCards(existingCards, venueId, cardCount);
  return { venue, newCards };
}

export interface ParsedRoute {
  view: AppView;
  target: string; // card slug for 'card', venueId for 'editor', ownerToken for 'owner'
  guestLock: boolean;
}

export function parseHashRoute(state: StudioState): ParsedRoute {
  const hash = window.location.hash.replace(/^#/, '');
  const search = window.location.search;
  const guestLock = search.includes('guest=1') || hash.includes('guest=1');
  const cleanHash = hash.split('?')[0].replace(/^\/+/, '');
  const defaultCardSlug = state.cards[0]?.slug || '0001';

  if (cleanHash === 'admin') {
    return { view: 'admin', target: defaultCardSlug, guestLock: false };
  }

  if (cleanHash.startsWith('owner/')) {
    const token = cleanHash.slice(6).trim();
    return { view: 'owner', target: token, guestLock: false };
  }

  if (cleanHash.startsWith('edit/')) {
    const rawTarget = cleanHash.slice(5);
    const asVenue = state.venues.find((v) => v.id === rawTarget);
    if (asVenue) {
      return { view: 'editor', target: asVenue.id, guestLock: false };
    }
    const asCard = state.cards.find((c) => c.slug === rawTarget);
    if (asCard?.venueId) {
      return { view: 'editor', target: asCard.venueId, guestLock: false };
    }
    return {
      view: 'editor',
      target: state.venues[0]?.id || '',
      guestLock: false,
    };
  }

  if (cleanHash.startsWith('c/')) {
    const slug = cleanHash.slice(2) || defaultCardSlug;
    return { view: 'card', target: slug, guestLock };
  }

  return { view: 'card', target: defaultCardSlug, guestLock };
}

export function buildCardShareUrl(slug: string, guestOnly = false): string {
  const base = `${window.location.origin}${window.location.pathname}`;
  return guestOnly ? `${base}#/c/${slug}?guest=1` : `${base}#/c/${slug}`;
}

export function buildOwnerPortalUrl(ownerToken: string): string {
  const base = `${window.location.origin}${window.location.pathname}`;
  return `${base}#/owner/${ownerToken}`;
}
