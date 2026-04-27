import { contextBridge, ipcRenderer } from 'electron'
import { IPC } from '../shared/ipc-channels'

contextBridge.exposeInMainWorld('electronAPI', {
  chat: {
    sendMessage: (content: string) => ipcRenderer.invoke(IPC.CHAT_SEND_MESSAGE, content),
    stopStream: () => ipcRenderer.invoke(IPC.CHAT_STOP_STREAM),
    loadHistory: () => ipcRenderer.invoke(IPC.CHAT_LOAD_HISTORY),
    clearHistory: () => ipcRenderer.invoke(IPC.CHAT_CLEAR_HISTORY),
    onStreamChunk: (callback: (chunk: string) => void) => {
      const handler = (_event: any, chunk: string) => callback(chunk)
      ipcRenderer.on(IPC.CHAT_STREAM_CHUNK, handler)
      return () => ipcRenderer.removeListener(IPC.CHAT_STREAM_CHUNK, handler)
    },
    onStreamEnd: (callback: (message: any) => void) => {
      const handler = (_event: any, message: any) => callback(message)
      ipcRenderer.on(IPC.CHAT_STREAM_END, handler)
      return () => ipcRenderer.removeListener(IPC.CHAT_STREAM_END, handler)
    },
    onStreamError: (callback: (error: string) => void) => {
      const handler = (_event: any, error: string) => callback(error)
      ipcRenderer.on(IPC.CHAT_STREAM_ERROR, handler)
      return () => ipcRenderer.removeListener(IPC.CHAT_STREAM_ERROR, handler)
    },
  },
  settings: {
    get: (key: string) => ipcRenderer.invoke(IPC.SETTINGS_GET, key),
    set: (key: string, value: any) => ipcRenderer.invoke(IPC.SETTINGS_SET, key, value),
    hasApiKey: () => ipcRenderer.invoke(IPC.SETTINGS_HAS_API_KEY),
    setApiKey: (key: string) => ipcRenderer.invoke(IPC.SETTINGS_SET_API_KEY, key),
    validateApiKey: (key: string) => ipcRenderer.invoke(IPC.SETTINGS_VALIDATE_KEY, key),
  },
  assets: {
    loadRive: (filename: string) => ipcRenderer.invoke(IPC.ASSET_LOAD_RIVE, filename),
    loadItemIcon: (itemId: string) => ipcRenderer.invoke(IPC.ASSET_LOAD_ITEM_ICON, itemId),
  },
  input: {
    onTap: (callback: (side: 'left' | 'right') => void) => {
      const handler = (_event: any, side: 'left' | 'right') => callback(side)
      ipcRenderer.on(IPC.INPUT_TAP, handler)
      return () => ipcRenderer.removeListener(IPC.INPUT_TAP, handler)
    },
    onActivity: (callback: (active: boolean) => void) => {
      const handler = (_event: any, active: boolean) => callback(active)
      ipcRenderer.on(IPC.INPUT_ACTIVITY, handler)
      return () => ipcRenderer.removeListener(IPC.INPUT_ACTIVITY, handler)
    },
  },
  window: {
    toggleChat: () => ipcRenderer.invoke(IPC.WINDOW_TOGGLE_CHAT),
    savePosition: (bounds: any) => ipcRenderer.invoke(IPC.WINDOW_SAVE_POSITION, bounds),
    getPosition: () => ipcRenderer.invoke(IPC.WINDOW_GET_POSITION),
    setIgnoreMouse: (ignore: boolean) => ipcRenderer.send(IPC.WINDOW_SET_IGNORE_MOUSE, ignore),
    moveBy: (dx: number, dy: number) => ipcRenderer.send(IPC.WINDOW_MOVE_BY, dx, dy),
    expandMenu: (menuHeight: number) => ipcRenderer.send(IPC.WINDOW_EXPAND_MENU, menuHeight),
    collapseMenu: () => ipcRenderer.send(IPC.WINDOW_COLLAPSE_MENU),
    onBlur: (callback: () => void) => {
      const handler = () => callback()
      ipcRenderer.on(IPC.WINDOW_BLUR, handler)
      return () => ipcRenderer.removeListener(IPC.WINDOW_BLUR, handler)
    },
  },
  inventory: {
    getState: () => ipcRenderer.invoke(IPC.INVENTORY_GET_STATE),
    addItem: (itemId: string) => ipcRenderer.invoke(IPC.INVENTORY_ADD_ITEM, itemId),
    removeItem: (itemId: string) => ipcRenderer.invoke(IPC.INVENTORY_REMOVE_ITEM, itemId),
    equip: (itemId: string) => ipcRenderer.invoke(IPC.INVENTORY_EQUIP, itemId),
    unequip: (slot: string) => ipcRenderer.invoke(IPC.INVENTORY_UNEQUIP, slot),
    getEquipped: () => ipcRenderer.invoke(IPC.INVENTORY_GET_EQUIPPED),
    getCraftable: () => ipcRenderer.invoke(IPC.INVENTORY_GET_CRAFTABLE),
    craft: (rarity: string) => ipcRenderer.invoke(IPC.INVENTORY_CRAFT, rarity),
  },
})
