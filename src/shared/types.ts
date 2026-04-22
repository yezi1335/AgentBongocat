export interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: number
  interrupted?: boolean
}

export interface Conversation {
  id: string
  title: string
  messages: Message[]
  createdAt: number
  updatedAt: number
}

export interface AppSettings {
  windowBounds?: {
    x: number
    y: number
    width: number
    height: number
  }
  chatBounds?: {
    x: number
    y: number
    width: number
    height: number
  }
  theme: 'dark' | 'light'
}

export interface StreamChunk {
  type: 'text_delta'
  text: string
}

export interface StreamEnd {
  type: 'message_complete'
  message: Message
}

export interface StreamError {
  type: 'error'
  error: string
}
