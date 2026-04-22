import { ipcMain, type BrowserWindow } from 'electron'
import { IPC } from '../../shared/ipc-channels'
import * as claude from '../services/claude.service'
import * as history from '../services/history.service'
import type { Message } from '../../shared/types'

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

export function registerChatHandlers(getChatWindow: () => BrowserWindow | null): void {
  ipcMain.handle(IPC.CHAT_SEND_MESSAGE, async (_event, content: string) => {
    const userMessage: Message = {
      id: generateId(),
      role: 'user',
      content,
      timestamp: Date.now(),
    }
    history.addMessage(userMessage)

    const messages = history.getMessages()
    const chatWindow = getChatWindow()

    await claude.streamMessage(messages, {
      onChunk: (text) => {
        chatWindow?.webContents.send(IPC.CHAT_STREAM_CHUNK, text)
      },
      onComplete: (fullText) => {
        const assistantMessage: Message = {
          id: generateId(),
          role: 'assistant',
          content: fullText,
          timestamp: Date.now(),
        }
        history.addMessage(assistantMessage)
        chatWindow?.webContents.send(IPC.CHAT_STREAM_END, assistantMessage)
      },
      onError: (error) => {
        chatWindow?.webContents.send(IPC.CHAT_STREAM_ERROR, error)
      },
    })
  })

  ipcMain.handle(IPC.CHAT_STOP_STREAM, async () => {
    claude.abortStream()
  })

  ipcMain.handle(IPC.CHAT_LOAD_HISTORY, async () => {
    return history.getMessages()
  })

  ipcMain.handle(IPC.CHAT_CLEAR_HISTORY, async () => {
    history.clearHistory()
    return []
  })
}
