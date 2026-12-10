import type {
  EncryptedEnvelope,
  EnvelopePayloadMeta,
  SenderMetadata,
} from '../types'
import {
  base64ToBytes,
  bytesToBase64,
  toBufferSource,
  utf8Encode,
} from './encoding'
import { parseSshRsaPrivateKey, parseSshRsaPublicKey } from './sshParser'

const VERSION = '1.0'
const ALGORITHM = 'AES-256-GCM+RSA-OAEP-256'
const RSA_ALGORITHM = { name: 'RSA-OAEP' } as const
const AES_ALGORITHM = { name: 'AES-GCM', length: 256 } as const
const REQUIRED_FIELDS = [
  'version',
  'algorithm',
  'recipientFingerprint',
  'encryptedKey',
  'iv',
  'ciphertext',
  'senderMetadataRaw',
] as const

export interface EncryptOptions {
  data: Uint8Array
  recipientPublicKey: string
  metadata: SenderMetadata
  payload?: EnvelopePayloadMeta
}

export interface DecryptResult {
  data: Uint8Array
  metadata: SenderMetadata
  envelope: EncryptedEnvelope
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export async function encryptSecret(
  options: EncryptOptions,
): Promise<string> {
  const recipient = await parseSshRsaPublicKey(options.recipientPublicKey)
  const senderMetadataRaw = JSON.stringify(options.metadata)
  const additionalData = utf8Encode(senderMetadataRaw)

  const aesKey = await crypto.subtle.generateKey(
    AES_ALGORITHM,
    true,
    ['encrypt'],
  )
  const iv = crypto.getRandomValues(new Uint8Array(12))

  const ciphertext = await crypto.subtle.encrypt(
    {
      name: 'AES-GCM',
      iv: toBufferSource(iv),
      additionalData: toBufferSource(additionalData),
    },
    aesKey,
    toBufferSource(options.data),
  )

  const rawAesKey = await crypto.subtle.exportKey('raw', aesKey)
  const encryptedKey = await crypto.subtle.encrypt(
    RSA_ALGORITHM,
    recipient.cryptoKey,
    rawAesKey,
  )

  const envelope: EncryptedEnvelope = {
    version: VERSION,
    algorithm: ALGORITHM,
    recipientFingerprint: recipient.fingerprint,
    encryptedKey: bytesToBase64(new Uint8Array(encryptedKey)),
    iv: bytesToBase64(iv),
    ciphertext: bytesToBase64(new Uint8Array(ciphertext)),
    senderMetadataRaw,
    ...(options.payload ? { payload: options.payload } : {}),
  }

  return JSON.stringify(envelope, null, 2)
}

export function parseEnvelope(text: string): EncryptedEnvelope {
  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch {
    throw new Error('Invalid encrypted file: expected JSON content')
  }

  if (!isRecord(parsed)) {
    throw new Error('Invalid encrypted file: expected a JSON object')
  }

  for (const field of REQUIRED_FIELDS) {
    if (typeof parsed[field] !== 'string') {
      throw new Error(`Invalid encrypted file: missing or invalid "${field}"`)
    }
  }

  if (parsed.version !== VERSION) {
    throw new Error(`Unsupported encrypted file version: ${String(parsed.version)}`)
  }

  if (parsed.algorithm !== ALGORITHM) {
    throw new Error(`Unsupported encryption algorithm: ${String(parsed.algorithm)}`)
  }

  if (parsed.payload !== undefined) {
    const payload = parsed.payload
    if (
      !isRecord(payload) ||
      (payload.type !== 'text' && payload.type !== 'file')
    ) {
      throw new Error('Invalid encrypted file: malformed payload metadata')
    }
  }

  return parsed as unknown as EncryptedEnvelope
}

export async function decryptSecret(input: {
  envelopeText: string
  privateKey: string
}): Promise<DecryptResult> {
  const envelope = parseEnvelope(input.envelopeText)
  const parsedKey = await parseSshRsaPrivateKey(input.privateKey)
  return decryptEnvelopeWithKey(
    envelope,
    parsedKey.privateKey,
    parsedKey.fingerprint,
  )
}

export async function decryptSecretWithCryptoKey(input: {
  envelopeText: string
  privateKey: CryptoKey
  fingerprint: string
}): Promise<DecryptResult> {
  const envelope = parseEnvelope(input.envelopeText)
  return decryptEnvelopeWithKey(
    envelope,
    input.privateKey,
    input.fingerprint,
  )
}

async function decryptEnvelopeWithKey(
  envelope: EncryptedEnvelope,
  privateKey: CryptoKey,
  fingerprint: string,
): Promise<DecryptResult> {
  if (fingerprint !== envelope.recipientFingerprint) {
    throw new Error(
      'Key mismatch: This file was not encrypted for this private key',
    )
  }

  const encryptedKey = base64ToBytes(envelope.encryptedKey)

  let rawAesKey: ArrayBuffer
  try {
    rawAesKey = await crypto.subtle.decrypt(
      RSA_ALGORITHM,
      privateKey,
      toBufferSource(encryptedKey),
    )
  } catch {
    throw new Error(
      'Unable to unwrap the file key. The encrypted file or private key may be corrupted.',
    )
  }

  const aesKey = await crypto.subtle.importKey(
    'raw',
    rawAesKey,
    { name: 'AES-GCM' },
    false,
    ['decrypt'],
  )

  const iv = base64ToBytes(envelope.iv)
  const ciphertext = base64ToBytes(envelope.ciphertext)
  const additionalData = utf8Encode(envelope.senderMetadataRaw)

  let plaintext: ArrayBuffer
  try {
    plaintext = await crypto.subtle.decrypt(
      {
        name: 'AES-GCM',
        iv: toBufferSource(iv),
        additionalData: toBufferSource(additionalData),
      },
      aesKey,
      toBufferSource(ciphertext),
    )
  } catch {
    throw new Error(
      'Decryption failed: the file was tampered with or was corrupted (integrity check failed).',
    )
  }

  let metadata: SenderMetadata
  try {
    metadata = JSON.parse(envelope.senderMetadataRaw) as SenderMetadata
  } catch {
    throw new Error('Decrypted metadata is not valid JSON')
  }

  return {
    data: new Uint8Array(plaintext),
    metadata,
    envelope,
  }
}
