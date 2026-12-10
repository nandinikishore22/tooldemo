import { useRef, useState } from 'react'
import type {
  ParsedBackup,
  UnlockedVault,
  VaultRecord,
  VaultStatus,
} from '../types'
import {
  buildVaultRecord,
  generateVaultKeyPair,
  privateKeyTextFromRecord,
  unlockVault,
  VAULT_PASSWORD_MIN_LENGTH,
} from '../crypto/vault'
import {
  createVaultPasskey,
  verifyVaultPasskey,
} from '../crypto/webauthn'
import { downloadBackupZip } from '../utils/backup'
import { copyText } from '../utils/files'
import { errorMessage } from '../utils/format'
import {
  deleteVault as eraseVaultStorage,
  loadVault,
  saveVault,
} from '../utils/vaultStorage'

export interface VaultApi {
  status: VaultStatus
  record: VaultRecord | null
  unlocked: UnlockedVault | null
  busy: boolean
  error: string | null
  notice: string | null
  setup: (password: string) => Promise<void>
  unlock: (password: string) => Promise<UnlockedVault>
  authorize: () => Promise<void>
  lock: () => void
  deleteVault: () => void
  copyPrivateKey: () => Promise<void>
  exportBackup: () => Promise<void>
  importBackup: (backup: ParsedBackup, password: string) => Promise<void>
  clearFeedback: () => void
}

export function useVault(): VaultApi {
  const [initial] = useState(() => loadVault())
  const [status, setStatus] = useState<VaultStatus>(() =>
    initial.record ? 'locked' : 'empty',
  )
  const [record, setRecord] = useState<VaultRecord | null>(initial.record)
  const [unlocked, setUnlocked] = useState<UnlockedVault | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(initial.error)
  const [notice, setNotice] = useState<string | null>(null)

  const recordRef = useRef<VaultRecord | null>(initial.record)
  const unlockedRef = useRef<UnlockedVault | null>(null)

  function clearFeedback() {
    setError(null)
    setNotice(null)
  }

  async function setup(password: string): Promise<void> {
    clearFeedback()
    if (password.length < VAULT_PASSWORD_MIN_LENGTH) {
      const message = `Vault password must be at least ${VAULT_PASSWORD_MIN_LENGTH} characters`
      setError(message)
      throw new Error(message)
    }
    setBusy(true)
    try {
      const credentialId = await createVaultPasskey()
      const keyPair = await generateVaultKeyPair()
      const built = await buildVaultRecord({
        password,
        privateKeyText: keyPair.privateKeyText,
        publicKeyText: keyPair.publicKeyText,
        fingerprint: keyPair.fingerprint,
        credentialId,
      })
      saveVault(built.record)

      recordRef.current = built.record
      setRecord(built.record)
      const nextUnlocked: UnlockedVault = {
        record: built.record,
        vaultKey: built.vaultKey,
        privateKey: built.privateKey,
        publicKey: built.record.publicKey,
        fingerprint: built.record.fingerprint,
      }
      unlockedRef.current = nextUnlocked
      setUnlocked(nextUnlocked)
      setStatus('unlocked')
      setNotice('Your vault is ready')
    } catch (err) {
      setError(errorMessage(err))
      throw err
    } finally {
      setBusy(false)
    }
  }

  async function unlock(password: string): Promise<UnlockedVault> {
    clearFeedback()
    const current = recordRef.current
    if (!current) {
      throw new Error('No vault is set up')
    }
    setBusy(true)
    try {
      const nextUnlocked = await unlockVault(current, password)
      unlockedRef.current = nextUnlocked
      setUnlocked(nextUnlocked)
      setStatus('unlocked')
      return nextUnlocked
    } catch (err) {
      setError(errorMessage(err))
      throw err
    } finally {
      setBusy(false)
    }
  }

  async function authorize(): Promise<void> {
    const current = recordRef.current
    if (!current) {
      throw new Error('No vault is set up')
    }
    await verifyVaultPasskey(current.credentialId)
  }

  function lock() {
    unlockedRef.current = null
    setUnlocked(null)
    setStatus(recordRef.current ? 'locked' : 'empty')
    setNotice(null)
  }

  function deleteVault() {
    eraseVaultStorage()
    recordRef.current = null
    unlockedRef.current = null
    setRecord(null)
    setUnlocked(null)
    setStatus('empty')
    setError(null)
    setNotice('Your vault was deleted from this browser')
  }

  async function copyPrivateKey(): Promise<void> {
    const current = unlockedRef.current
    if (!current) {
      throw new Error('Unlock your vault before copying the private key')
    }
    const privateKeyText = await privateKeyTextFromRecord(current)
    try {
      await copyText(privateKeyText)
      setNotice('Private key copied. Clipboard will be cleared in 60 seconds.')
    } finally {
      window.setTimeout(() => {
        navigator.clipboard.writeText('').catch(() => undefined)
      }, 60000)
    }
  }

  async function exportBackup(): Promise<void> {
    const current = unlockedRef.current
    if (!current) {
      throw new Error('Unlock your vault before exporting a backup')
    }
    const privateKeyText = await privateKeyTextFromRecord(current)
    downloadBackupZip(
      privateKeyText,
      current.publicKey,
      current.fingerprint,
    )
    setNotice('Backup ZIP downloaded')
  }

  async function importBackup(
    backup: ParsedBackup,
    password: string,
  ): Promise<void> {
    clearFeedback()
    if (password.length < VAULT_PASSWORD_MIN_LENGTH) {
      const message = `Vault password must be at least ${VAULT_PASSWORD_MIN_LENGTH} characters`
      setError(message)
      throw new Error(message)
    }
    setBusy(true)
    try {
      const credentialId = await createVaultPasskey()
      const built = await buildVaultRecord({
        password,
        privateKeyText: backup.privateKeyText,
        publicKeyText: backup.publicKeyText,
        fingerprint: backup.fingerprint,
        credentialId,
      })
      saveVault(built.record)

      recordRef.current = built.record
      setRecord(built.record)
      const nextUnlocked: UnlockedVault = {
        record: built.record,
        vaultKey: built.vaultKey,
        privateKey: built.privateKey,
        publicKey: built.record.publicKey,
        fingerprint: built.record.fingerprint,
      }
      unlockedRef.current = nextUnlocked
      setUnlocked(nextUnlocked)
      setStatus('unlocked')
      setNotice('Backup restored and protected with a new vault')
    } catch (err) {
      setError(errorMessage(err))
      throw err
    } finally {
      setBusy(false)
    }
  }

  return {
    status,
    record,
    unlocked,
    busy,
    error,
    notice,
    setup,
    unlock,
    authorize,
    lock,
    deleteVault,
    copyPrivateKey,
    exportBackup,
    importBackup,
    clearFeedback,
  }
}
