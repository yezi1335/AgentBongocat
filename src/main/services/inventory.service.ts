import Store from 'electron-store'
import type { CraftableInfo, CraftResult, EquippedItems, InventoryState, ItemType, OwnedItem, Rarity } from '../../shared/types'
import { getItemById, ITEM_CATALOG, RARITY_UPGRADE } from '../../shared/items'

interface InventorySchema {
  inventory: InventoryState
}

const store = new Store<InventorySchema>({
  name: 'inventory',
  defaults: {
    inventory: {
      owned: [],
      equipped: {
        skin: null,
        hat: null,
        face: null,
        face_skin: null,
      },
    },
  },
})

export function getInventoryState(): InventoryState {
  return store.get('inventory')
}

export function getOwnedItems(): OwnedItem[] {
  return store.get('inventory.owned') as OwnedItem[]
}

export function getEquipped(): EquippedItems {
  return store.get('inventory.equipped') as EquippedItems
}

export function addItem(itemId: string): OwnedItem | null {
  const def = getItemById(itemId)
  if (!def) return null

  const owned = getOwnedItems()
  const entry: OwnedItem = { itemId, acquiredAt: Date.now() }
  store.set('inventory.owned', [...owned, entry])
  return entry
}

export function removeItem(itemId: string): boolean {
  const owned = getOwnedItems()
  const idx = owned.findIndex((o) => o.itemId === itemId)
  if (idx === -1) return false

  // Unequip if currently equipped
  const equipped = getEquipped()
  const def = getItemById(itemId)
  if (def && equipped[def.type] === itemId) {
    store.set(`inventory.equipped.${def.type}`, null)
  }

  owned.splice(idx, 1)
  store.set('inventory.owned', owned)
  return true
}

export function equipItem(itemId: string): EquippedItems | null {
  const def = getItemById(itemId)
  if (!def) return null

  // Must own the item
  const owned = getOwnedItems()
  if (!owned.find((o) => o.itemId === itemId)) return null

  const equipped = getEquipped()
  equipped[def.type] = itemId
  store.set('inventory.equipped', equipped)
  return equipped
}

export function unequipSlot(slot: ItemType): EquippedItems {
  const equipped = getEquipped()
  equipped[slot] = null
  store.set('inventory.equipped', equipped)
  return equipped
}

// --- Craft System ---

const CRAFT_COST = 9

/**
 * Get craftable info for each rarity.
 * Equipped items are protected (1 copy per equipped slot),
 * but extra copies of equipped items can be used as materials.
 */
export function getCraftableInfo(): CraftableInfo[] {
  const owned = getOwnedItems()
  const equipped = getEquipped()

  // Set of currently equipped itemIds
  const equippedIds = new Set(
    Object.values(equipped).filter((id): id is string => id !== null)
  )

  // Count per rarity, accounting for equipped protection
  const rarities: Rarity[] = ['common', 'uncommon', 'rare', 'epic', 'legendary']
  return rarities.map((rarity) => {
    // All owned items of this rarity
    const ownedOfRarity = owned.filter((o) => {
      const def = getItemById(o.itemId)
      return def && def.rarity === rarity
    })
    const total = ownedOfRarity.length

    // Count how many equipped items belong to this rarity (1 protected per slot)
    const protectedCount = [...equippedIds].filter((id) => {
      const def = getItemById(id)
      return def && def.rarity === rarity
    }).length

    const craftable = Math.max(0, total - protectedCount)

    return {
      rarity,
      total,
      craftable,
      canCraft: craftable >= CRAFT_COST,
      nextRarity: RARITY_UPGRADE[rarity],
    }
  })
}

/**
 * Craft: consume 9 items of the given rarity, produce 1 random item of the next rarity.
 * Returns the new item, or null if not enough craftable materials.
 */
export function craftItems(rarity: Rarity): CraftResult | null {
  const nextRarity = RARITY_UPGRADE[rarity]
  if (!nextRarity) return null // legendary can't be crafted up

  const owned = getOwnedItems()
  const equipped = getEquipped()
  const equippedIds = new Set(
    Object.values(equipped).filter((id): id is string => id !== null)
  )

  // Collect indices of consumable items (skip 1 protected copy per equipped itemId)
  const protectedUsed = new Set<string>() // track which equipped ids already had their 1 protection
  const consumableIndices: number[] = []

  for (let i = 0; i < owned.length; i++) {
    const def = getItemById(owned[i].itemId)
    if (!def || def.rarity !== rarity) continue

    // If this item is equipped and we haven't protected it yet, skip it
    if (equippedIds.has(owned[i].itemId) && !protectedUsed.has(owned[i].itemId)) {
      protectedUsed.add(owned[i].itemId)
      continue
    }

    consumableIndices.push(i)
  }

  if (consumableIndices.length < CRAFT_COST) return null

  // Pick the first 9 consumable items to remove
  const toRemove = consumableIndices.slice(0, CRAFT_COST)

  // Remove from owned (reverse order to preserve indices)
  const newOwned = [...owned]
  for (const idx of toRemove.sort((a, b) => b - a)) {
    newOwned.splice(idx, 1)
  }

  // Pick a random item of the next rarity from catalog (excluding riveId 0 defaults)
  const candidates = ITEM_CATALOG.filter((item) => item.rarity === nextRarity && item.riveId !== 0)
  if (candidates.length === 0) return null

  const newItemDef = candidates[Math.floor(Math.random() * candidates.length)]
  const newEntry: OwnedItem = { itemId: newItemDef.id, acquiredAt: Date.now() }
  newOwned.push(newEntry)

  store.set('inventory.owned', newOwned)

  return { newItem: newItemDef, consumedCount: CRAFT_COST }
}
