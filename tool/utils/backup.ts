import { strFromU8, strToU8, unzipSync, zipSync } from 'fflate'
import type { ParsedBackup } from '../types'
import {
  encodeSshRsaPublicKey,
  parseSshRsaPrivateKey,
  parseSshRsaPublicKey,
} from '../crypto/sshParser'
import { downloadBytes, readFileAsBytes } from './files'

const FOLDER = 'krypt-key-backup'
const PRIVATE_FILE = `${FOLDER}/id_krypt`
const PUBLIC_FILE = `${FOLDER}/id_krypt.pub`
const README_FILE = `${FOLDER}/README.txt`

function basename(path: string): string {
  return path.split('/').pop() ?? path
}

export function downloadBackupZip(
  privateKeyText: string,
  publicKeyText: string,
  fingerprint: string,
): void {
  const readme = [
    'Krypt key backup',
    '',
    `Fingerprint: ${fingerprint}`,
    `Created: ${new Date().toISOString()}`,
    '',
    'This ZIP contains your private key in plaintext.',
    'Anyone with this file can decrypt secrets sent to this key.',
    'Store it somewhere safe and private.',
    '',
    'Import this ZIP in Krypt Configs to restore the key pair.',
    '',
  ].join('\n')

  const zip = zipSync(
    {
      [PRIVATE_FILE]: strToU8(privateKeyText),
      [PUBLIC_FILE]: strToU8(`${publicKeyText}\n`),
      [README_FILE]: strToU8(readme),
    },
    { level: 6 },
  )
  downloadBytes('krypt-key-backup.zip', zip, 'application/zip')
}

export async function parseBackupZip(file: File): Promise<ParsedBackup> {
  let files: Record<string, Uint8Array>
  try {
    files = unzipSync(await readFileAsBytes(file))
  } catch {
    throw new Error('Backup is not a valid ZIP file')
  }

  const entries = Object.entries(files).filter(
    ([path]) => !path.endsWith('/') && basename(path) !== 'README.txt',
  )

  let privateEntry = entries.find(([path]) => basename(path) === 'id_krypt')
  if (!privateEntry) {
    privateEntry = entries.find(([, bytes]) => {
      const text = strFromU8(bytes)
      return (
        text.includes('BEGIN OPENSSH PRIVATE KEY') ||
        text.includes('BEGIN PRIVATE KEY')
      )
    })
  }
  if (!privateEntry) {
    throw new Error('Backup does not contain a private key')
  }

  const privateKeyText = strFromU8(privateEntry[1]).trim()
  const parsedPrivate = await parseSshRsaPrivateKey(privateKeyText)
  const derivedPublic = encodeSshRsaPublicKey(parsedPrivate.n, parsedPrivate.e)

  let publicEntry = entries.find(([path]) => basename(path) === 'id_krypt.pub')
  if (!publicEntry) {
    publicEntry = entries.find(([, bytes]) =>
      strFromU8(bytes).trim().startsWith('ssh-rsa '),
    )
  }

  let publicKeyText = derivedPublic.text
  if (publicEntry) {
    publicKeyText = strFromU8(publicEntry[1]).trim()
    try {
      const parsedPublic = await parseSshRsaPublicKey(publicKeyText)
      if (parsedPublic.fingerprint !== parsedPrivate.fingerprint) {
        throw new Error('Backup public key does not match the private key')
      }
    } catch (error) {
      if (error instanceof Error) {
        throw error
      }
      throw new Error('Backup public key is invalid', { cause: error })
    }
  }

  return {
    privateKeyText,
    publicKeyText,
    fingerprint: parsedPrivate.fingerprint,
  }
}
