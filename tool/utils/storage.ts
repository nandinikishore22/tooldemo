import type { Contact } from '../types'
import { parseSshRsaPublicKey } from '../crypto/sshParser'

const STORAGE_KEY = 'krypt-contacts'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isContact(value: unknown): value is Contact {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    typeof value.publicKey === 'string' &&
    typeof value.fingerprint === 'string' &&
    typeof value.createdAt === 'string'
  )
}

export function loadContacts(): Contact[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      return []
    }
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) {
      return []
    }
    return parsed.filter(isContact)
  } catch {
    return []
  }
}

export function saveContacts(contacts: Contact[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(contacts))
  } catch {
    // Storage may be disabled or full; keep working in memory.
  }
}

export async function createContact(
  name: string,
  publicKey: string,
): Promise<Contact> {
  const trimmedName = name.trim()
  const trimmedKey = publicKey.trim()
  if (!trimmedName) {
    throw new Error('Contact name is required')
  }
  if (!trimmedKey) {
    throw new Error('Public key is required')
  }
  const { fingerprint } = await parseSshRsaPublicKey(trimmedKey)
  return {
    id: crypto.randomUUID(),
    name: trimmedName,
    publicKey: trimmedKey,
    fingerprint,
    createdAt: new Date().toISOString(),
  }
}

export async function importContacts(text: string): Promise<Contact[]> {
  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch {
    throw new Error('Contacts file is not valid JSON')
  }
  if (!Array.isArray(parsed)) {
    throw new Error('Contacts file must contain an array of contacts')
  }

  const contacts: Contact[] = []
  for (const item of parsed) {
    if (!isRecord(item)) {
      continue
    }
    const name = typeof item.name === 'string' ? item.name.trim() : ''
    const publicKey =
      typeof item.publicKey === 'string' ? item.publicKey.trim() : ''
    if (!name || !publicKey) {
      continue
    }
    try {
      const { fingerprint } = await parseSshRsaPublicKey(publicKey)
      contacts.push({
        id: typeof item.id === 'string' ? item.id : crypto.randomUUID(),
        name,
        publicKey,
        fingerprint,
        createdAt:
          typeof item.createdAt === 'string'
            ? item.createdAt
            : new Date().toISOString(),
      })
    } catch {
      continue
    }
  }

  if (contacts.length === 0) {
    throw new Error('No valid ssh-rsa contacts found in the file')
  }
  return contacts
}

export function mergeContacts(
  current: Contact[],
  incoming: Contact[],
): Contact[] {
  const seen = new Set(current.map((contact) => contact.fingerprint))
  const merged = [...current]
  for (const contact of incoming) {
    if (!seen.has(contact.fingerprint)) {
      seen.add(contact.fingerprint)
      merged.push(contact)
    }
  }
  return merged
}
