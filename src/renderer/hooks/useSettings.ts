import { useState, useCallback, useEffect } from 'react'

export function useSettings() {
  const [hasApiKey, setHasApiKey] = useState(false)
  const [isValidating, setIsValidating] = useState(false)

  useEffect(() => {
    window.electronAPI.settings.hasApiKey().then(setHasApiKey)
  }, [])

  const saveApiKey = useCallback(async (key: string): Promise<boolean> => {
    setIsValidating(true)
    try {
      const valid = await window.electronAPI.settings.validateApiKey(key)
      if (valid) {
        await window.electronAPI.settings.setApiKey(key)
        setHasApiKey(true)
        return true
      }
      return false
    } finally {
      setIsValidating(false)
    }
  }, [])

  return { hasApiKey, isValidating, saveApiKey }
}
