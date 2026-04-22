import { ipcMain, type BrowserWindow } from 'electron'
import path from 'path'
import fs from 'fs'
import { registerChatHandlers } from './chat.handler'
import { registerSettingsHandlers } from './settings.handler'
import { registerWindowHandlers } from './window.handler'
import { IPC } from '../../shared/ipc-channels'

export function registerAllHandlers(getChatWindow: () => BrowserWindow | null): void {
  registerChatHandlers(getChatWindow)
  registerSettingsHandlers()
  registerWindowHandlers()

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
