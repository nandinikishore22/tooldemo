import { useState } from 'react'
import type { ChangeEvent } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  CheckmarkCircle02Icon,
  Copy01Icon,
  CopyCheckIcon,
  Delete02Icon,
  Download01Icon,
  File01Icon,
  FileLockIcon,
  FileUploadIcon,
  Key01Icon,
  Loading03Icon,
  LockKeyIcon,
  Shield01Icon,
  UserGroupIcon,
} from '@hugeicons/core-free-icons'
import type { Contact, SenderMetadata, VaultStatus } from '../types'
import { encryptSecret } from '../crypto/cryptoEngine'
import { collectSenderMetadata } from '../utils/senderFingerprint'
import { copyText, downloadText, readFileAsBytes } from '../utils/files'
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
  labelClass,
  selectClass,
  textareaClass,
} from './styles'

interface EncryptTabProps {
  contacts: Contact[]
  vaultStatus: VaultStatus
  onGoToKeys: () => void
  onGoToConfigs: () => void
}

type InputMode = 'text' | 'file'

export function EncryptTab({
  contacts,
  vaultStatus,
  onGoToKeys,
  onGoToConfigs,
}: EncryptTabProps) {
  const [selectedId, setSelectedId] = useState('')
  const [mode, setMode] = useState<InputMode>('text')
  const [secretText, setSecretText] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [result, setResult] = useState<string | null>(null)
  const [resultRecipient, setResultRecipient] = useState('')
  const [resultFingerprint, setResultFingerprint] = useState('')
  const [metadata, setMetadata] = useState<SenderMetadata | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [copied, setCopied] = useState(false)

  const selectedContact =
    contacts.find((contact) => contact.id === selectedId) ?? contacts[0]

  if (!selectedContact) {
    return (
      <Card className="p-6 sm:p-8">
        <div className="mx-auto flex max-w-md flex-col items-center text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-[6px] bg-amber-500/10 text-amber-500 dark:text-amber-400">
            <HugeiconsIcon icon={UserGroupIcon} size={22} strokeWidth={1.6} />
          </div>
          <h3 className="mt-3 text-base font-semibold tracking-tight">
            Add a recipient first
          </h3>
          <p className={`mt-1 ${helpClass}`}>
            Encryption needs a teammate&apos;s{' '}
            <code className="font-mono">ssh-rsa</code> public key. Add one in
            Team Keys to get started.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <Button onClick={onGoToKeys}>
              <HugeiconsIcon icon={Key01Icon} size={16} strokeWidth={1.8} />
              Go to Team Keys
            </Button>
            <Button variant="outline" onClick={onGoToConfigs}>
              <HugeiconsIcon icon={LockKeyIcon} size={16} strokeWidth={1.8} />
              {vaultStatus === 'empty' ? 'Create my key' : 'View my key'}
            </Button>
          </div>
        </div>
      </Card>
    )
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0] ?? null
    event.target.value = ''
    setFile(selected)
    setError(null)
  }

  async function handleEncrypt() {
    setError(null)
    if (!selectedContact) {
      setError('Select a recipient before encrypting')
      return
    }

    if (mode === 'text' && secretText.length === 0) {
      setError('Paste some text to encrypt')
      return
    }
    if (mode === 'file' && !file) {
      setError('Choose a file to encrypt')
      return
    }

    setBusy(true)
    try {
      const data =
        mode === 'text' ? new TextEncoder().encode(secretText) : await readFileAsBytes(file as File)
      const payload =
        mode === 'text'
          ? { type: 'text' as const }
          : {
              type: 'file' as const,
              filename: (file as File).name,
              mime: (file as File).type || 'application/octet-stream',
            }
      const senderMetadata = collectSenderMetadata()
      const envelope = await encryptSecret({
        data,
        recipientPublicKey: selectedContact.publicKey,
        metadata: senderMetadata,
        payload,
      })
      setResult(envelope)
      setResultRecipient(selectedContact.name)
      setResultFingerprint(selectedContact.fingerprint)
      setMetadata(senderMetadata)
      setCopied(false)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  async function handleCopy() {
    if (!result) {
      return
    }
    try {
      await copyText(result)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  function handleClear() {
    setResult(null)
    setResultRecipient('')
    setResultFingerprint('')
    setMetadata(null)
    setError(null)
    setCopied(false)
  }

  const canEncrypt =
    mode === 'text' ? secretText.length > 0 : file !== null

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
      <Card className="h-fit p-4 sm:p-5">
        <div className="flex items-center gap-2">
          <HugeiconsIcon
            icon={LockKeyIcon}
            size={18}
            strokeWidth={1.7}
            className="text-violet-500 dark:text-violet-400"
          />
          <h3 className="text-sm font-semibold tracking-tight">
            Compose secret
          </h3>
        </div>

        <div className="mt-5 space-y-5">
          <div className="space-y-1.5">
            <label className={labelClass} htmlFor="recipient">
              Recipient
            </label>
            <div className="relative">
              <select
                id="recipient"
                className={selectClass}
                value={selectedContact.id}
                onChange={(event) => setSelectedId(event.target.value)}
                disabled={busy}
              >
                {contacts.map((contact) => (
                  <option key={contact.id} value={contact.id}>
                    {contact.name}
                  </option>
                ))}
              </select>
              <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-muted-foreground">
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 12 12"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M2.5 4.5 6 8l3.5-3.5"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </div>
            <p className={`${helpClass} truncate font-mono`} title={selectedContact.fingerprint}>
              {shortenFingerprint(selectedContact.fingerprint)}
            </p>
          </div>

          <div className="inline-flex rounded-[4px] border border-border bg-muted p-0.5">
            <button
              type="button"
              onClick={() => setMode('text')}
              aria-pressed={mode === 'text'}
              className={`rounded-[3px] px-2.5 py-1 text-xs font-medium transition-all duration-150 hover:-translate-y-px ${
                mode === 'text'
                  ? 'bg-background text-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Text
            </button>
            <button
              type="button"
              onClick={() => setMode('file')}
              aria-pressed={mode === 'file'}
              className={`rounded-[3px] px-2.5 py-1 text-xs font-medium transition-all duration-150 hover:-translate-y-px ${
                mode === 'file'
                  ? 'bg-background text-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              File
            </button>
          </div>

          {mode === 'text' ? (
            <div className="space-y-1.5">
              <label className={labelClass} htmlFor="secret-text">
                Secret
              </label>
              <textarea
                id="secret-text"
                className={`${textareaClass} min-h-36 font-mono text-xs leading-relaxed`}
                value={secretText}
                onChange={(event) => setSecretText(event.target.value)}
                placeholder={'DATABASE_URL=postgres://...\nAPI_KEY=sk_live_...'}
                spellCheck={false}
                autoComplete="off"
                disabled={busy}
              />
              <p className={helpClass}>
                {secretText.length.toLocaleString()} character
                {secretText.length === 1 ? '' : 's'} · stays in this tab only
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              <span className={labelClass}>File</span>
              {file ? (
                <div className="flex items-center justify-between gap-3 rounded-[4px] border border-border bg-muted/30 p-3.5">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[6px] bg-background text-muted-foreground">
                      <HugeiconsIcon
                        icon={File01Icon}
                        size={18}
                        strokeWidth={1.7}
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">
                        {file.name}
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {formatBytes(file.size)}
                        {file.type ? ` · ${file.type}` : ''}
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setFile(null)}
                    aria-label="Remove file"
                    title="Remove file"
                  >
                    <HugeiconsIcon
                      icon={Delete02Icon}
                      size={16}
                      strokeWidth={1.8}
                    />
                  </Button>
                </div>
              ) : (
                <label className="flex cursor-pointer flex-col items-center justify-center rounded-[4px] border border-dashed border-border bg-muted/30 px-6 py-10 text-center transition-colors hover:bg-muted/60">
                  <HugeiconsIcon
                    icon={FileUploadIcon}
                    size={24}
                    strokeWidth={1.6}
                    className="text-muted-foreground"
                  />
                  <span className="mt-2 text-sm font-medium">
                    Choose a file
                  </span>
                  <span className={`mt-1 ${helpClass}`}>
                    .env, .txt, .json, .jks, .keystore
                  </span>
                  <input
                    type="file"
                    className="sr-only"
                    accept=".env,.txt,.json,.jks,.keystore,text/plain,application/json"
                    onChange={handleFileChange}
                    disabled={busy}
                  />
                </label>
              )}
            </div>
          )}

          {error ? <Alert>{error}</Alert> : null}

          <Button
            className="w-full"
            onClick={handleEncrypt}
            disabled={busy || !canEncrypt}
          >
            <HugeiconsIcon
              icon={busy ? Loading03Icon : LockKeyIcon}
              size={16}
              strokeWidth={1.8}
              className={busy ? 'animate-spin' : undefined}
            />
            {busy ? 'Encrypting…' : 'Encrypt secret'}
          </Button>
        </div>
      </Card>

      <Card className="flex h-fit flex-col p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <HugeiconsIcon
              icon={FileLockIcon}
              size={18}
              strokeWidth={1.7}
              className="text-teal-500 dark:text-teal-400"
            />
            <h3 className="text-sm font-semibold tracking-tight">
              Encrypted output
            </h3>
          </div>
          {result ? (
            <Button variant="ghost" size="sm" onClick={handleClear}>
              Clear
            </Button>
          ) : null}
        </div>

        {!result || !metadata ? (
          <div className="mt-5 flex flex-1 flex-col items-center justify-center rounded-[4px] border border-dashed border-border px-6 py-14 text-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-[6px] bg-teal-500/10 text-teal-500 dark:text-teal-400">
              <HugeiconsIcon icon={FileLockIcon} size={20} strokeWidth={1.6} />
            </div>
            <p className="mt-3 text-sm font-medium">Nothing encrypted yet</p>
            <p className={`mt-1 max-w-xs ${helpClass}`}>
              Your encrypted envelope will appear here, ready to copy or
              download and send to the recipient.
            </p>
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            <div className="rounded-[4px] border border-success/30 bg-success/10 p-3.5">
              <div className="flex items-center gap-2 text-success">
                <HugeiconsIcon
                  icon={CheckmarkCircle02Icon}
                  size={18}
                  strokeWidth={1.8}
                />
                <p className="text-sm font-medium">Encrypted for {resultRecipient}</p>
              </div>
              <p className="mt-1 font-mono text-[11px] text-muted-foreground">
                {shortenFingerprint(resultFingerprint)}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <span className="rounded-[4px] border border-border bg-muted/50 px-2 py-1 text-[11px] font-medium text-muted-foreground">
                AES-256-GCM
              </span>
              <span className="rounded-[4px] border border-border bg-muted/50 px-2 py-1 text-[11px] font-medium text-muted-foreground">
                RSA-OAEP-256
              </span>
              <span className="rounded-[4px] border border-border bg-muted/50 px-2 py-1 text-[11px] font-medium text-muted-foreground">
                v1.0
              </span>
            </div>

            <textarea
              readOnly
              className={`${codeTextareaClass} min-h-44`}
              value={result}
              spellCheck={false}
              aria-label="Encrypted output"
            />

            <div className="flex flex-wrap gap-2">
              <Button onClick={handleCopy}>
                <HugeiconsIcon
                  icon={copied ? CopyCheckIcon : Copy01Icon}
                  size={16}
                  strokeWidth={1.8}
                />
                {copied ? 'Copied' : 'Copy encrypted text'}
              </Button>
              <Button
                variant="outline"
                onClick={() =>
                  downloadText('secret.encrypted.txt', result)
                }
              >
                <HugeiconsIcon
                  icon={Download01Icon}
                  size={16}
                  strokeWidth={1.8}
                />
                Download
              </Button>
            </div>

            <div className="rounded-[4px] border border-border bg-muted/30 p-4">
              <div className="flex items-center gap-2">
                <HugeiconsIcon
                  icon={Shield01Icon}
                  size={16}
                  strokeWidth={1.8}
                  className="text-muted-foreground"
                />
                <p className="text-xs font-medium">Attached sender metadata</p>
              </div>
              <p className={`mt-1 ${helpClass}`}>
                Authenticated as AES-GCM additional data. It cannot be changed
                without breaking decryption.
              </p>
              <dl className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {[
                  ['Encrypted at', formatTimestamp(metadata.encryptedAt)],
                  ['OS', metadata.os],
                  ['Browser', metadata.browser],
                  ['Timezone', metadata.timezone],
                  ['Screen', metadata.screenResolution],
                  ['Language', metadata.language],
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
            </div>
          </div>
        )}
      </Card>
    </div>
  )
}
