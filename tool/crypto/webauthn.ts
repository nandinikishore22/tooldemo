import {
  base64UrlToBytes,
  bytesToBase64Url,
  toBufferSource,
  utf8Encode,
} from './encoding'

function randomChallenge(): Uint8Array {
  return crypto.getRandomValues(new Uint8Array(32))
}

function randomUserId(): Uint8Array {
  return crypto.getRandomValues(new Uint8Array(16))
}

function hasWebAuthn(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.isSecureContext &&
    typeof PublicKeyCredential !== 'undefined' &&
    typeof navigator.credentials !== 'undefined'
  )
}

export async function isPlatformPasskeyAvailable(): Promise<boolean> {
  if (!hasWebAuthn()) {
    return false
  }
  try {
    return await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()
  } catch {
    return false
  }
}

export async function createVaultPasskey(): Promise<string> {
  if (!hasWebAuthn()) {
    throw new Error('Passkeys require HTTPS or localhost and a supported browser')
  }

  let credential: Credential | null
  try {
    credential = await navigator.credentials.create({
      publicKey: {
        challenge: randomChallenge() as unknown as BufferSource,
        rp: { name: 'Krypt' },
        user: {
          id: randomUserId() as unknown as BufferSource,
          name: 'krypt-vault',
          displayName: 'Krypt Vault',
        },
        pubKeyCredParams: [
          { type: 'public-key', alg: -7 },
          { type: 'public-key', alg: -257 },
        ],
        authenticatorSelection: {
          authenticatorAttachment: 'platform',
          residentKey: 'preferred',
          userVerification: 'required',
        },
        attestation: 'none',
        timeout: 60000,
      },
    })
  } catch (error) {
    throw new Error(passkeyErrorMessage(error), { cause: error })
  }

  if (!(credential instanceof PublicKeyCredential)) {
    throw new Error('Passkey setup did not return a credential')
  }

  return bytesToBase64Url(new Uint8Array(credential.rawId))
}

export async function verifyVaultPasskey(credentialId: string): Promise<void> {
  if (!hasWebAuthn()) {
    throw new Error('Passkeys require HTTPS or localhost and a supported browser')
  }

  const challenge = randomChallenge()
  let credential: Credential | null
  try {
    credential = await navigator.credentials.get({
      publicKey: {
        challenge: challenge as unknown as BufferSource,
        allowCredentials: [
          {
            type: 'public-key',
            id: base64UrlToBytes(credentialId) as unknown as BufferSource,
          },
        ],
        userVerification: 'required',
        timeout: 60000,
      },
    })
  } catch (error) {
    throw new Error(passkeyErrorMessage(error), { cause: error })
  }

  if (!(credential instanceof PublicKeyCredential)) {
    throw new Error('Passkey approval was canceled')
  }
  if (bytesToBase64Url(new Uint8Array(credential.rawId)) !== credentialId) {
    throw new Error('Passkey credential does not match this vault')
  }

  const response = credential.response
  if (!(response instanceof AuthenticatorAssertionResponse)) {
    throw new Error('Passkey approval returned an unexpected response')
  }

  let clientData: Record<string, unknown>
  try {
    clientData = JSON.parse(
      new TextDecoder().decode(response.clientDataJSON),
    ) as Record<string, unknown>
  } catch {
    throw new Error('Passkey approval returned invalid client data')
  }

  if (clientData.type !== 'webauthn.get') {
    throw new Error('Passkey approval used an unexpected operation')
  }
  if (
    typeof clientData.challenge !== 'string' ||
    clientData.challenge !== bytesToBase64Url(challenge)
  ) {
    throw new Error('Passkey approval challenge did not match')
  }
  if (clientData.origin !== window.location.origin) {
    throw new Error('Passkey approval origin did not match')
  }

  const authenticatorData = new Uint8Array(response.authenticatorData)
  if (authenticatorData.length < 37) {
    throw new Error('Passkey approval returned invalid authenticator data')
  }

  const expectedRpIdHash = new Uint8Array(
    await crypto.subtle.digest(
      'SHA-256',
      toBufferSource(utf8Encode(window.location.hostname)),
    ),
  )
  const actualRpIdHash = authenticatorData.slice(0, 32)
  const rpIdMatches = expectedRpIdHash.every(
    (byte, index) => byte === actualRpIdHash[index],
  )
  if (!rpIdMatches) {
    throw new Error('Passkey was created for a different site')
  }

  const flags = authenticatorData[32]
  if ((flags & 0x01) === 0) {
    throw new Error('Passkey approval did not confirm user presence')
  }
  if ((flags & 0x04) === 0) {
    throw new Error('Passkey approval did not confirm user verification')
  }
}

export function passkeyErrorMessage(error: unknown): string {
  if (error instanceof DOMException) {
    switch (error.name) {
      case 'NotAllowedError':
        return 'Passkey approval was canceled or timed out'
      case 'NotSupportedError':
        return 'This device does not support a platform passkey'
      case 'SecurityError':
        return 'Passkey approval is not allowed for this site. Use HTTPS or localhost.'
      case 'InvalidStateError':
        return 'This passkey is already registered or unavailable'
      default:
        return error.message || 'Passkey approval failed'
    }
  }
  if (error instanceof Error) {
    return error.message
  }
  return 'Passkey approval failed'
}
