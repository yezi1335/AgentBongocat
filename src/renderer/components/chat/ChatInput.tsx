import { useState, useCallback, useRef, useEffect } from 'react'

interface ChatInputProps {
  onSend: (content: string) => void
  onStop: () => void
  isStreaming: boolean
  disabled?: boolean
}

export function ChatInput({ onSend, onStop, isStreaming, disabled }: ChatInputProps) {
  const [text, setText] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const handleSend = useCallback(() => {
    if (text.trim() && !isStreaming && !disabled) {
      onSend(text)
      setText('')
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto'
      }
    }
  }, [text, isStreaming, disabled, onSend])

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault()
        handleSend()
      }
    },
    [handleSend],
  )

  const handleInput = useCallback(() => {
    const textarea = textareaRef.current
    if (textarea) {
      textarea.style.height = 'auto'
      textarea.style.height = `${Math.min(textarea.scrollHeight, 120)}px`
    }
  }, [])

  useEffect(() => {
    textareaRef.current?.focus()
  }, [])

  return (
    <div className="flex items-end gap-2 p-3 border-t border-chat-border bg-chat-bg no-drag">
      <textarea
        ref={textareaRef}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={handleKeyDown}
        onInput={handleInput}
        placeholder={disabled ? 'API key required...' : 'Type a message...'}
        disabled={disabled}
        rows={1}
        className="flex-1 resize-none bg-chat-input text-chat-text text-sm rounded-xl px-4 py-2.5 outline-none placeholder:text-chat-muted disabled:opacity-50 max-h-[120px]"
      />
      {isStreaming ? (
        <button
          onClick={onStop}
          className="shrink-0 w-9 h-9 rounded-full bg-red-500/80 hover:bg-red-500 flex items-center justify-center transition-colors"
          title="Stop"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="white">
            <rect x="2" y="2" width="10" height="10" rx="1" />
          </svg>
        </button>
      ) : (
        <button
          onClick={handleSend}
          disabled={!text.trim() || disabled}
          className="shrink-0 w-9 h-9 rounded-full bg-chat-user hover:bg-chat-user/80 disabled:opacity-30 disabled:hover:bg-chat-user flex items-center justify-center transition-colors"
          title="Send"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="22" y1="2" x2="11" y2="13" />
            <polygon points="22 2 15 22 11 13 2 9 22 2" />
          </svg>
        </button>
      )}
    </div>
  )
}
