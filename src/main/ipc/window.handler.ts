import { ipcMain } from 'electron'
import { IPC } from '../../shared/ipc-channels'
import { toggleChatWindow } from '../windows/chat'
import { getCharacterWindow, COLLAPSED_HEIGHT, EXPANDED_HEIGHT } from '../windows/character'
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

  // Menu expand: grow window upward (keep bottom edge fixed)
  ipcMain.on(IPC.WINDOW_EXPAND_MENU, () => {
    const win = getCharacterWindow()
    if (!win) return
    const [x, y] = win.getPosition()
    const dy = EXPANDED_HEIGHT - COLLAPSED_HEIGHT
    win.setBounds({ x, y: y - dy, width: 200, height: EXPANDED_HEIGHT })
  })

  // Menu collapse: shrink window upward (keep bottom edge fixed)
  ipcMain.on(IPC.WINDOW_COLLAPSE_MENU, () => {
    const win = getCharacterWindow()
    if (!win) return
    const [x, y] = win.getPosition()
    const dy = EXPANDED_HEIGHT - COLLAPSED_HEIGHT
    win.setBounds({ x, y: y + dy, width: 200, height: COLLAPSED_HEIGHT })
  })

  ipcMain.on(IPC.WINDOW_SET_IGNORE_MOUSE, (_event, ignore: boolean) => {
    const win = getCharacterWindow()
    if (win) {
      win.setIgnoreMouseEvents(ignore, { forward: true })
    }
  })
}
