import { useRef, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  CheckmarkBadge01Icon,
  Copy01Icon,
  CopyCheckIcon,
  Delete02Icon,
  Download01Icon,
  FingerPrintIcon,
  Key01Icon,
  Loading03Icon,
  LockKeyIcon,
  Share01Icon,
  Upload01Icon,
} from '@hugeicons/core-free-icons'
import type { ParsedBackup } from '../types'
import type { VaultApi } from '../hooks/useVault'
import { VAULT_PASSWORD_MIN_LENGTH } from '../crypto/vault'
import { parseBackupZip } from '../utils/backup'
import { copyText } from '../utils/files'
import {
  errorMessage,
  formatTimestamp,
  shortenFingerprint,
} from '../utils/format'
import { Alert, Button, Card } from './ui'
import {
  codeTextareaClass,
  helpClass,
  subtleCardClass,
} from './styles'
import { ConfirmDialog } from './ConfirmDialog'
import { Dialog } from './Dialog'
import { PasswordField } from './PasswordField'
import { VaultUnlockDialog } from './VaultUnlockDialog'

interface ConfigsTabProps {
  vault: VaultApi
}

type PendingAction = 'copy' | 'export' | null

export function ConfigsTab({ vault }: ConfigsTabProps) {
  const importRef = useRef<HTMLInputElement>(null)
  const [setupOpen, setSetupOpen] = useState(false)
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [localError, setLocalError] = useState<string | null>(null)
  const [localNotice, setLocalNotice] = useState<string | null>(null)
  const [copiedPublic, setCopiedPublic] = useState(false)
  const [copiedFingerprint, setCopiedFingerprint] = useState(false)
  const [confirmAction, setConfirmAction] = useState<PendingAction>(null)
  const [pendingAction, setPendingAction] = useState<PendingAction>(null)
  const [unlockOpen, setUnlockOpen] = useState(false)
  const [unlockPasskeyApproved, setUnlockPasskeyApproved] = useState(false)
  const [authorizing, setAuthorizing] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [importPreview, setImportPreview] = useState<ParsedBackup | null>(null)
  const [importPassword, setImportPassword] = useState('')
  const [importConfirm, setImportConfirm] = useState('')
  const [importError, setImportError] = useState<string | null>(null)

  const record = vault.record
  const feedbackError = localError ?? vault.error
  const feedbackNotice = authorizing
    ? 'Waiting for passkey approval…'
    : localNotice ?? vault.notice

  function flash(setter: (value: boolean) => void) {
    setter(true)
    window.setTimeout(() => setter(false), 1500)
  }

  async function handleSetup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setLocalError(null)
    setLocalNotice(null)
    if (password.length < VAULT_PASSWORD_MIN_LENGTH) {
      setLocalError(
        `Vault password must be at least ${VAULT_PASSWORD_MIN_LENGTH} characters`,
      )
      return
    }
    if (password !== confirmPassword) {
      setLocalError('Vault passwords do not match')
      return
    }
    try {
      await vault.setup(password)
      setPassword('')
      setConfirmPassword('')
      setSetupOpen(false)
    } catch (err) {
      setLocalError(errorMessage(err))
    }
  }

  async function handleCopyPublic() {
    if (!record) {
      return
    }
    setLocalNotice(null)
    setLocalError(null)
    try {
      await copyText(record.publicKey)
      flash(setCopiedPublic)
    } catch (err) {
      setLocalError(errorMessage(err))
    }
  }

  async function handleSharePublic() {
    if (!record) {
      return
    }
    setLocalNotice(null)
    setLocalError(null)
    try {
      if (typeof navigator.share === 'function') {
        await navigator.share({
          title: 'Krypt public key',
          text: record.publicKey,
        })
      } else {
        await copyText(record.publicKey)
        flash(setCopiedPublic)
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return
      }
      setLocalError(errorMessage(err))
    }
  }

  async function handleCopyFingerprint() {
    if (!record) {
      return
    }
    setLocalNotice(null)
    setLocalError(null)
    try {
      await copyText(record.fingerprint)
      flash(setCopiedFingerprint)
    } catch (err) {
      setLocalError(errorMessage(err))
    }
  }

  function startAction(action: Exclude<PendingAction, null>) {
    setLocalError(null)
    setLocalNotice(null)
    setConfirmAction(action)
  }

  async function performAction(action: Exclude<PendingAction, null>) {
    if (action === 'copy') {
      await vault.copyPrivateKey()
    } else {
      await vault.exportBackup()
    }
  }

  async function proceedAction() {
    if (!confirmAction) {
      return
    }
    const action = confirmAction
    setConfirmAction(null)
    setLocalError(null)
    setLocalNotice(null)
    setAuthorizing(true)

    let passkeyApproved = false
    try {
      await vault.authorize()
      passkeyApproved = true
    } catch (err) {
      setLocalError(errorMessage(err))
    } finally {
      setAuthorizing(false)
    }

    if (vault.status === 'unlocked') {
      if (!passkeyApproved) {
        return
      }
      try {
        await performAction(action)
      } catch (err) {
        setLocalError(errorMessage(err))
      }
      return
    }

    setPendingAction(action)
    setUnlockPasskeyApproved(passkeyApproved)
    setUnlockOpen(true)
  }

  async function handleAuthorized() {
    const action = pendingAction
    setPendingAction(null)
    setLocalError(null)
    setLocalNotice(null)
    if (!action) {
      return
    }
    try {
      await performAction(action)
    } catch (err) {
      setLocalError(errorMessage(err))
    }
  }

  async function handleImportFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) {
      return
    }
    setLocalError(null)
    setLocalNotice(null)
    setImportError(null)
    try {
      const backup = await parseBackupZip(file)
      setImportPreview(backup)
      setImportPassword('')
      setImportConfirm('')
    } catch (err) {
      setLocalError(errorMessage(err))
    }
  }

  async function handleImport(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!importPreview) {
      return
    }
    setLocalNotice(null)
    setImportError(null)
    if (importPassword.length < VAULT_PASSWORD_MIN_LENGTH) {
      setImportError(
        `Vault password must be at least ${VAULT_PASSWORD_MIN_LENGTH} characters`,
      )
      return
    }
    if (importPassword !== importConfirm) {
      setImportError('Vault passwords do not match')
      return
    }
    try {
      await vault.importBackup(importPreview, importPassword)
      setImportPreview(null)
      setImportPassword('')
      setImportConfirm('')
    } catch (err) {
      setImportError(errorMessage(err))
    }
  }

  function handleDelete() {
    setLocalError(null)
    setLocalNotice(null)
    vault.deleteVault()
    setDeleteOpen(false)
    setSetupOpen(false)
  }

  function handleLock() {
    setLocalError(null)
    vault.lock()
    setLocalNotice('Vault locked')
  }

  if (vault.status === 'loading') {
    return (
      <Card className="flex items-center gap-2 p-5 text-sm text-muted-foreground">
        <HugeiconsIcon
          icon={Loading03Icon}
          size={16}
          strokeWidth={1.8}
          className="animate-spin"
        />
        Reading your vault…
      </Card>
    )
  }

  return (
    <div className="max-w-3xl space-y-4">
      <input
        ref={importRef}
        type="file"
        accept=".zip,application/zip"
        className="sr-only"
        onChange={handleImportFile}
      />

      {feedbackError ? <Alert>{feedbackError}</Alert> : null}
      {feedbackNotice ? (
        <Alert variant="success">{feedbackNotice}</Alert>
      ) : null}

      {vault.status === 'empty' ? (
        <Card className="p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2">
              <HugeiconsIcon
                icon={Key01Icon}
                size={18}
                strokeWidth={1.7}
                className="text-amber-500 dark:text-amber-400"
              />
              <div>
                <h3 className="text-sm font-semibold tracking-tight">
                  Your personal key pair
                </h3>
                <p className={`mt-1 ${helpClass}`}>
                  Generate an RSA key pair in this browser. The private key is
                  encrypted with your vault password.
                </p>
              </div>
            </div>
          </div>

          {setupOpen ? (
            <form className="mt-5 space-y-4" onSubmit={handleSetup}>
              <div className={subtleCardClass}>
                <p className="text-xs font-medium">Create your vault password</p>
                <p className={`mt-1 ${helpClass}`}>
                  This password encrypts the private key. It is never stored. If
                  you forget it, restore from a backup.
                </p>
              </div>
              <PasswordField
                label="Vault password"
                value={password}
                onChange={setPassword}
                autoComplete="new-password"
                autoFocus
                disabled={vault.busy}
              />
              <PasswordField
                label="Confirm vault password"
                value={confirmPassword}
                onChange={setConfirmPassword}
                autoComplete="new-password"
                disabled={vault.busy}
              />
              <p className={helpClass}>
                Next, Windows Hello or your platform passkey will ask for
                approval. The passkey is a local gate; the password is the real
                encryption.
              </p>
              <div className="flex flex-wrap gap-2">
                <Button type="submit" disabled={vault.busy}>
                  {vault.busy ? (
                    <>
                      <HugeiconsIcon
                        icon={Loading03Icon}
                        size={15}
                        strokeWidth={1.8}
                        className="animate-spin"
                      />
                      Creating vault…
                    </>
                  ) : (
                    'Create vault'
                  )}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setSetupOpen(false)
                    setPassword('')
                    setConfirmPassword('')
                    setLocalError(null)
                  }}
                  disabled={vault.busy}
                >
                  Cancel
                </Button>
              </div>
            </form>
          ) : (
            <div className="mt-5 flex flex-wrap gap-2">
              <Button onClick={() => setSetupOpen(true)}>
                <HugeiconsIcon icon={Key01Icon} size={16} strokeWidth={1.8} />
                Generate key pair
              </Button>
              <Button
                variant="outline"
                onClick={() => importRef.current?.click()}
              >
                <HugeiconsIcon
                  icon={Upload01Icon}
                  size={15}
                  strokeWidth={1.8}
                />
                Import backup
              </Button>
            </div>
          )}
        </Card>
      ) : null}

      {record ? (
        <Card className="p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-center gap-2">
              <HugeiconsIcon
                icon={CheckmarkBadge01Icon}
                size={18}
                strokeWidth={1.7}
                className="text-success"
              />
              <div>
                <h3 className="text-sm font-semibold tracking-tight">
                  Your key pair
                </h3>
                <p className={`mt-0.5 ${helpClass}`}>
                  Created {formatTimestamp(record.createdAt)}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-[3px] border border-border bg-muted/50 px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                {vault.status === 'unlocked' ? 'Unlocked' : 'Locked'}
              </span>
              {vault.status === 'unlocked' ? (
                <Button variant="outline" size="sm" onClick={handleLock}>
                  <HugeiconsIcon
                    icon={LockKeyIcon}
                    size={14}
                    strokeWidth={1.8}
                  />
                  Lock
                </Button>
              ) : null}
            </div>
          </div>

          <div className="mt-5 space-y-4">
            <div>
              <div className="flex items-center justify-between gap-2">
                <p className={helpClass}>Fingerprint</p>
                <button
                  type="button"
                  className="inline-flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground"
                  onClick={handleCopyFingerprint}
                >
                  <HugeiconsIcon
                    icon={copiedFingerprint ? CopyCheckIcon : Copy01Icon}
                    size={13}
                    strokeWidth={1.8}
                  />
                  {copiedFingerprint ? 'Copied' : 'Copy'}
                </button>
              </div>
              <p className="mt-1 break-all font-mono text-[11px] text-foreground">
                {shortenFingerprint(record.fingerprint)}
              </p>
            </div>

            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className={helpClass}>Public key</p>
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="sm" onClick={handleCopyPublic}>
                    <HugeiconsIcon
                      icon={copiedPublic ? CopyCheckIcon : Copy01Icon}
                      size={14}
                      strokeWidth={1.8}
                    />
                    {copiedPublic ? 'Copied' : 'Copy'}
                  </Button>
                  <Button variant="ghost" size="sm" onClick={handleSharePublic}>
                    <HugeiconsIcon
                      icon={Share01Icon}
                      size={14}
                      strokeWidth={1.8}
                    />
                    Share
                  </Button>
                </div>
              </div>
              <textarea
                className={`${codeTextareaClass} mt-1 min-h-28`}
                value={record.publicKey}
                readOnly
                spellCheck={false}
                aria-label="Your public key"
              />
              <p className={`mt-2 flex items-center gap-1.5 ${helpClass}`}>
                <HugeiconsIcon
                  icon={FingerPrintIcon}
                  size={13}
                  strokeWidth={1.8}
                />
                Safe to share. Only the public key is visible.
              </p>
            </div>

            <div className="grid gap-2 sm:grid-cols-2">
              <Button
                variant="outline"
                onClick={() => startAction('copy')}
                disabled={authorizing}
              >
                <HugeiconsIcon icon={Key01Icon} size={15} strokeWidth={1.8} />
                Copy private key
              </Button>
              <Button
                variant="outline"
                onClick={() => startAction('export')}
                disabled={authorizing}
              >
                <HugeiconsIcon
                  icon={Download01Icon}
                  size={15}
                  strokeWidth={1.8}
                />
                Download backup
              </Button>
              <Button
                variant="outline"
                onClick={() => importRef.current?.click()}
              >
                <HugeiconsIcon
                  icon={Upload01Icon}
                  size={15}
                  strokeWidth={1.8}
                />
                Import backup
              </Button>
              <Button variant="destructive" onClick={() => setDeleteOpen(true)}>
                <HugeiconsIcon
                  icon={Delete02Icon}
                  size={15}
                  strokeWidth={1.8}
                />
                Delete key pair
              </Button>
            </div>
          </div>
        </Card>
      ) : null}

      {record ? (
        <Card className={`${subtleCardClass} text-xs text-muted-foreground`}>
          The private key is never displayed. Copying it requires passkey
          approval and places it on the clipboard for 60 seconds. Downloading a
          backup exports the private key in plaintext.
        </Card>
      ) : null}

      <ConfirmDialog
        open={confirmAction !== null}
        title={
          confirmAction === 'copy'
            ? 'Copy private key?'
            : 'Download plaintext backup?'
        }
        description={
          confirmAction === 'copy'
            ? 'Your private key will be placed on the clipboard.'
            : 'The ZIP contains your private key in plaintext.'
        }
        confirmLabel={confirmAction === 'copy' ? 'Copy key' : 'Download ZIP'}
        destructive={confirmAction === 'export'}
        onCancel={() => setConfirmAction(null)}
        onConfirm={proceedAction}
      >
        {confirmAction === 'copy'
          ? 'Clipboard contents can be read by other apps. Krypt clears the clipboard after 60 seconds.'
          : 'Anyone with the ZIP can decrypt files sent to this key. Store it somewhere safe.'}
      </ConfirmDialog>

      <ConfirmDialog
        open={deleteOpen}
        title="Delete key pair?"
        description="This removes the vault from this browser."
        confirmLabel="Delete"
        destructive
        onCancel={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
      >
        You cannot decrypt files without a backup. This does not remove the
        Windows passkey from your device.
      </ConfirmDialog>

      {unlockOpen ? (
        <VaultUnlockDialog
          open
          vault={vault}
          passkeyApproved={unlockPasskeyApproved}
          onClose={() => {
            setUnlockOpen(false)
            setPendingAction(null)
            setUnlockPasskeyApproved(false)
          }}
          onSuccess={handleAuthorized}
        />
      ) : null}

      <Dialog
        open={importPreview !== null}
        onClose={() => setImportPreview(null)}
        title="Import key backup"
        description="Restore a key pair from a Krypt backup ZIP."
        className="max-w-sm"
        icon={
          <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-[4px] bg-amber-500/10 text-amber-500 dark:text-amber-400">
            <HugeiconsIcon icon={Upload01Icon} size={15} strokeWidth={1.8} />
          </span>
        }
      >
        {importPreview ? (
          <form className="space-y-3" onSubmit={handleImport}>
            {importError ? <Alert>{importError}</Alert> : null}
            {record ? (
              <Alert variant="info">
                This replaces the current vault in this browser.
              </Alert>
            ) : null}
            <div className={subtleCardClass}>
              <p className={helpClass}>Fingerprint</p>
              <p className="mt-1 break-all font-mono text-[11px] text-foreground">
                {shortenFingerprint(importPreview.fingerprint)}
              </p>
            </div>
            <PasswordField
              label="New vault password"
              value={importPassword}
              onChange={setImportPassword}
              autoComplete="new-password"
              autoFocus
              disabled={vault.busy}
            />
            <PasswordField
              label="Confirm vault password"
              value={importConfirm}
              onChange={setImportConfirm}
              autoComplete="new-password"
              disabled={vault.busy}
            />
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => setImportPreview(null)}
                disabled={vault.busy}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={vault.busy}>
                {vault.busy ? 'Importing…' : 'Import & protect'}
              </Button>
            </div>
          </form>
        ) : null}
      </Dialog>
    </div>
  )
}
