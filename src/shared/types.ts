export interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: number
  interrupted?: boolean
}

export interface Conversation {
  id: string
  title: string
  messages: Message[]
  createdAt: number
  updatedAt: number
}

export interface AppSettings {
  windowBounds?: {
    x: number
    y: number
    width: number
    height: number
  }
  chatBounds?: {
    x: number
    y: number
    width: number
    height: number
  }
  theme: 'dark' | 'light'
}

export interface StreamChunk {
  type: 'text_delta'
  text: string
}

export interface StreamEnd {
  type: 'message_complete'
  message: Message
}

export interface StreamError {
  type: 'error'
  error: string
}

// --- Inventory System ---

export type ItemType = 'skin' | 'hat' | 'face' | 'face_skin'

export type Rarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary'

export interface ItemDef {
  id: string            // e.g. "skin_01", "hat_03"
  type: ItemType
  riveId: number        // the number sent to Rive DataBinding
  name: string
  rarity: Rarity
}

/** One per slot — maps ItemType → equipped item id (or null) */
export interface EquippedItems {
  skin: string | null
  hat: string | null
  face: string | null
  face_skin: string | null
}

/** A single owned item instance */
export interface OwnedItem {
  itemId: string        // references ItemDef.id
  acquiredAt: number    // timestamp
}

export interface InventoryState {
  owned: OwnedItem[]
  equipped: EquippedItems
}

/** Craft result returned after combining 9 items */
export interface CraftResult {
  newItem: ItemDef
  consumedCount: number  // always 9
}

/** Per-rarity craftable count info */
export interface CraftableInfo {
  rarity: Rarity
  total: number       // total owned of this rarity
  craftable: number   // available for crafting (excluding 1 equipped copy per slot)
  canCraft: boolean   // craftable >= 9
  nextRarity: Rarity | null
}

/** Maps ItemType → Rive DataBinding variable name */
export const ITEM_TYPE_TO_RIVE: Record<ItemType, string> = {
  skin: 'item_skin_id',
  hat: 'item_hat_id',
  face: 'item_face_id',
  face_skin: 'item_face_skin_id',
}
