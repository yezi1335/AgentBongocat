import { ipcMain } from 'electron'
import { IPC } from '../../shared/ipc-channels'
import { toggleChatWindow } from '../windows/chat'
import { getCharacterWindow } from '../windows/character'
import * as store from '../services/store.service'

export function registerWindowHandlers(): void {
  ipcMain.handle(IPC.WINDOW_TOGGLE_CHAT, async () => {
    toggleChatWindow()
  })

  ipcMain.handle(IPC.WINDOW_SAVE_POSITION, async (_event, bounds: any) => {
    store.setSetting('windowBounds', bounds)
  })

  ipcMain.handle(IPC.WINDOW_GET_POSITION, async () => {
    return store.getSetting('windowBounds')
  })

  ipcMain.on(IPC.WINDOW_MOVE_BY, (_event, dx: number, dy: number) => {
    const win = getCharacterWindow()
    if (win) {
      const [x, y] = win.getPosition()
      win.setPosition(x + dx, y + dy)
    }
  })

  // Menu expand/collapse: no-ops — window starts at full size, CSS clip controls visibility
  ipcMain.on(IPC.WINDOW_EXPAND_MENU, () => {})
  ipcMain.on(IPC.WINDOW_COLLAPSE_MENU, () => {})

  ipcMain.on(IPC.WINDOW_SET_IGNORE_MOUSE, (_event, ignore: boolean) => {
    const win = getCharacterWindow()
    if (win) {
      win.setIgnoreMouseEvents(ignore, { forward: true })
    }
  })
}
