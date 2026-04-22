import { useState } from 'react'

interface ApiKeyInputProps {
  onSave: (key: string) => Promise<boolean>
  isValidating: boolean
}

export function ApiKeyInput({ onSave, isValidating }: ApiKeyInputProps) {
  const [key, setKey] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const handleSave = async () => {
    if (!key.trim()) return
    setError('')
    setSuccess(false)

    const valid = await onSave(key.trim())
    if (valid) {
      setSuccess(true)
      setKey('')
    } else {
      setError('Invalid API key')
    }
  }

  return (
    <div className="space-y-3">
      <label className="block text-xs text-chat-muted">Anthropic API Key</label>
      <div className="flex gap-2">
        <input
          type="password"
          value={key}
          onChange={(e) => setKey(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSave()}
          placeholder="sk-ant-..."
          className="flex-1 bg-chat-input text-chat-text text-sm rounded-lg px-3 py-2 outline-none placeholder:text-chat-muted"
        />
        <button
          onClick={handleSave}
          disabled={!key.trim() || isValidating}
          className="px-3 py-2 bg-chat-user text-white text-xs rounded-lg disabled:opacity-50 hover:bg-chat-user/80 transition-colors"
        >
          {isValidating ? 'Checking...' : 'Save'}
        </button>
      </div>
      {error && <p className="text-red-400 text-xs">{error}</p>}
      {success && <p className="text-green-400 text-xs">API key saved successfully!</p>}
    </div>
  )
}
