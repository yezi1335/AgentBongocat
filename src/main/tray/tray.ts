import { Tray, Menu, nativeImage, app } from 'electron'
import path from 'path'
import { getCharacterWindow } from '../windows/character'
import { toggleChatWindow, getChatWindow } from '../windows/chat'

let tray: Tray | null = null

export function createTray(): Tray {
  // Dev: project root / Prod: app resources
  const isDev = !!process.env.VITE_DEV_SERVER_URL
  const iconPath = isDev
    ? path.join(process.cwd(), 'assets/icons/Agent_Bongocat_icon.png')
    : path.join(process.resourcesPath, 'icons/Agent_Bongocat_icon.png')

  let icon: nativeImage
  try {
    icon = nativeImage.createFromPath(iconPath).resize({ width: 18, height: 18 })
  } catch {
    icon = nativeImage.createEmpty()
  }

  tray = new Tray(icon)
  tray.setToolTip('AgentBongocat')

  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'Show Character',
      click: () => {
        getCharacterWindow()?.show()
      },
    },
    {
      label: 'Toggle Chat',
      click: () => {
        toggleChatWindow()
      },
    },
    { type: 'separator' },
    {
      label: 'Quit',
      click: () => {
        getChatWindow()?.destroy()
        getCharacterWindow()?.destroy()
        app.quit()
      },
    },
  ])

  tray.setContextMenu(contextMenu)
  return tray
}
