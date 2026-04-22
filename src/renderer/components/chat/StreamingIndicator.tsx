import ReactMarkdown from 'react-markdown'

interface StreamingIndicatorProps {
  text: string
}

export function StreamingIndicator({ text }: StreamingIndicatorProps) {
  return (
    <div className="flex justify-start mb-3">
      <div className="max-w-[85%] rounded-2xl rounded-bl-md bg-chat-panel text-chat-text px-4 py-2.5 text-sm leading-relaxed">
        {text ? (
          <div className="markdown-content">
            <ReactMarkdown>{text}</ReactMarkdown>
            <span className="inline-block w-2 h-4 bg-chat-user ml-0.5 animate-pulse" />
          </div>
        ) : (
          <div className="flex items-center gap-1.5 py-1">
            <span className="w-2 h-2 bg-chat-muted rounded-full animate-bounce [animation-delay:0ms]" />
            <span className="w-2 h-2 bg-chat-muted rounded-full animate-bounce [animation-delay:150ms]" />
            <span className="w-2 h-2 bg-chat-muted rounded-full animate-bounce [animation-delay:300ms]" />
          </div>
        )}
      </div>
    </div>
  )
}
