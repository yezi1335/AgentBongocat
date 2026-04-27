import type { ItemDef, Rarity } from './types'

/** Rarity progression for crafting: 9 of current → 1 of next */
export const RARITY_UPGRADE: Record<Rarity, Rarity | null> = {
  common: 'uncommon',
  uncommon: 'rare',
  rare: 'epic',
  epic: 'legendary',
  legendary: null,
}


/**
 * Master item catalog.
 * Add new items here — riveId maps to the Rive DataBinding number for each type.
 * id format: "{type}_{riveId padded to 2 digits}" e.g. "skin_00", "hat_03"
 */
export const ITEM_CATALOG: ItemDef[] = [
  // --- Skins ---
  { id: 'skin_00', type: 'skin', riveId: 0, name: 'Default Skin', rarity: 'common' },
  { id: 'skin_01', type: 'skin', riveId: 1, name: 'Skin 01', rarity: 'uncommon' },
  { id: 'skin_02', type: 'skin', riveId: 2, name: 'Calico Cat', rarity: 'uncommon' },
  { id: 'skin_03', type: 'skin', riveId: 3, name: 'Ara Cat', rarity: 'legendary' },

  // --- Hats ---
  { id: 'hat_00', type: 'hat', riveId: 0, name: 'No Hat', rarity: 'common' },
  { id: 'hat_01', type: 'hat', riveId: 1, name: 'Pink Ribbon', rarity: 'common' },
  { id: 'hat_02', type: 'hat', riveId: 2, name: 'Black Ribbon', rarity: 'common' },
  { id: 'hat_03', type: 'hat', riveId: 3, name: 'Flower Crown', rarity: 'uncommon' },

  // --- Face ---
  { id: 'face_00', type: 'face', riveId: 0, name: 'No Face', rarity: 'common' },
  { id: 'face_01', type: 'face', riveId: 1, name: 'Hip Style Sunglasses', rarity: 'rare' },

  // --- Face Skin ---
  { id: 'face_skin_00', type: 'face_skin', riveId: 0, name: 'No Face Skin', rarity: 'common' },
  { id: 'face_skin_01', type: 'face_skin', riveId: 1, name: 'Whiskers', rarity: 'common' },
]

export function getItemById(id: string): ItemDef | undefined {
  return ITEM_CATALOG.find((item) => item.id === id)
}

export function getItemsByType(type: ItemDef['type']): ItemDef[] {
  return ITEM_CATALOG.filter((item) => item.type === type)
}
