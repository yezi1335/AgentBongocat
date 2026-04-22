import { app } from 'electron'
import fs from 'fs'
import path from 'path'
import type { Conversation, Message } from '../../shared/types'

const getConversationsDir = () => {
  const dir = path.join(app.getPath('userData'), 'conversations')
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true })
  }
  return dir
}

let activeConversationId: string | null = null

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

export function getActiveConversation(): Conversation {
  if (activeConversationId) {
    const conv = loadConversation(activeConversationId)
    if (conv) return conv
  }
  return createConversation()
}

export function createConversation(): Conversation {
  const conv: Conversation = {
    id: generateId(),
    title: 'New Chat',
    messages: [],
    createdAt: Date.now(),
    updatedAt: Date.now(),
  }
  activeConversationId = conv.id
  saveConversation(conv)
  return conv
}

export function loadConversation(id: string): Conversation | null {
  const filePath = path.join(getConversationsDir(), `${id}.json`)
  try {
    const data = fs.readFileSync(filePath, 'utf-8')
    return JSON.parse(data)
  } catch {
    return null
  }
}

export function saveConversation(conv: Conversation): void {
  const filePath = path.join(getConversationsDir(), `${conv.id}.json`)
  conv.updatedAt = Date.now()
  fs.writeFileSync(filePath, JSON.stringify(conv, null, 2), 'utf-8')
}

export function addMessage(message: Message): Conversation {
  const conv = getActiveConversation()
  conv.messages.push(message)
  saveConversation(conv)
  return conv
}

export function getMessages(): Message[] {
  return getActiveConversation().messages
}

export function clearHistory(): Conversation {
  const conv = getActiveConversation()
  const filePath = path.join(getConversationsDir(), `${conv.id}.json`)
  try {
    fs.unlinkSync(filePath)
  } catch { /* ignore */ }
  activeConversationId = null
  return createConversation()
}
