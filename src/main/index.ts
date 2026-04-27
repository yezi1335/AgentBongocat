import { app, BrowserWindow } from 'electron'
import path from 'path'
import { createCharacterWindow } from './windows/character'
import { createChatWindow, getChatWindow } from './windows/chat'
import { registerAllHandlers } from './ipc/handlers'
import { createTray } from './tray/tray'
import { initializeClient } from './services/claude.service'
import { getApiKey } from './services/store.service'
import { startInputListener, stopInputListener } from './services/input.service'
import { getCharacterWindow } from './windows/character'
import { addItem } from './services/inventory.service'
import { ITEM_CATALOG } from '../shared/items'

let characterWindow: BrowserWindow | null = null
let chatWindow: BrowserWindow | null = null

function loadURL(win: BrowserWindow, hash: string): void {
  if (process.env.VITE_DEV_SERVER_URL) {
    win.loadURL(`${process.env.VITE_DEV_SERVER_URL}#${hash}`)
  } else {
    win.loadFile(path.join(__dirname, '../index.html'), { hash })
  }
}

app.whenReady().then(() => {
  const apiKey = getApiKey()
  if (apiKey) {
    initializeClient(apiKey)
  }

  // Seed all catalog items into inventory (non-legendary get 2 copies for testing)
  for (const item of ITEM_CATALOG) {
    addItem(item.id)
    if (item.rarity !== 'legendary') {
      addItem(item.id)
    }
  }

  registerAllHandlers(() => getChatWindow())

  characterWindow = createCharacterWindow()
  chatWindow = createChatWindow()

  loadURL(characterWindow, '/character')
  loadURL(chatWindow, '/chat')

  characterWindow.webContents.on('did-finish-load', () => {
    characterWindow?.show()
    if (process.platform === 'darwin') {
      app.dock?.hide()
      app.dock?.show()
    }
  })
  characterWindow.webContents.on('console-message', (_e, _level, msg) => {
    console.log('[char]', msg)
  })

  createTray()

  startInputListener(() => getCharacterWindow())
})

app.on('window-all-closed', () => {
  stopInputListener()
  app.quit()
})

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    characterWindow = createCharacterWindow()
    chatWindow = createChatWindow()
    loadURL(characterWindow, '/character')
    loadURL(chatWindow, '/chat')
  }
})
