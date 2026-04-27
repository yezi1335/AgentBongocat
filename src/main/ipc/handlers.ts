import { ipcMain, type BrowserWindow } from 'electron'
import path from 'path'
import fs from 'fs'
import { registerChatHandlers } from './chat.handler'
import { registerSettingsHandlers } from './settings.handler'
import { registerWindowHandlers } from './window.handler'
import { registerInventoryHandlers } from './inventory.handler'
import { IPC } from '../../shared/ipc-channels'

export function registerAllHandlers(getChatWindow: () => BrowserWindow | null): void {
  registerChatHandlers(getChatWindow)
  registerSettingsHandlers()
  registerWindowHandlers()
  registerInventoryHandlers()

  ipcMain.handle(IPC.ASSET_LOAD_ITEM_ICON, async (_event, itemId: string) => {
    const isDev = !!process.env.VITE_DEV_SERVER_URL
    const filePath = isDev
      ? path.join(process.cwd(), 'assets/icons/items', `${itemId}.svg`)
      : path.join(process.resourcesPath, 'icons/items', `${itemId}.svg`)

    try {
      const svg = fs.readFileSync(filePath, 'utf-8')
      return svg
    } catch {
      return null
    }
  })

  ipcMain.handle(IPC.ASSET_LOAD_RIVE, async (_event, filename: string) => {
    // Dev: read from project assets; Prod: read from asar dist
    const isDev = !!process.env.VITE_DEV_SERVER_URL
    const filePath = isDev
      ? path.join(process.cwd(), 'assets/rive', filename)
      : path.join(process.resourcesPath, 'rive', filename)

    console.log('[AgentBongocat] loading rive:', filePath)
    try {
      const buffer = fs.readFileSync(filePath)
      return buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength)
    } catch (err: any) {
      console.error('[AgentBongocat] rive load failed:', err.message)
      return null
    }
  })
}
