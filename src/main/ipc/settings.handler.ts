import { ipcMain } from 'electron'
import { IPC } from '../../shared/ipc-channels'
import * as store from '../services/store.service'
import * as claude from '../services/claude.service'

export function registerSettingsHandlers(): void {
  ipcMain.handle(IPC.SETTINGS_GET, async (_event, key: string) => {
    return store.getSetting(key as any)
  })

  ipcMain.handle(IPC.SETTINGS_SET, async (_event, key: string, value: any) => {
    store.setSetting(key as any, value)
  })

  ipcMain.handle(IPC.SETTINGS_HAS_API_KEY, async () => {
    return store.hasApiKey()
  })

  ipcMain.handle(IPC.SETTINGS_SET_API_KEY, async (_event, key: string) => {
    store.setApiKey(key)
    claude.initializeClient(key)
  })

  ipcMain.handle(IPC.SETTINGS_VALIDATE_KEY, async (_event, key: string) => {
    return claude.validateApiKey(key)
  })
}
