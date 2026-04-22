import { BrowserWindow } from 'electron'
import path from 'path'
import { getCharacterWindow } from './character'

let chatWindow: BrowserWindow | null = null

export function createChatWindow(): BrowserWindow {
  chatWindow = new BrowserWindow({
    width: 380,
    height: 520,
    show: false,
    frame: false,
    alwaysOnTop: true,
    resizable: true,
    minimizable: false,
    maximizable: false,
    skipTaskbar: true,
    backgroundColor: '#1a1b26',
    minWidth: 320,
    minHeight: 400,
    webPreferences: {
      preload: path.join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  })

  chatWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true })

  chatWindow.on('close', (e) => {
    e.preventDefault()
    chatWindow?.hide()
  })

  chatWindow.on('closed', () => {
    chatWindow = null
  })

  return chatWindow
}

export function getChatWindow(): BrowserWindow | null {
  return chatWindow
}

export function toggleChatWindow(): void {
  if (!chatWindow) return

  if (chatWindow.isVisible()) {
    chatWindow.hide()
  } else {
    positionChatWindow()
    chatWindow.show()
    chatWindow.focus()
  }
}

function positionChatWindow(): void {
  const charWin = getCharacterWindow()
  if (!charWin || !chatWindow) return

  const charBounds = charWin.getBounds()
  const chatBounds = chatWindow.getBounds()

  chatWindow.setPosition(
    charBounds.x - chatBounds.width - 10,
    charBounds.y,
  )
}
