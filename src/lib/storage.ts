import { INITIAL_CARDS, NICHE_PRESETS } from '../data/presets';
import { AppView, NicheKey, VenueCard } from '../types/card';

const STORAGE_KEY = 'moonweb_tap_cards_v1';

export function loadCards(): VenueCard[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_CARDS;
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed) || parsed.length === 0) return INITIAL_CARDS;
    return parsed as VenueCard[];
  } catch {
    return INITIAL_CARDS;
  }
}

export function saveCards(cards: VenueCard[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cards));
  } catch {
    // Ignore quota errors in restricted/incognito environments
  }
}

export function resetAllCards(): VenueCard[] {
  saveCards(INITIAL_CARDS);
  return INITIAL_CARDS;
}

export function computeInitials(name: string): string {
  const cleaned = name.replace(/[«»"']/g, '').trim();
  if (!cleaned) return 'M';
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    // Prefer the quoted brand word if second word looks like brand name
    const second = words[1];
    if (second && /^[A-Za-zА-Яа-яЁё]/.test(second)) {
      return second[0].toUpperCase();
    }
  }
  return cleaned[0].toUpperCase();
}

export function createBlankCard(existing: VenueCard[], niche: NicheKey = 'cafe'): VenueCard {
  const maxSerial = existing.reduce((max, c) => {
    const num = parseInt(c.serial, 10);
    return Number.isNaN(num) ? max : Math.max(max, num);
  }, 0);
  const nextSerial = String(maxSerial + 1).padStart(4, '0');
  const preset = NICHE_PRESETS[niche];

  return {
    id: `card-${nextSerial}-${Date.now()}`,
    serial: nextSerial,
    slug: nextSerial,
    niche,
    configured: true,
    name: `Новое заведение #${nextSerial}`,
    tagline: 'Уютная атмосфера, сервис и удобные ссылки в одно касание',
    initials: 'N',
    accentColor: preset.defaultAccent,
    surface: preset.defaultSurface,
    statusLabel: preset.defaultStatus,
    address: 'Укажите ваш адрес',
    hours: 'Пн–Вс: 09:00 – 22:00',
    phone: '+375 29 000-00-00',
    taps: 0,
    internalNote: `Создано в демо-режиме для карты № ${nextSerial}`,
    wifi: {
      ssid: `Guest_${nextSerial}`,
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
    blocks: preset.sampleBlocks.map((b, idx) => ({
      ...b,
      id: `b-${nextSerial}-${idx + 1}`,
    })),
    menuItems: preset.sampleMenu.map((m, idx) => ({
      ...m,
      id: `m-${nextSerial}-${idx + 1}`,
    })),
  };
}

export interface ParsedRoute {
  view: AppView;
  slug: string;
  guestLock: boolean;
}

export function parseHashRoute(cards: VenueCard[]): ParsedRoute {
  const hash = window.location.hash.replace(/^#/, '');
  const search = window.location.search;
  const guestLock = search.includes('guest=1') || hash.includes('guest=1');
  const cleanHash = hash.split('?')[0].replace(/^\/+/, '');

  if (cleanHash === 'admin') {
    return { view: 'admin', slug: cards[0]?.slug || '0001', guestLock: false };
  }

  if (cleanHash.startsWith('edit/')) {
    const slug = cleanHash.slice(5) || cards[0]?.slug || '0001';
    return { view: 'editor', slug, guestLock: false };
  }

  if (cleanHash.startsWith('c/')) {
    const slug = cleanHash.slice(2) || cards[0]?.slug || '0001';
    return { view: 'card', slug, guestLock };
  }

  return { view: 'card', slug: cards[0]?.slug || '0001', guestLock };
}

export function buildCardShareUrl(slug: string, guestOnly = false): string {
  const base = `${window.location.origin}${window.location.pathname}`;
  return guestOnly ? `${base}#/c/${slug}?guest=1` : `${base}#/c/${slug}`;
}
