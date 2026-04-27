import type { Message, InventoryState, EquippedItems, OwnedItem, ItemType, CraftableInfo, CraftResult, Rarity } from '../../shared/types'

export interface ElectronAPI {
  chat: {
    sendMessage(content: string): Promise<void>
    stopStream(): Promise<void>
    loadHistory(): Promise<Message[]>
    clearHistory(): Promise<Message[]>
    onStreamChunk(callback: (chunk: string) => void): () => void
    onStreamEnd(callback: (message: Message) => void): () => void
    onStreamError(callback: (error: string) => void): () => void
  }
  settings: {
    get(key: string): Promise<any>
    set(key: string, value: any): Promise<void>
    hasApiKey(): Promise<boolean>
    setApiKey(key: string): Promise<void>
    validateApiKey(key: string): Promise<boolean>
  }
  assets: {
    loadRive(filename: string): Promise<ArrayBuffer | null>
    loadItemIcon(itemId: string): Promise<string | null>
  }
  input: {
    onTap(callback: (side: 'left' | 'right') => void): () => void
    onActivity(callback: (active: boolean) => void): () => void
  }
  window: {
    toggleChat(): Promise<void>
    savePosition(bounds: { x: number; y: number; width: number; height: number }): Promise<void>
    getPosition(): Promise<{ x: number; y: number; width: number; height: number } | undefined>
    setIgnoreMouse(ignore: boolean): void
    moveBy(dx: number, dy: number): void
    expandMenu(menuHeight: number): void
    collapseMenu(): void
    onBlur(callback: () => void): () => void
  }
  inventory: {
    getState(): Promise<InventoryState>
    addItem(itemId: string): Promise<OwnedItem | null>
    removeItem(itemId: string): Promise<boolean>
    equip(itemId: string): Promise<EquippedItems | null>
    unequip(slot: ItemType): Promise<EquippedItems>
    getEquipped(): Promise<EquippedItems>
    getCraftable(): Promise<CraftableInfo[]>
    craft(rarity: Rarity): Promise<CraftResult | null>
  }
}

declare global {
  interface Window {
    electronAPI: ElectronAPI
  }
}
