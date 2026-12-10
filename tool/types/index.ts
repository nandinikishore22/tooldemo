export interface Contact {
  id: string
  name: string
  publicKey: string
  fingerprint: string
  createdAt: string
}

export interface SenderMetadata {
  encryptedAt: string
  timezone: string
  os: string
  browser: string
  userAgent: string
  screenResolution: string
  language: string
}

export type PayloadType = 'text' | 'file'

export interface EnvelopePayloadMeta {
  type: PayloadType
  filename?: string
  mime?: string
}

export interface EncryptedEnvelope {
  version: '1.0'
  algorithm: 'AES-256-GCM+RSA-OAEP-256'
  recipientFingerprint: string
  encryptedKey: string
  iv: string
  ciphertext: string
  senderMetadataRaw: string
  payload?: EnvelopePayloadMeta
}

export type VaultStatus = 'loading' | 'empty' | 'locked' | 'unlocked'

export interface VaultRecord {
  version: 1
  algorithm: 'AES-256-GCM'
  kdf: {
    name: 'PBKDF2'
    hash: 'SHA-256'
    iterations: 600000
    salt: string
  }
  credentialId: string
  iv: string
  ciphertext: string
  publicKey: string
  fingerprint: string
  createdAt: string
}

export interface UnlockedVault {
  record: VaultRecord
  vaultKey: CryptoKey
  privateKey: CryptoKey
  publicKey: string
  fingerprint: string
}

export interface ParsedBackup {
  privateKeyText: string
  publicKeyText: string
  fingerprint: string
}
