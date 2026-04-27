import { BrowserWindow, screen } from 'electron'
import path from 'path'
import { IPC } from '../../shared/ipc-channels'

let characterWindow: BrowserWindow | null = null

export function createCharacterWindow(): BrowserWindow {
  const { width: screenWidth } = screen.getPrimaryDisplay().workAreaSize

  // Start at full expanded height (180 base + 800 menu) to avoid resize artifacts.
  // CSS clip controls visible area; transparent pixels pass through mouse events on macOS.
  const fullHeight = 980
  characterWindow = new BrowserWindow({
    width: 200,
    height: fullHeight,
    x: screenWidth - 250,
    y: 50 - 800,
    transparent: true,
    frame: false,
    alwaysOnTop: true,
    hasShadow: false,
    resizable: false,
    skipTaskbar: true,
    focusable: true,
    webPreferences: {
      preload: path.join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  })

  characterWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true })

  // Allow clicks to pass through transparent areas; opaque pixels (character, menu) still receive clicks
  characterWindow.setIgnoreMouseEvents(true, { forward: true })

  characterWindow.on('blur', () => {
    characterWindow?.webContents.send(IPC.WINDOW_BLUR)
  })

  characterWindow.on('closed', () => {
    characterWindow = null
  })

  return characterWindow
}

export function getCharacterWindow(): BrowserWindow | null {
  return characterWindow
}
