import {
  asciiDecode,
  base64ToBytes,
  base64UrlToBytes,
  bytesToBase64,
  bytesToBase64Url,
  concatBytes,
  encodeUint32,
  utf8Encode,
} from './encoding'

const OPENSSH_MAGIC = 'openssh-key-v1\u0000'
const RSA_ALGORITHM = { name: 'RSA-OAEP', hash: 'SHA-256' } as const

export interface PublicKeyInfo {
  cryptoKey: CryptoKey
  fingerprint: string
  n: string
  e: string
  rawBytes: Uint8Array
}

export interface PrivateKeyInfo {
  privateKey: CryptoKey
  publicKey: CryptoKey
  fingerprint: string
  n: string
  e: string
}

class BinaryReader {
  private readonly bytes: Uint8Array
  private offset = 0

  constructor(bytes: Uint8Array) {
    this.bytes = bytes
  }

  get remaining(): number {
    return this.bytes.length - this.offset
  }

  readUint32(): number {
    if (this.offset + 4 > this.bytes.length) {
      throw new Error('Unexpected end of key data')
    }
    const view = new DataView(
      this.bytes.buffer,
      this.bytes.byteOffset + this.offset,
      4,
    )
    const value = view.getUint32(0, false)
    this.offset += 4
    return value
  }

  readBytes(length: number): Uint8Array {
    if (length < 0 || this.offset + length > this.bytes.length) {
      throw new Error('Unexpected end of key data')
    }
    const result = this.bytes.slice(this.offset, this.offset + length)
    this.offset += length
    return result
  }

  readString(): Uint8Array {
    return this.readBytes(this.readUint32())
  }

  readMpint(): Uint8Array {
    const raw = this.readString()
    let start = 0
    while (start < raw.length - 1 && raw[start] === 0) {
      start += 1
    }
    return raw.slice(start)
  }
}

function bytesToBigInt(bytes: Uint8Array): bigint {
  let value = 0n
  for (const byte of bytes) {
    value = (value << 8n) | BigInt(byte)
  }
  return value
}

function bigIntToBytes(value: bigint): Uint8Array {
  if (value === 0n) {
    return new Uint8Array([0])
  }
  let hex = value.toString(16)
  if (hex.length % 2 !== 0) {
    hex = `0${hex}`
  }
  const bytes = new Uint8Array(hex.length / 2)
  for (let index = 0; index < bytes.length; index += 1) {
    bytes[index] = Number.parseInt(hex.slice(index * 2, index * 2 + 2), 16)
  }
  return bytes
}

function mod(value: bigint, modulus: bigint): bigint {
  const result = value % modulus
  return result >= 0n ? result : result + modulus
}

function encodeMpint(bytes: Uint8Array): Uint8Array {
  let start = 0
  while (start < bytes.length - 1 && bytes[start] === 0) {
    start += 1
  }
  let value = bytes.slice(start)
  if (value.length === 0) {
    value = new Uint8Array([0])
  }
  if ((value[0] & 0x80) !== 0) {
    const padded = new Uint8Array(value.length + 1)
    padded[0] = 0
    padded.set(value, 1)
    value = padded
  }
  return concatBytes(encodeUint32(value.length), value)
}

function buildSshRsaPublicBlob(n: Uint8Array, e: Uint8Array): Uint8Array {
  const keyType = utf8Encode('ssh-rsa')
  return concatBytes(
    encodeUint32(keyType.length),
    keyType,
    encodeMpint(e),
    encodeMpint(n),
  )
}

function pemToDer(pem: string, label: string): Uint8Array {
  const begin = `-----BEGIN ${label}-----`
  const end = `-----END ${label}-----`
  const start = pem.indexOf(begin)
  const finish = pem.indexOf(end)
  if (start === -1 || finish === -1 || finish <= start) {
    throw new Error(`Invalid private key: expected ${begin} ... ${end}`)
  }
  return base64ToBytes(pem.slice(start + begin.length, finish))
}

export function encodeSshRsaPublicKey(
  n: string,
  e: string,
  comment = 'krypt',
): { text: string; blob: Uint8Array } {
  const blob = buildSshRsaPublicBlob(
    base64UrlToBytes(n),
    base64UrlToBytes(e),
  )
  const suffix = comment ? ` ${comment}` : ''
  return { text: `ssh-rsa ${bytesToBase64(blob)}${suffix}`, blob }
}

export async function computeFingerprint(
  rawBytes: Uint8Array,
): Promise<string> {
  const digest = await crypto.subtle.digest(
    'SHA-256',
    rawBytes as unknown as BufferSource,
  )
  const encoded = bytesToBase64(new Uint8Array(digest)).replace(/=+$/, '')
  return `SHA256:${encoded}`
}

async function parsePublicBlob(rawBytes: Uint8Array): Promise<PublicKeyInfo> {
  const reader = new BinaryReader(rawBytes)
  const keyType = asciiDecode(reader.readString())
  if (keyType !== 'ssh-rsa') {
    throw new Error(`Unsupported key type: ${keyType}. Only ssh-rsa is supported`)
  }
  const eBytes = reader.readMpint()
  const nBytes = reader.readMpint()
  const e = bytesToBase64Url(eBytes)
  const n = bytesToBase64Url(nBytes)

  const cryptoKey = await crypto.subtle.importKey(
    'jwk',
    { kty: 'RSA', n, e },
    RSA_ALGORITHM,
    true,
    ['encrypt'],
  )
  const fingerprint = await computeFingerprint(rawBytes)
  return { cryptoKey, fingerprint, n, e, rawBytes }
}

export async function parseSshRsaPublicKey(
  input: string,
): Promise<PublicKeyInfo> {
  const trimmed = input.trim()
  if (!trimmed) {
    throw new Error('Public key is empty')
  }
  const parts = trimmed.split(/\s+/)
  if (parts.length < 2) {
    throw new Error('Invalid SSH public key format')
  }
  const keyType = parts[0]
  if (keyType !== 'ssh-rsa') {
    throw new Error(`Unsupported key type: ${keyType}. Only ssh-rsa is supported`)
  }
  const rawBytes = base64ToBytes(parts[1])
  return parsePublicBlob(rawBytes)
}

export async function parseSshRsaPrivateKey(
  input: string,
): Promise<PrivateKeyInfo> {
  const pem = input.trim()
  if (!pem) {
    throw new Error('Private key is empty')
  }
  if (pem.includes('BEGIN OPENSSH PRIVATE KEY')) {
    return parseOpenSshPrivateKey(pem)
  }
  if (pem.includes('BEGIN PRIVATE KEY')) {
    return parsePkcs8PrivateKey(pem)
  }
  if (pem.includes('BEGIN RSA PRIVATE KEY')) {
    throw new Error(
      'PKCS#1 private keys are not supported. Convert to PKCS#8 or OpenSSH format.',
    )
  }
  throw new Error(
    'Unrecognized private key format. Use an unencrypted OpenSSH or PKCS#8 RSA key.',
  )
}

async function parseOpenSshPrivateKey(pem: string): Promise<PrivateKeyInfo> {
  const der = pemToDer(pem, 'OPENSSH PRIVATE KEY')
  const reader = new BinaryReader(der)
  const magic = asciiDecode(reader.readBytes(OPENSSH_MAGIC.length))
  if (magic !== OPENSSH_MAGIC) {
    throw new Error('Invalid OpenSSH private key header')
  }

  const cipherName = asciiDecode(reader.readString())
  const kdfName = asciiDecode(reader.readString())
  reader.readString()

  if (cipherName !== 'none' || kdfName !== 'none') {
    throw new Error(
      'Encrypted private keys are not supported. Provide an unencrypted key or a PKCS#8 PEM key.',
    )
  }

  const keyCount = reader.readUint32()
  if (keyCount !== 1) {
    throw new Error('Only single-key OpenSSH private keys are supported')
  }

  const publicBlob = reader.readString()
  const privateBlob = reader.readString()
  const publicInfo = await parsePublicBlob(publicBlob)

  const privateReader = new BinaryReader(privateBlob)
  const check1 = privateReader.readUint32()
  const check2 = privateReader.readUint32()
  if (check1 !== check2) {
    throw new Error('Invalid private key data (checksum mismatch)')
  }

  const keyType = asciiDecode(privateReader.readString())
  if (keyType !== 'ssh-rsa') {
    throw new Error(`Unsupported private key type: ${keyType}`)
  }

  const nBytes = privateReader.readMpint()
  const eBytes = privateReader.readMpint()
  const dBytes = privateReader.readMpint()
  const iqmpBytes = privateReader.readMpint()
  const pBytes = privateReader.readMpint()
  const qBytes = privateReader.readMpint()

  const d = bytesToBigInt(dBytes)
  const p = bytesToBigInt(pBytes)
  const q = bytesToBigInt(qBytes)
  if (p <= 1n || q <= 1n) {
    throw new Error('Invalid private key: invalid RSA primes')
  }
  const dp = mod(d, p - 1n)
  const dq = mod(d, q - 1n)

  const n = bytesToBase64Url(nBytes)
  const e = bytesToBase64Url(eBytes)

  const privateKey = await crypto.subtle.importKey(
    'jwk',
    {
      kty: 'RSA',
      n,
      e,
      d: bytesToBase64Url(dBytes),
      p: bytesToBase64Url(pBytes),
      q: bytesToBase64Url(qBytes),
      dp: bytesToBase64Url(bigIntToBytes(dp)),
      dq: bytesToBase64Url(bigIntToBytes(dq)),
      qi: bytesToBase64Url(iqmpBytes),
    },
    RSA_ALGORITHM,
    false,
    ['decrypt'],
  )

  return {
    privateKey,
    publicKey: publicInfo.cryptoKey,
    fingerprint: publicInfo.fingerprint,
    n,
    e,
  }
}

async function parsePkcs8PrivateKey(pem: string): Promise<PrivateKeyInfo> {
  const der = pemToDer(pem, 'PRIVATE KEY')

  let extracted: CryptoKey
  try {
    extracted = await crypto.subtle.importKey(
      'pkcs8',
      der as unknown as BufferSource,
      RSA_ALGORITHM,
      true,
      ['decrypt'],
    )
  } catch {
    throw new Error('Unable to read PKCS#8 private key. Is it an RSA key?')
  }

  const jwk = await crypto.subtle.exportKey('jwk', extracted)
  if (!jwk.n || !jwk.e) {
    throw new Error('PKCS#8 private key does not contain an RSA key')
  }

  const nBytes = base64UrlToBytes(jwk.n)
  const eBytes = base64UrlToBytes(jwk.e)
  const publicBlob = buildSshRsaPublicBlob(nBytes, eBytes)
  const fingerprint = await computeFingerprint(publicBlob)

  const publicKey = await crypto.subtle.importKey(
    'jwk',
    { kty: 'RSA', n: jwk.n, e: jwk.e },
    RSA_ALGORITHM,
    true,
    ['encrypt'],
  )

  const privateKey = await crypto.subtle.importKey(
    'pkcs8',
    der as unknown as BufferSource,
    RSA_ALGORITHM,
    false,
    ['decrypt'],
  )

  return {
    privateKey,
    publicKey,
    fingerprint,
    n: jwk.n,
    e: jwk.e,
  }
}
