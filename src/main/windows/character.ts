import { BrowserWindow, screen } from 'electron'
import path from 'path'

let characterWindow: BrowserWindow | null = null

export function createCharacterWindow(): BrowserWindow {
  const { width: screenWidth } = screen.getPrimaryDisplay().workAreaSize

  characterWindow = new BrowserWindow({
    width: 200,
    height: 200,
    x: screenWidth - 250,
    y: 50,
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

  characterWindow.on('closed', () => {
    characterWindow = null
  })

  return characterWindow
}

export function getCharacterWindow(): BrowserWindow | null {
  return characterWindow
}
