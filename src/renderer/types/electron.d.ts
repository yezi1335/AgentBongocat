import type { Message } from '../../shared/types'

export interface ElectronAPI {
  chat: {
    sendMessage(content: string): Promise<void>
    stopStream(): Promise<void>
    loadHistory(): Promise<Message[]>
    clearHistory(): Promise<Message[]>
    onStreamChunk(callback: (chunk: string) => void): () => void
    onStreamEnd(callback: (message: Message) => void): () => void
    onStreamError(callback: (error: string) => void): () => void
  }
  settings: {
    get(key: string): Promise<any>
    set(key: string, value: any): Promise<void>
    hasApiKey(): Promise<boolean>
    setApiKey(key: string): Promise<void>
    validateApiKey(key: string): Promise<boolean>
  }
  assets: {
    loadRive(filename: string): Promise<ArrayBuffer | null>
  }
  input: {
    onTap(callback: (side: 'left' | 'right') => void): () => void
    onActivity(callback: (active: boolean) => void): () => void
  }
  window: {
    toggleChat(): Promise<void>
    savePosition(bounds: { x: number; y: number; width: number; height: number }): Promise<void>
    getPosition(): Promise<{ x: number; y: number; width: number; height: number } | undefined>
    setIgnoreMouse(ignore: boolean): void
    moveBy(dx: number, dy: number): void
  }
}

declare global {
  interface Window {
    electronAPI: ElectronAPI
  }
}
