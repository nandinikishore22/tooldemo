import type { UnlockedVault, VaultRecord } from '../types'
import {
  base64ToBytes,
  bytesToBase64,
  toBufferSource,
  utf8Decode,
  utf8Encode,
} from './encoding'
import {
  computeFingerprint,
  encodeSshRsaPublicKey,
  parseSshRsaPrivateKey,
} from './sshParser'

const VAULT_VERSION = 1 as const
const VAULT_ALGORITHM = 'AES-256-GCM' as const
const KDF_ITERATIONS = 600000
const AES_ALGORITHM = { name: 'AES-GCM', length: 256 } as const

export const VAULT_KDF_ITERATIONS = KDF_ITERATIONS
export const VAULT_PASSWORD_MIN_LENGTH = 10

export function randomBytes(length: number): Uint8Array {
  return crypto.getRandomValues(new Uint8Array(length))
}

export function zeroBytes(...values: Array<Uint8Array | null | undefined>) {
  for (const value of values) {
    value?.fill(0)
  }
}

function buildVaultAad(meta: {
  version: number
  publicKey: string
  fingerprint: string
}): Uint8Array {
  return utf8Encode(
    JSON.stringify({
      version: meta.version,
      publicKey: meta.publicKey,
      fingerprint: meta.fingerprint,
    }),
  )
}

function pkcs8ToPem(bytes: Uint8Array): string {
  const base64 = bytesToBase64(bytes)
  const lines = base64.match(/.{1,64}/g) ?? [base64]
  return `-----BEGIN PRIVATE KEY-----\n${lines.join('\n')}\n-----END PRIVATE KEY-----\n`
}

export async function generateVaultKeyPair(): Promise<{
  privateKeyText: string
  publicKeyText: string
  fingerprint: string
}> {
  const keyPair = await crypto.subtle.generateKey(
    {
      name: 'RSA-OAEP',
      modulusLength: 2048,
      publicExponent: new Uint8Array([1, 0, 1]),
      hash: 'SHA-256',
    },
    true,
    ['encrypt', 'decrypt'],
  )

  const publicJwk = await crypto.subtle.exportKey('jwk', keyPair.publicKey)
  if (!publicJwk.n || !publicJwk.e) {
    throw new Error('Unable to export the generated public key')
  }
  const publicKey = encodeSshRsaPublicKey(publicJwk.n, publicJwk.e, 'krypt')
  const fingerprint = await computeFingerprint(publicKey.blob)

  const pkcs8 = new Uint8Array(
    await crypto.subtle.exportKey('pkcs8', keyPair.privateKey),
  )
  const privateKeyText = pkcs8ToPem(pkcs8)
  zeroBytes(pkcs8)

  return { privateKeyText, publicKeyText: publicKey.text, fingerprint }
}

export async function deriveVaultKey(
  password: string,
  salt: Uint8Array,
  iterations = KDF_ITERATIONS,
): Promise<CryptoKey> {
  const passwordKey = await crypto.subtle.importKey(
    'raw',
    toBufferSource(utf8Encode(password)),
    'PBKDF2',
    false,
    ['deriveKey'],
  )
  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: toBufferSource(salt),
      iterations,
      hash: 'SHA-256',
    },
    passwordKey,
    AES_ALGORITHM,
    false,
    ['encrypt', 'decrypt'],
  )
}

export async function encryptVaultPrivateKey(
  privateKeyText: string,
  vaultKey: CryptoKey,
  meta: { version: number; publicKey: string; fingerprint: string },
): Promise<{ iv: Uint8Array; ciphertext: Uint8Array }> {
  const iv = randomBytes(12)
  const ciphertext = new Uint8Array(
    await crypto.subtle.encrypt(
      {
        name: 'AES-GCM',
        iv: toBufferSource(iv),
        additionalData: toBufferSource(buildVaultAad(meta)),
      },
      vaultKey,
      toBufferSource(utf8Encode(privateKeyText)),
    ),
  )
  return { iv, ciphertext }
}

export async function decryptVaultPrivateKey(
  record: VaultRecord,
  vaultKey: CryptoKey,
): Promise<string> {
  const plaintext = await crypto.subtle.decrypt(
    {
      name: 'AES-GCM',
      iv: toBufferSource(base64ToBytes(record.iv)),
      additionalData: toBufferSource(buildVaultAad(record)),
    },
    vaultKey,
    toBufferSource(base64ToBytes(record.ciphertext)),
  )
  return utf8Decode(new Uint8Array(plaintext))
}

export async function buildVaultRecord(input: {
  password: string
  privateKeyText: string
  publicKeyText: string
  fingerprint: string
  credentialId: string
}): Promise<{ record: VaultRecord; vaultKey: CryptoKey; privateKey: CryptoKey }> {
  const salt = randomBytes(32)
  const vaultKey = await deriveVaultKey(input.password, salt)
  const iv = randomBytes(12)
  const ciphertext = new Uint8Array(
    await crypto.subtle.encrypt(
      {
        name: 'AES-GCM',
        iv: toBufferSource(iv),
        additionalData: toBufferSource(
          buildVaultAad({
            version: VAULT_VERSION,
            publicKey: input.publicKeyText,
            fingerprint: input.fingerprint,
          }),
        ),
      },
      vaultKey,
      toBufferSource(utf8Encode(input.privateKeyText)),
    ),
  )

  const record: VaultRecord = {
    version: VAULT_VERSION,
    algorithm: VAULT_ALGORITHM,
    kdf: {
      name: 'PBKDF2',
      hash: 'SHA-256',
      iterations: KDF_ITERATIONS,
      salt: bytesToBase64(salt),
    },
    credentialId: input.credentialId,
    iv: bytesToBase64(iv),
    ciphertext: bytesToBase64(ciphertext),
    publicKey: input.publicKeyText,
    fingerprint: input.fingerprint,
    createdAt: new Date().toISOString(),
  }

  const parsed = await parseSshRsaPrivateKey(input.privateKeyText)
  if (parsed.fingerprint !== input.fingerprint) {
    throw new Error('Generated private key does not match its public key')
  }

  return { record, vaultKey, privateKey: parsed.privateKey }
}

export async function unlockVault(
  record: VaultRecord,
  password: string,
): Promise<UnlockedVault> {
  const vaultKey = await deriveVaultKey(
    password,
    base64ToBytes(record.kdf.salt),
    record.kdf.iterations,
  )

  let privateKeyText: string
  try {
    privateKeyText = await decryptVaultPrivateKey(record, vaultKey)
  } catch {
    throw new Error('Incorrect vault password or corrupted vault data')
  }

  const parsed = await parseSshRsaPrivateKey(privateKeyText)
  if (parsed.fingerprint !== record.fingerprint) {
    throw new Error('Vault key fingerprint does not match the stored public key')
  }

  return {
    record,
    vaultKey,
    privateKey: parsed.privateKey,
    publicKey: record.publicKey,
    fingerprint: record.fingerprint,
  }
}

export async function privateKeyTextFromRecord(
  unlocked: UnlockedVault,
): Promise<string> {
  return decryptVaultPrivateKey(unlocked.record, unlocked.vaultKey)
}

export async function parseAndValidatePrivateKey(
  privateKeyText: string,
  expectedFingerprint?: string,
): Promise<{
  fingerprint: string
  publicKeyText: string
  privateKey: CryptoKey
}> {
  const parsed = await parseSshRsaPrivateKey(privateKeyText)
  if (expectedFingerprint && parsed.fingerprint !== expectedFingerprint) {
    throw new Error('Private key does not match the public key fingerprint')
  }
  const publicKey = encodeSshRsaPublicKey(parsed.n, parsed.e, 'krypt')
  return {
    fingerprint: parsed.fingerprint,
    publicKeyText: publicKey.text,
    privateKey: parsed.privateKey,
  }
}

export function createVaultAad(record: VaultRecord): Uint8Array {
  return buildVaultAad(record)
}
