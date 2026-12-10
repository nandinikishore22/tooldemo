import type { VaultRecord } from '../types'

const VAULT_STORAGE_KEY = 'krypt-vault-v1'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isVaultRecord(value: unknown): value is VaultRecord {
  if (!isRecord(value)) {
    return false
  }
  const kdf = value.kdf
  return (
    value.version === 1 &&
    value.algorithm === 'AES-256-GCM' &&
    isRecord(kdf) &&
    kdf.name === 'PBKDF2' &&
    kdf.hash === 'SHA-256' &&
    typeof kdf.iterations === 'number' &&
    kdf.iterations > 0 &&
    typeof kdf.salt === 'string' &&
    typeof value.credentialId === 'string' &&
    value.credentialId.length > 0 &&
    typeof value.iv === 'string' &&
    value.iv.length > 0 &&
    typeof value.ciphertext === 'string' &&
    value.ciphertext.length > 0 &&
    typeof value.publicKey === 'string' &&
    value.publicKey.startsWith('ssh-rsa ') &&
    typeof value.fingerprint === 'string' &&
    value.fingerprint.startsWith('SHA256:') &&
    typeof value.createdAt === 'string'
  )
}

export function loadVault(): {
  record: VaultRecord | null
  error: string | null
} {
  try {
    const raw = localStorage.getItem(VAULT_STORAGE_KEY)
    if (!raw) {
      return { record: null, error: null }
    }
    const parsed: unknown = JSON.parse(raw)
    if (!isVaultRecord(parsed)) {
      return {
        record: null,
        error: 'The saved vault data is invalid or corrupted.',
      }
    }
    return { record: parsed, error: null }
  } catch {
    return {
      record: null,
      error: 'The saved vault data could not be read.',
    }
  }
}

export function saveVault(record: VaultRecord): void {
  localStorage.setItem(VAULT_STORAGE_KEY, JSON.stringify(record))
}

export function deleteVault(): void {
  localStorage.removeItem(VAULT_STORAGE_KEY)
}
