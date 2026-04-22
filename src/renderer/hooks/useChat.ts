import { useEffect, useCallback } from 'react'
import { useChatStore } from '../stores/chatStore'
import type { Message } from '../../shared/types'

export function useChat() {
  const {
    messages,
    isStreaming,
    currentStreamText,
    error,
    addMessage,
    appendStreamChunk,
    commitStreamMessage,
    setStreaming,
    setError,
    setMessages,
    clearMessages,
  } = useChatStore()

  useEffect(() => {
    // Load history on mount
    window.electronAPI.chat.loadHistory().then((history) => {
      if (history?.length) setMessages(history)
    })

    // Subscribe to stream events
    const unsubChunk = window.electronAPI.chat.onStreamChunk((chunk) => {
      appendStreamChunk(chunk)
    })

    const unsubEnd = window.electronAPI.chat.onStreamEnd((message: Message) => {
      commitStreamMessage(message)
    })

    const unsubError = window.electronAPI.chat.onStreamError((err) => {
      setError(err)
    })

    return () => {
      unsubChunk()
      unsubEnd()
      unsubError()
    }
  }, [])

  const sendMessage = useCallback(
    async (content: string) => {
      if (!content.trim() || isStreaming) return

      const userMessage: Message = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
        role: 'user',
        content: content.trim(),
        timestamp: Date.now(),
      }

      addMessage(userMessage)
      setStreaming(true)

      try {
        await window.electronAPI.chat.sendMessage(content.trim())
      } catch (err: any) {
        setError(err.message || 'Failed to send message')
      }
    },
    [isStreaming, addMessage, setStreaming, setError],
  )

  const stopStream = useCallback(async () => {
    await window.electronAPI.chat.stopStream()
  }, [])

  const clearChat = useCallback(async () => {
    await window.electronAPI.chat.clearHistory()
    clearMessages()
  }, [clearMessages])

  return {
    messages,
    isStreaming,
    currentStreamText,
    error,
    sendMessage,
    stopStream,
    clearChat,
  }
}
