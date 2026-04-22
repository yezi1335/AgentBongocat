import { create } from 'zustand'
import type { Message } from '../../shared/types'

interface ChatState {
  messages: Message[]
  isStreaming: boolean
  currentStreamText: string
  error: string | null

  setMessages: (messages: Message[]) => void
  addMessage: (message: Message) => void
  appendStreamChunk: (chunk: string) => void
  commitStreamMessage: (message: Message) => void
  setStreaming: (streaming: boolean) => void
  setError: (error: string | null) => void
  clearMessages: () => void
}

export const useChatStore = create<ChatState>((set) => ({
  messages: [],
  isStreaming: false,
  currentStreamText: '',
  error: null,

  setMessages: (messages) => set({ messages }),

  addMessage: (message) =>
    set((state) => ({ messages: [...state.messages, message] })),

  appendStreamChunk: (chunk) =>
    set((state) => ({
      currentStreamText: state.currentStreamText + chunk,
    })),

  commitStreamMessage: (message) =>
    set((state) => ({
      messages: [...state.messages, message],
      currentStreamText: '',
      isStreaming: false,
    })),

  setStreaming: (streaming) =>
    set({ isStreaming: streaming, currentStreamText: '', error: null }),

  setError: (error) => set({ error, isStreaming: false, currentStreamText: '' }),

  clearMessages: () => set({ messages: [], currentStreamText: '', error: null }),
}))
