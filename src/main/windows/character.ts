import { BrowserWindow, screen } from 'electron'
import path from 'path'
import { IPC } from '../../shared/ipc-channels'

let characterWindow: BrowserWindow | null = null

export const COLLAPSED_HEIGHT = 200
export const EXPANDED_HEIGHT = 980

export function createCharacterWindow(): BrowserWindow {
  const { width: screenWidth, height: screenHeight } = screen.getPrimaryDisplay().workAreaSize

  characterWindow = new BrowserWindow({
    width: 200,
    height: COLLAPSED_HEIGHT,
    x: screenWidth - 300,
    y: 100,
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
