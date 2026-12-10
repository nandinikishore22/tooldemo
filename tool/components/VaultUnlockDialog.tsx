import { useState } from 'react'
import type { FormEvent } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { LockKeyIcon } from '@hugeicons/core-free-icons'
import type { UnlockedVault } from '../types'
import type { VaultApi } from '../hooks/useVault'
import { errorMessage } from '../utils/format'
import { Alert, Button } from './ui'
import { Dialog } from './Dialog'
import { PasswordField } from './PasswordField'

interface VaultUnlockDialogProps {
  open: boolean
  vault: VaultApi
  passkeyApproved?: boolean
  onClose: () => void
  onSuccess: (unlocked: UnlockedVault | null) => void | Promise<void>
}

export function VaultUnlockDialog({
  open,
  vault,
  passkeyApproved = false,
  onClose,
  onSuccess,
}: VaultUnlockDialogProps) {
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  function close() {
    if (!busy) {
      onClose()
    }
  }

  async function handlePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    if (!password) {
      setError('Enter your vault password')
      return
    }
    setBusy(true)
    try {
      const nextUnlocked = await vault.unlock(password)
      setPassword('')
      await onSuccess(nextUnlocked)
      onClose()
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog
      open={open}
      onClose={close}
      title="Enter your vault password"
      description={
        passkeyApproved
          ? 'Passkey approved. Enter your vault password to unlock the vault.'
          : 'Enter your vault password to unlock the vault.'
      }
      className="max-w-sm"
      icon={
        <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-[4px] bg-amber-500/10 text-amber-500 dark:text-amber-400">
          <HugeiconsIcon icon={LockKeyIcon} size={15} strokeWidth={1.8} />
        </span>
      }
    >
      {error ? <Alert className="mb-3">{error}</Alert> : null}

      <form className="space-y-3" onSubmit={handlePassword}>
        <PasswordField
          label="Vault password"
          value={password}
          onChange={setPassword}
          autoComplete="current-password"
          autoFocus
          disabled={busy || vault.busy}
        />
        <Button
          className="w-full"
          type="submit"
          disabled={busy || vault.busy}
        >
          {busy ? 'Unlocking…' : 'Unlock vault'}
        </Button>
        <p className="text-center text-[11px] text-muted-foreground">
          The passkey is an approval gate. Your vault password decrypts the
          private key.
        </p>
      </form>
    </Dialog>
  )
}
