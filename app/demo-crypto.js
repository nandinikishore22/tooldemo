// Browser-only crypto for the website demo.
// Mirrors the real tool's envelope format (version 1.0, AES-256-GCM+RSA-OAEP-256),
// so what the demo shows is exactly what the tool produces.

const VERSION = '1.0'
const ALGORITHM = 'AES-256-GCM+RSA-OAEP-256'

const enc = new TextEncoder()
const dec = new TextDecoder()

export function bytesToBase64(bytes) {
  let s = ''
  for (let i = 0; i < bytes.length; i += 0x8000) {
    s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000))
  }
  return btoa(s)
}

export function base64ToBytes(b64) {
  const s = atob(b64)
  const out = new Uint8Array(s.length)
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i)
  return out
}

function base64UrlToBytes(b64url) {
  const b64 = b64url.replace(/-/g, '+').replace(/_/g, '/')
  return base64ToBytes(b64 + '='.repeat((4 - (b64.length % 4)) % 4))
}

// OpenSSH wire format helpers
function u32(n) {
  return new Uint8Array([(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255])
}
function sshString(bytes) {
  const out = new Uint8Array(4 + bytes.length)
  out.set(u32(bytes.length))
  out.set(bytes, 4)
  return out
}
function mpint(bytes) {
  let i = 0
  while (i < bytes.length - 1 && bytes[i] === 0) i++
  let b = bytes.subarray(i)
  if (b[0] & 0x80) {
    const padded = new Uint8Array(b.length + 1)
    padded.set(b, 1)
    b = padded
  }
  return sshString(b)
}
function concat(...parts) {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0))
  let o = 0
  for (const p of parts) {
    out.set(p, o)
    o += p.length
  }
  return out
}

async function fingerprint(blob) {
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', blob))
  return `SHA256:${bytesToBase64(digest).replace(/=+$/, '')}`
}

/** Generates an RSA-2048 key pair like the tool's vault does. */
export async function generateKeyPair() {
  const keyPair = await crypto.subtle.generateKey(
    { name: 'RSA-OAEP', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' },
    true,
    ['encrypt', 'decrypt'],
  )
  const jwk = await crypto.subtle.exportKey('jwk', keyPair.publicKey)
  const blob = concat(sshString(enc.encode('ssh-rsa')), mpint(base64UrlToBytes(jwk.e)), mpint(base64UrlToBytes(jwk.n)))
  return {
    publicKey: keyPair.publicKey,
    privateKey: keyPair.privateKey,
    sshPublicKey: `ssh-rsa ${bytesToBase64(blob)} demo@krypt`,
    fingerprint: await fingerprint(blob),
  }
}

function detectBrowser() {
  const brands = navigator.userAgentData?.brands?.filter((b) => !/not.?a.?brand/i.test(b.brand))
  if (brands?.length) {
    const b = brands.find((x) => /google chrome|microsoft edge|opera|firefox|safari|chromium/i.test(x.brand)) || brands[0]
    return `${b.brand} ${b.version}`
  }
  const ua = navigator.userAgent
  if (/edg\//i.test(ua)) return 'Microsoft Edge'
  if (/opr\//i.test(ua)) return 'Opera'
  if (/firefox\//i.test(ua)) return 'Firefox'
  if (/chrome\//i.test(ua)) return 'Chrome'
  if (/safari\//i.test(ua)) return 'Safari'
  return 'Unknown'
}

export function collectSenderMetadata() {
  return {
    encryptedAt: new Date().toISOString(),
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Unknown',
    os: navigator.userAgentData?.platform || navigator.platform || 'Unknown',
    browser: detectBrowser(),
    userAgent: navigator.userAgent,
    screenResolution: `${window.screen.width}x${window.screen.height}`,
    language: navigator.language || 'Unknown',
  }
}

/** Same steps as the tool: one-time AES key, metadata as AAD, key wrapped with RSA-OAEP. */
export async function encryptBytes(data, recipient, payload = { type: 'text' }) {
  const senderMetadataRaw = JSON.stringify(collectSenderMetadata())
  const aesKey = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt'])
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const ciphertext = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv, additionalData: enc.encode(senderMetadataRaw) },
    aesKey,
    data,
  )
  const rawKey = await crypto.subtle.exportKey('raw', aesKey)
  const encryptedKey = await crypto.subtle.encrypt({ name: 'RSA-OAEP' }, recipient.publicKey, rawKey)
  const envelope = {
    version: VERSION,
    algorithm: ALGORITHM,
    recipientFingerprint: recipient.fingerprint,
    encryptedKey: bytesToBase64(new Uint8Array(encryptedKey)),
    iv: bytesToBase64(iv),
    ciphertext: bytesToBase64(new Uint8Array(ciphertext)),
    senderMetadataRaw,
    payload,
  }
  return JSON.stringify(envelope, null, 2)
}

export function encryptText(text, recipient) {
  return encryptBytes(enc.encode(text), recipient, { type: 'text' })
}

const REQUIRED = ['version', 'algorithm', 'recipientFingerprint', 'encryptedKey', 'iv', 'ciphertext', 'senderMetadataRaw']

/** Reads a received file and checks it looks like a Krypt envelope. */
export function parseEnvelope(text) {
  let env
  try {
    env = JSON.parse(text)
  } catch {
    throw new Error('This is not an encrypted Krypt file. Choose the .encrypted.txt file you downloaded.')
  }
  if (!env || typeof env !== 'object' || REQUIRED.some((k) => typeof env[k] !== 'string')) {
    throw new Error('This is not an encrypted Krypt file. Choose the .encrypted.txt file you downloaded.')
  }
  if (env.version !== VERSION || env.algorithm !== ALGORITHM) {
    throw new Error('Unsupported file version or algorithm.')
  }
  return env
}

/** Decrypts and verifies, failing loudly on wrong key or tampering. */
export async function decryptEnvelope(envelopeText, keys) {
  const env = parseEnvelope(envelopeText)
  if (env.recipientFingerprint !== keys.fingerprint) {
    throw new Error('Key mismatch: this file was not encrypted for this key. Files from an earlier visit cannot be opened, because the demo key is new each time.')
  }
  let rawKey
  try {
    rawKey = await crypto.subtle.decrypt({ name: 'RSA-OAEP' }, keys.privateKey, base64ToBytes(env.encryptedKey))
  } catch {
    throw new Error('Unable to unwrap the file key. The file may be corrupted.')
  }
  const aesKey = await crypto.subtle.importKey('raw', rawKey, { name: 'AES-GCM' }, false, ['decrypt'])
  let plain
  try {
    plain = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: base64ToBytes(env.iv), additionalData: enc.encode(env.senderMetadataRaw) },
      aesKey,
      base64ToBytes(env.ciphertext),
    )
  } catch {
    throw new Error('Integrity check failed: the file or its sender details were modified.')
  }
  return {
    data: new Uint8Array(plain),
    metadata: JSON.parse(env.senderMetadataRaw),
    payload: env.payload || { type: 'text' },
  }
}

export function decodeText(bytes) {
  return dec.decode(bytes)
}

/** Flips one character of the authenticated sender details, like an attacker would. */
export function tamper(envelopeText) {
  const env = JSON.parse(envelopeText)
  const meta = JSON.parse(env.senderMetadataRaw)
  meta.os = meta.os === 'Linux' ? 'Windows' : 'Linux'
  env.senderMetadataRaw = JSON.stringify(meta)
  return JSON.stringify(env, null, 2)
}
