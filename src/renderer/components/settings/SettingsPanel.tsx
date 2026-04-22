import { useSettings } from '../../hooks/useSettings'
import { ApiKeyInput } from './ApiKeyInput'

interface SettingsPanelProps {
  onBack: () => void
}

export function SettingsPanel({ onBack }: SettingsPanelProps) {
  const { hasApiKey, isValidating, saveApiKey } = useSettings()

  return (
    <div className="flex flex-col h-screen bg-chat-bg">
      {/* Title bar */}
      <div className="drag-region flex items-center gap-3 px-4 py-2.5 border-b border-chat-border">
        <button
          onClick={onBack}
          className="no-drag text-chat-muted hover:text-chat-text transition-colors"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>
        <span className="text-xs font-medium text-chat-muted">Settings</span>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-4 py-4 no-drag">
        <div className="space-y-6">
          {/* API Key Section */}
          <div>
            <h3 className="text-sm font-medium text-chat-text mb-3">AI Configuration</h3>
            {hasApiKey && (
              <p className="text-green-400 text-xs mb-3">API key is configured</p>
            )}
            <ApiKeyInput onSave={saveApiKey} isValidating={isValidating} />
          </div>

          {/* About Section */}
          <div className="pt-4 border-t border-chat-border">
            <h3 className="text-sm font-medium text-chat-text mb-2">About</h3>
            <p className="text-xs text-chat-muted">
              AgentBongocat v0.1.0
            </p>
            <p className="text-xs text-chat-muted mt-1">
              Powered by Claude (Anthropic)
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
