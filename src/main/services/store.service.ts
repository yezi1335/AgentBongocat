import Store from 'electron-store'
import { safeStorage } from 'electron'
import type { AppSettings } from '../../shared/types'

interface StoreSchema {
  settings: AppSettings
  encryptedApiKey: string
}

const store = new Store<StoreSchema>({
  defaults: {
    settings: {
      theme: 'dark',
    },
    encryptedApiKey: '',
  },
})

export function getSetting<K extends keyof AppSettings>(key: K): AppSettings[K] {
  return store.get(`settings.${key}` as any)
}

export function setSetting<K extends keyof AppSettings>(key: K, value: AppSettings[K]): void {
  store.set(`settings.${key}` as any, value)
}

export function getApiKey(): string | null {
  const encrypted = store.get('encryptedApiKey')
  if (!encrypted) return null

  try {
    if (safeStorage.isEncryptionAvailable()) {
      return safeStorage.decryptString(Buffer.from(encrypted, 'base64'))
    }
    return encrypted
  } catch {
    return null
  }
}

export function setApiKey(key: string): void {
  if (safeStorage.isEncryptionAvailable()) {
    const encrypted = safeStorage.encryptString(key)
    store.set('encryptedApiKey', encrypted.toString('base64'))
  } else {
    store.set('encryptedApiKey', key)
  }
}

export function hasApiKey(): boolean {
  return !!store.get('encryptedApiKey')
}
