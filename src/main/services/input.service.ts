import { uIOhook } from 'uiohook-napi'
import { BrowserWindow, systemPreferences } from 'electron'
import { IPC } from '../../shared/ipc-channels'

let started = false

export function startInputListener(getCharacterWindow: () => BrowserWindow | null): void {
  if (started) return

  if (process.platform === 'darwin') {
    const trusted = systemPreferences.isTrustedAccessibilityClient(true)
    if (!trusted) {
      console.log('[Input] Accessibility permission not granted. Tap animation disabled.')
      console.log('[Input] Grant permission in System Settings > Privacy & Security > Accessibility, then restart.')
      return
    }
  }

  started = true
  let isLeft = true
  const heldKeys = new Set<number>()

  const sendTap = () => {
    const side = isLeft ? 'left' : 'right'
    isLeft = !isLeft

    const win = getCharacterWindow()
    if (win && !win.isDestroyed()) {
      win.webContents.send(IPC.INPUT_TAP, side)
    }
  }

  uIOhook.on('keydown', (e) => {
    if (heldKeys.has(e.keycode)) return
    heldKeys.add(e.keycode)
    sendTap()
  })

  uIOhook.on('keyup', (e) => {
    heldKeys.delete(e.keycode)
  })

  uIOhook.on('mousedown', sendTap)

  try {
    uIOhook.start()
    console.log('[Input] Global input listener started.')
  } catch (err: any) {
    console.error('[Input] Failed to start:', err.message)
    started = false
  }
}

export function stopInputListener(): void {
  if (!started) return
  uIOhook.stop()
  started = false
}
