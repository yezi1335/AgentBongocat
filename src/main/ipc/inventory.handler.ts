import { ipcMain } from 'electron'
import { IPC } from '../../shared/ipc-channels'
import {
  getInventoryState,
  addItem,
  removeItem,
  equipItem,
  unequipSlot,
  getEquipped,
  getCraftableInfo,
  craftItems,
} from '../services/inventory.service'
import type { ItemType, Rarity } from '../../shared/types'

export function registerInventoryHandlers(): void {
  ipcMain.handle(IPC.INVENTORY_GET_STATE, () => {
    return getInventoryState()
  })

  ipcMain.handle(IPC.INVENTORY_ADD_ITEM, (_event, itemId: string) => {
    return addItem(itemId)
  })

  ipcMain.handle(IPC.INVENTORY_REMOVE_ITEM, (_event, itemId: string) => {
    return removeItem(itemId)
  })

  ipcMain.handle(IPC.INVENTORY_EQUIP, (_event, itemId: string) => {
    return equipItem(itemId)
  })

  ipcMain.handle(IPC.INVENTORY_UNEQUIP, (_event, slot: ItemType) => {
    return unequipSlot(slot)
  })

  ipcMain.handle(IPC.INVENTORY_GET_EQUIPPED, () => {
    return getEquipped()
  })

  ipcMain.handle(IPC.INVENTORY_GET_CRAFTABLE, () => {
    return getCraftableInfo()
  })

  ipcMain.handle(IPC.INVENTORY_CRAFT, (_event, rarity: Rarity) => {
    return craftItems(rarity)
  })
}
