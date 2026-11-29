import { NICHE_PRESETS } from '../data/presets';
import {
  CustomNicheMode,
  NicheEditorConfig,
  NicheKey,
  NichePresetTemplate,
  VenueProfile,
} from '../types/card';

export function getBasePresetForNiche(
  niche: NicheKey,
  customMode: CustomNicheMode = 'service'
): NichePresetTemplate {
  if (niche !== 'custom') {
    return NICHE_PRESETS[niche] || NICHE_PRESETS.service;
  }
  if (customMode === 'food') return NICHE_PRESETS.cafe;
  if (customMode === 'shop') return NICHE_PRESETS.shop;
  return NICHE_PRESETS.service;
}

export function resolveVenueNicheEditor(venue: VenueProfile): NicheEditorConfig {
  const base = getBasePresetForNiche(venue.niche, venue.customNicheMode);
  if (venue.niche !== 'custom') return base.editor;

  const customName = venue.customNicheLabel?.trim();
  if (!customName) return base.editor;

  if (venue.customNicheMode === 'food') {
    return {
      ...base.editor,
      sectionTitle: `Меню: ${customName}`,
    };
  }
  if (venue.customNicheMode === 'shop') {
    return {
      ...base.editor,
      sectionTitle: `Каталог: ${customName}`,
    };
  }
  return {
    ...base.editor,
    sectionTitle: `Прайс и услуги: ${customName}`,
  };
}

export function resolveVenueNicheLabel(venue: VenueProfile): string {
  if (venue.niche === 'custom') {
    return venue.customNicheLabel?.trim() || 'Своя ниша';
  }
  return NICHE_PRESETS[venue.niche]?.shortLabel || 'Бизнес';
}
