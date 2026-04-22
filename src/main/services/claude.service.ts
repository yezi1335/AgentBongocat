import Anthropic from '@anthropic-ai/sdk'
import type { Message } from '../../shared/types'

const SYSTEM_PROMPT = `You are AgentBongocat, a friendly and helpful cat assistant that lives on the user's desktop.
You are curious, playful, and knowledgeable. You speak in a warm, concise style.
You can help with coding, writing, research, and general questions.
Keep responses concise unless the user asks for detail.
You can communicate in any language the user uses.`

let client: Anthropic | null = null
let currentAbortController: AbortController | null = null

export function initializeClient(apiKey: string): void {
  client = new Anthropic({ apiKey })
}

export function isClientReady(): boolean {
  return client !== null
}

export interface StreamCallbacks {
  onChunk: (text: string) => void
  onComplete: (fullText: string) => void
  onError: (error: string) => void
}

export async function streamMessage(
  messages: Message[],
  callbacks: StreamCallbacks,
): Promise<void> {
  if (!client) {
    callbacks.onError('API key not configured')
    return
  }

  currentAbortController = new AbortController()

  const apiMessages = messages.map((m) => ({
    role: m.role as 'user' | 'assistant',
    content: m.content,
  }))

  let fullText = ''

  try {
    const stream = client.messages.stream(
      {
        model: 'claude-sonnet-4-20250514',
        max_tokens: 4096,
        system: SYSTEM_PROMPT,
        messages: apiMessages,
      },
      { signal: currentAbortController.signal },
    )

    stream.on('text', (text) => {
      fullText += text
      callbacks.onChunk(text)
    })

    await stream.finalMessage()
    callbacks.onComplete(fullText)
  } catch (error: any) {
    if (error.name === 'AbortError') {
      callbacks.onComplete(fullText)
      return
    }
    callbacks.onError(error.message || 'Unknown error')
  } finally {
    currentAbortController = null
  }
}

export function abortStream(): void {
  currentAbortController?.abort()
  currentAbortController = null
}

export async function validateApiKey(apiKey: string): Promise<boolean> {
  try {
    const testClient = new Anthropic({ apiKey })
    await testClient.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1,
      messages: [{ role: 'user', content: 'hi' }],
    })
    return true
  } catch {
    return false
  }
}
