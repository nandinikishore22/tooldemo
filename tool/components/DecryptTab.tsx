import { useState } from 'react'
import type { ChangeEvent } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  CheckmarkBadge01Icon,
  Copy01Icon,
  CopyCheckIcon,
  Download01Icon,
  EraserIcon,
  File01Icon,
  FileKeyIcon,
  Key01Icon,
  Loading03Icon,
  LockKeyIcon,
  Settings01Icon,
  Shield01Icon,
  Upload01Icon,
} from '@hugeicons/core-free-icons'
import type {
  PayloadType,
  SenderMetadata,
  UnlockedVault,
} from '../types'
import type { VaultApi } from '../hooks/useVault'
import {
  decryptSecret,
  decryptSecretWithCryptoKey,
} from '../crypto/cryptoEngine'
import type { DecryptResult } from '../crypto/cryptoEngine'
import { copyText, downloadBytes, readFileAsText } from '../utils/files'
import {
  errorMessage,
  formatBytes,
  formatTimestamp,
  shortenFingerprint,
} from '../utils/format'
import { Alert, Button, Card } from './ui'
import {
  codeTextareaClass,
  helpClass,
  subtleCardClass,
} from './styles'
import { VaultUnlockDialog } from './VaultUnlockDialog'

interface DecryptTabProps {
  vault: VaultApi
  onGoToConfigs: () => void
}

type KeySource = 'manual' | 'vault'

interface DecryptedState {
  data: Uint8Array
  text: string | null
  filename: string
  mime: string
  metadata: SenderMetadata
  payloadType: PayloadType
  recipientFingerprint: string
}

function looksTextual(
  payloadType: PayloadType,
  mime: string,
  filename: string,
): boolean {
  return (
    payloadType === 'text' ||
    mime.startsWith('text/') ||
    mime === 'application/json' ||
    /\.(txt|json|env|md|csv|ya?ml|xml|log)$/i.test(filename)
  )
}

export function DecryptTab({ vault, onGoToConfigs }: DecryptTabProps) {
  const [envelopeText, setEnvelopeText] = useState('')
  const [envelopeFileName, setEnvelopeFileName] = useState('')
  const [privateKeyText, setPrivateKeyText] = useState('')
  const [privateKeyFileName, setPrivateKeyFileName] = useState('')
  const [keySource, setKeySource] = useState<KeySource>('manual')
  const [unlockOpen, setUnlockOpen] = useState(false)
  const [unlockPasskeyApproved, setUnlockPasskeyApproved] = useState(false)
  const [pendingDecrypt, setPendingDecrypt] = useState(false)
  const [authorizing, setAuthorizing] = useState(false)
  const [result, setResult] = useState<DecryptedState | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [copied, setCopied] = useState(false)

  const vaultReady =
    keySource === 'vault' &&
    vault.status === 'unlocked' &&
    vault.unlocked !== null

  const hasSensitiveData =
    envelopeText.length > 0 ||
    privateKeyText.length > 0 ||
    result !== null

  async function handleEnvelopeFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) {
      return
    }
    setError(null)
    try {
      setEnvelopeText(await readFileAsText(file))
      setEnvelopeFileName(file.name)
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  async function handlePrivateKeyFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) {
      return
    }
    setError(null)
    try {
      setPrivateKeyText(await readFileAsText(file))
      setPrivateKeyFileName(file.name)
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  function applyDecrypted(decrypted: DecryptResult) {
    const payload = decrypted.envelope.payload
    const payloadType = payload?.type ?? 'text'
    const mime =
      payload?.mime ??
      (payloadType === 'text' ? 'text/plain' : 'application/octet-stream')
    const filename =
      payload?.filename ??
      (payloadType === 'text' ? 'secret.env' : 'decrypted.bin')

    let text: string | null = null
    if (looksTextual(payloadType, mime, filename)) {
      try {
        text = new TextDecoder().decode(decrypted.data)
      } catch {
        text = null
      }
    }

    setResult({
      data: decrypted.data,
      text,
      filename,
      mime,
      metadata: decrypted.metadata,
      payloadType,
      recipientFingerprint: decrypted.envelope.recipientFingerprint,
    })
  }

  async function runDecryptWithVault(current: UnlockedVault) {
    setBusy(true)
    try {
      const decrypted = await decryptSecretWithCryptoKey({
        envelopeText,
        privateKey: current.privateKey,
        fingerprint: current.fingerprint,
      })
      applyDecrypted(decrypted)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  async function authorizeForUnlock(decryptAfter: boolean) {
    setError(null)
    setPendingDecrypt(decryptAfter)
    setAuthorizing(true)
    let passkeyApproved = false
    try {
      await vault.authorize()
      passkeyApproved = true
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setAuthorizing(false)
    }
    setUnlockPasskeyApproved(passkeyApproved)
    setUnlockOpen(true)
  }

  async function handleDecrypt() {
    if (authorizing) {
      return
    }
    setError(null)
    setResult(null)
    setCopied(false)
    if (!envelopeText.trim()) {
      setError('Paste the encrypted file or upload it first')
      return
    }

    if (keySource === 'vault') {
      if (vault.status === 'empty') {
        setError('No key in your vault. Create one in Configs first.')
        return
      }
      if (vault.status !== 'unlocked' || !vault.unlocked) {
        await authorizeForUnlock(true)
        return
      }
      await runDecryptWithVault(vault.unlocked)
      return
    }

    if (!privateKeyText.trim()) {
      setError('Paste your private key or upload it first')
      return
    }

    setBusy(true)
    try {
      const decrypted = await decryptSecret({
        envelopeText,
        privateKey: privateKeyText,
      })
      applyDecrypted(decrypted)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  async function handleVaultAuthorized(current: UnlockedVault | null) {
    if (!current) {
      return
    }
    setError(null)
    setKeySource('vault')
    setPrivateKeyText('')
    setPrivateKeyFileName('')
    if (pendingDecrypt) {
      setPendingDecrypt(false)
      await runDecryptWithVault(current)
    }
  }

  async function handleUseMyKey() {
    if (authorizing) {
      return
    }
    setError(null)
    if (vault.status === 'empty') {
      setError('No key in your vault. Create one in Configs first.')
      return
    }
    if (vault.status !== 'unlocked' || !vault.unlocked) {
      await authorizeForUnlock(false)
      return
    }
    setKeySource('vault')
    setPrivateKeyText('')
    setPrivateKeyFileName('')
  }

  function handleUseManualKey() {
    setKeySource('manual')
    setError(null)
  }

  async function handleCopy() {
    if (!result?.text) {
      return
    }
    try {
      await copyText(result.text)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  function handleDownload() {
    if (!result) {
      return
    }
    downloadBytes(result.filename, result.data, result.mime)
  }

  function handleClear() {
    setEnvelopeText('')
    setEnvelopeFileName('')
    setPrivateKeyText('')
    setPrivateKeyFileName('')
    setKeySource('manual')
    setUnlockOpen(false)
    setUnlockPasskeyApproved(false)
    setPendingDecrypt(false)
    setAuthorizing(false)
    setResult(null)
    setError(null)
    setCopied(false)
  }

  const hasKey = keySource === 'vault' ? vaultReady : privateKeyText.trim().length > 0
  const canDecrypt = envelopeText.trim().length > 0 && hasKey

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="flex flex-col p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <HugeiconsIcon
                icon={FileKeyIcon}
                size={18}
                strokeWidth={1.7}
                className="text-teal-500 dark:text-teal-400"
              />
              <h3 className="text-sm font-semibold tracking-tight">
                Encrypted file
              </h3>
            </div>
            <label className="inline-flex h-7 cursor-pointer items-center justify-center gap-1.5 rounded-[4px] border border-border bg-background px-2.5 text-[11px] font-medium outline-none transition-all duration-150 hover:-translate-y-px hover:bg-muted">
              <HugeiconsIcon icon={Upload01Icon} size={15} strokeWidth={1.8} />
              Upload
              <input
                type="file"
                className="sr-only"
                accept=".txt,text/plain,application/json"
                onChange={handleEnvelopeFile}
              />
            </label>
          </div>

          {envelopeFileName ? (
            <p className="mt-3 truncate text-xs text-muted-foreground">
              Loaded <span className="font-medium text-foreground">{envelopeFileName}</span>
            </p>
          ) : null}

          <textarea
            className={`${codeTextareaClass} mt-3 min-h-44 flex-1`}
            value={envelopeText}
            onChange={(event) => {
              setEnvelopeText(event.target.value)
              setEnvelopeFileName('')
            }}
            placeholder={'{\n  "version": "1.0",\n  "algorithm": "AES-256-GCM+RSA-OAEP-256",\n  ...\n}'}
            spellCheck={false}
            autoComplete="off"
            aria-label="Encrypted file content"
          />
          <p className={`mt-2 ${helpClass}`}>
            Paste the <code className="font-mono">.encrypted.txt</code> JSON or
            upload the file you received.
          </p>
        </Card>

        <Card className="flex flex-col p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <HugeiconsIcon
                icon={Key01Icon}
                size={18}
                strokeWidth={1.7}
                className="text-amber-500 dark:text-amber-400"
              />
              <h3 className="text-sm font-semibold tracking-tight">
                Private key
              </h3>
            </div>
            <div className="flex items-center gap-2">
              {keySource === 'manual' ? (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleUseMyKey}
                  disabled={authorizing}
                >
                  <HugeiconsIcon
                    icon={authorizing ? Loading03Icon : Key01Icon}
                    size={14}
                    strokeWidth={1.8}
                    className={authorizing ? 'animate-spin' : undefined}
                  />
                  {authorizing ? 'Waiting for passkey…' : 'Use my key'}
                </Button>
              ) : (
                <Button variant="ghost" size="sm" onClick={handleUseManualKey}>
                  <HugeiconsIcon
                    icon={Key01Icon}
                    size={14}
                    strokeWidth={1.8}
                  />
                  Use another key
                </Button>
              )}
              {keySource === 'manual' ? (
                <label className="inline-flex h-7 cursor-pointer items-center justify-center gap-1.5 rounded-[4px] border border-border bg-background px-2.5 text-[11px] font-medium outline-none transition-all duration-150 hover:-translate-y-px hover:bg-muted">
                  <HugeiconsIcon
                    icon={Upload01Icon}
                    size={15}
                    strokeWidth={1.8}
                  />
                  Upload
                  <input
                    type="file"
                    className="sr-only"
                    onChange={handlePrivateKeyFile}
                  />
                </label>
              ) : null}
            </div>
          </div>

          {keySource === 'manual' ? (
            <>
              {privateKeyFileName ? (
                <p className="mt-3 truncate text-xs text-muted-foreground">
                  Loaded{' '}
                  <span className="font-medium text-foreground">
                    {privateKeyFileName}
                  </span>
                </p>
              ) : null}

              <textarea
                className={`${codeTextareaClass} mt-3 min-h-44 flex-1`}
                value={privateKeyText}
                onChange={(event) => {
                  setPrivateKeyText(event.target.value)
                  setPrivateKeyFileName('')
                }}
                placeholder="-----BEGIN OPENSSH PRIVATE KEY-----"
                spellCheck={false}
                autoComplete="off"
                autoCapitalize="none"
                aria-label="Private key"
              />
              <p className={`mt-2 ${helpClass}`}>
                Unencrypted OpenSSH or PKCS#8 RSA key. It never leaves this tab
                and is cleared when you switch tabs.
                {vault.status === 'empty' ? (
                  <>
                    {' '}
                    <button
                      type="button"
                      className="font-medium text-foreground underline-offset-2 hover:underline"
                      onClick={onGoToConfigs}
                    >
                      Create your own key
                    </button>
                  </>
                ) : null}
              </p>
            </>
          ) : (
            <div className="mt-3 flex min-h-44 flex-1 flex-col justify-center">
              <div className={`${subtleCardClass} flex items-start gap-3`}>
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[4px] bg-success/10 text-success">
                  <HugeiconsIcon
                    icon={Settings01Icon}
                    size={18}
                    strokeWidth={1.7}
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium">Using your vault key</p>
                  <p className={`mt-1 ${helpClass}`}>
                    The private key stays encrypted at rest and is used directly
                    from memory. It never appears in this textbox.
                  </p>
                  {vault.record ? (
                    <p
                      className="mt-2 truncate font-mono text-[11px] text-muted-foreground"
                      title={vault.record.fingerprint}
                    >
                      {shortenFingerprint(vault.record.fingerprint)}
                    </p>
                  ) : null}
                </div>
              </div>
            </div>
          )}
        </Card>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className={`flex items-center gap-2 ${helpClass}`}>
          <HugeiconsIcon icon={Shield01Icon} size={15} strokeWidth={1.8} />
          The recipient fingerprint is checked before decryption.
        </p>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button
            variant="outline"
            onClick={handleClear}
            disabled={busy || authorizing || !hasSensitiveData}
          >
            <HugeiconsIcon icon={EraserIcon} size={16} strokeWidth={1.8} />
            Clear &amp; wipe
          </Button>
          <Button
            onClick={handleDecrypt}
            disabled={busy || authorizing || !canDecrypt}
          >
            <HugeiconsIcon
              icon={busy || authorizing ? Loading03Icon : LockKeyIcon}
              size={16}
              strokeWidth={1.8}
              className={busy || authorizing ? 'animate-spin' : undefined}
            />
            {authorizing
              ? 'Waiting for passkey…'
              : busy
                ? 'Decrypting…'
                : 'Decrypt'}
          </Button>
        </div>
      </div>

      {authorizing ? (
        <Alert variant="info">Waiting for passkey approval…</Alert>
      ) : null}
      {error ? <Alert>{error}</Alert> : null}

      {unlockOpen ? (
        <VaultUnlockDialog
          open
          vault={vault}
          passkeyApproved={unlockPasskeyApproved}
          onClose={() => {
            setUnlockOpen(false)
            setUnlockPasskeyApproved(false)
            setPendingDecrypt(false)
          }}
          onSuccess={handleVaultAuthorized}
        />
      ) : null}

      {result ? (
        <Card className="p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-[4px] bg-success/10 text-success">
                <HugeiconsIcon
                  icon={CheckmarkBadge01Icon}
                  size={18}
                  strokeWidth={1.7}
                />
              </div>
              <div>
                <h3 className="text-sm font-semibold tracking-tight">
                  Decryption successful
                </h3>
                <p className="text-xs text-muted-foreground">
                  Fingerprint matched · integrity verified
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {result.text !== null ? (
                <Button variant="outline" size="sm" onClick={handleCopy}>
                  <HugeiconsIcon
                    icon={copied ? CopyCheckIcon : Copy01Icon}
                    size={15}
                    strokeWidth={1.8}
                  />
                  {copied ? 'Copied' : 'Copy'}
                </Button>
              ) : null}
              <Button variant="outline" size="sm" onClick={handleDownload}>
                <HugeiconsIcon
                  icon={Download01Icon}
                  size={15}
                  strokeWidth={1.8}
                />
                Download
              </Button>
            </div>
          </div>

          <div className="mt-4">
            {result.text !== null ? (
              <textarea
                readOnly
                className={`${codeTextareaClass} min-h-48`}
                value={result.text}
                spellCheck={false}
                aria-label="Decrypted content"
              />
            ) : (
              <div className="flex items-center justify-between gap-3 rounded-[4px] border border-border bg-muted/30 p-4">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[4px] bg-background text-teal-500 dark:text-teal-400">
                    <HugeiconsIcon
                      icon={File01Icon}
                      size={18}
                      strokeWidth={1.7}
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">
                      {result.filename}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {formatBytes(result.data.length)}
                      {result.mime ? ` · ${result.mime}` : ''}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="mt-5 rounded-[4px] border border-border bg-muted/30 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <HugeiconsIcon
                  icon={Shield01Icon}
                  size={16}
                  strokeWidth={1.8}
                  className="text-muted-foreground"
                />
                <p className="text-xs font-medium">Verified sender metadata</p>
              </div>
              <span className="rounded-[3px] border border-success/30 bg-success/10 px-1.5 py-0.5 text-[10px] font-medium text-success">
                AES-GCM authenticated
              </span>
            </div>
            <p className={`mt-1 ${helpClass}`}>
              Integrity is verified, but this does not prove who sent the file.
              Confirm the fingerprint out of band.
            </p>
            <dl className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {[
                ['Encrypted at', formatTimestamp(result.metadata.encryptedAt)],
                ['OS', result.metadata.os],
                ['Browser', result.metadata.browser],
                ['Timezone', result.metadata.timezone],
                ['Screen', result.metadata.screenResolution],
                ['Language', result.metadata.language],
              ].map(([label, value]) => (
                <div key={label} className="min-w-0">
                  <dt className="text-[11px] uppercase tracking-wide text-muted-foreground">
                    {label}
                  </dt>
                  <dd className="truncate text-xs" title={value}>
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
            <p
              className="mt-3 truncate font-mono text-[11px] text-muted-foreground"
              title={result.recipientFingerprint}
            >
              Recipient: {shortenFingerprint(result.recipientFingerprint)}
            </p>
          </div>
        </Card>
      ) : null}
    </div>
  )
}
