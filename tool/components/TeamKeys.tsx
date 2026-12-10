import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  Cancel01Icon,
  Delete02Icon,
  Download01Icon,
  FingerPrintIcon,
  InformationCircleIcon,
  Upload01Icon,
  UserAdd01Icon,
  UserGroupIcon,
  UserIcon,
} from '@hugeicons/core-free-icons'
import type { Contact } from '../types'
import {
  createContact,
  importContacts,
  mergeContacts,
} from '../utils/storage'
import { downloadText, readFileAsText } from '../utils/files'
import {
  errorMessage,
  formatTimestamp,
  shortenFingerprint,
} from '../utils/format'
import { Alert, Button, Card } from './ui'
import {
  helpClass,
  inputClass,
  labelClass,
  textareaClass,
} from './styles'

interface TeamKeysProps {
  contacts: Contact[]
  onChange: (contacts: Contact[]) => void
}

export function TeamKeys({ contacts, onChange }: TeamKeysProps) {
  const [name, setName] = useState('')
  const [publicKey, setPublicKey] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [showGuide, setShowGuide] = useState(false)
  const importRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!showGuide) {
      return
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setShowGuide(false)
      }
    }
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [showGuide])

  async function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setNotice(null)
    setBusy(true)
    try {
      const contact = await createContact(name, publicKey)
      if (contacts.some((item) => item.fingerprint === contact.fingerprint)) {
        throw new Error('That public key is already in your team keys')
      }
      onChange([...contacts, contact])
      setName('')
      setPublicKey('')
      setNotice(`${contact.name} was added to your team keys`)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  function handleDelete(contact: Contact) {
    const confirmed = window.confirm(
      `Remove ${contact.name} from your team keys?`,
    )
    if (!confirmed) {
      return
    }
    onChange(contacts.filter((item) => item.id !== contact.id))
    setError(null)
    setNotice(`${contact.name} was removed`)
  }

  function handleExport() {
    if (contacts.length === 0) {
      return
    }
    downloadText(
      'krypt-contacts.json',
      JSON.stringify(contacts, null, 2),
      'application/json',
    )
    setNotice('Contacts exported')
  }

  async function handleImport(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) {
      return
    }
    setError(null)
    setNotice(null)
    setBusy(true)
    try {
      const incoming = await importContacts(await readFileAsText(file))
      const merged = mergeContacts(contacts, incoming)
      const added = merged.length - contacts.length
      onChange(merged)
      setNotice(
        `Imported ${incoming.length} key${incoming.length === 1 ? '' : 's'} (${added} new)`,
      )
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <Card className="h-fit p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <HugeiconsIcon
              icon={UserAdd01Icon}
              size={18}
              strokeWidth={1.7}
              className="text-amber-500 dark:text-amber-400"
            />
            <h3 className="text-sm font-semibold tracking-tight">
              Add a team key
            </h3>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={() => setShowGuide(true)}
            aria-label="How to get an SSH public key"
            title="How to get an SSH public key"
          >
            <HugeiconsIcon
              icon={InformationCircleIcon}
              size={15}
              strokeWidth={1.8}
            />
          </Button>
        </div>
        <p className={`mt-1 ${helpClass}`}>
          Paste a teammate&apos;s <code className="font-mono">ssh-rsa</code>{' '}
          public key. Only public keys are stored in this browser.
        </p>

        <form className="mt-5 space-y-4" onSubmit={handleAdd}>
          <div className="space-y-1.5">
            <label className={labelClass} htmlFor="contact-name">
              Name
            </label>
            <input
              id="contact-name"
              className={inputClass}
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Ada Lovelace"
              autoComplete="off"
              disabled={busy}
            />
          </div>

          <div className="space-y-1.5">
            <label className={labelClass} htmlFor="contact-key">
              Public key
            </label>
            <textarea
              id="contact-key"
              className={`${textareaClass} min-h-28 font-mono text-xs leading-relaxed`}
              value={publicKey}
              onChange={(event) => setPublicKey(event.target.value)}
              placeholder="ssh-rsa AAAAB3NzaC1yc2EAAAADAQAB... user@host"
              spellCheck={false}
              autoComplete="off"
              disabled={busy}
            />
            <p className={helpClass}>
              Fingerprints are computed locally and shown for verification.
            </p>
          </div>

          {error ? <Alert>{error}</Alert> : null}
          {notice ? <Alert variant="success">{notice}</Alert> : null}

          <Button type="submit" className="w-full" disabled={busy}>
            <HugeiconsIcon
              icon={busy ? FingerPrintIcon : UserAdd01Icon}
              size={16}
              strokeWidth={1.8}
            />
            {busy ? 'Validating key…' : 'Add team key'}
          </Button>
        </form>
      </Card>

      <Card className="p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <HugeiconsIcon
                icon={UserGroupIcon}
                size={18}
                strokeWidth={1.7}
                className="text-amber-500 dark:text-amber-400"
              />
              <h3 className="text-sm font-semibold tracking-tight">
                Team keys
              </h3>
            </div>
            <p className={`mt-1 ${helpClass}`}>
              {contacts.length === 0
                ? 'No contacts saved yet'
                : `${contacts.length} contact${contacts.length === 1 ? '' : 's'} saved`}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <input
              ref={importRef}
              type="file"
              accept=".json,application/json"
              className="sr-only"
              onChange={handleImport}
            />
            <Button
              variant="outline"
              size="sm"
              onClick={() => importRef.current?.click()}
              disabled={busy}
            >
              <HugeiconsIcon icon={Upload01Icon} size={15} strokeWidth={1.8} />
              Import
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleExport}
              disabled={contacts.length === 0}
            >
              <HugeiconsIcon
                icon={Download01Icon}
                size={15}
                strokeWidth={1.8}
              />
              Export
            </Button>
          </div>
        </div>

        <div className="mt-5">
          {contacts.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-[4px] border border-dashed border-border px-6 py-12 text-center">
              <div className="flex h-10 w-10 items-center justify-center rounded-[4px] bg-amber-500/10 text-amber-500 dark:text-amber-400">
                <HugeiconsIcon
                  icon={UserIcon}
                  size={20}
                  strokeWidth={1.6}
                />
              </div>
              <p className="mt-3 text-sm font-medium">No team keys yet</p>
              <p className={`mt-1 max-w-xs ${helpClass}`}>
                Add a teammate&apos;s public key to start encrypting secrets for
                them.
              </p>
            </div>
          ) : (
            <ul className="space-y-2">
              {contacts.map((contact) => (
                <li
                  key={contact.id}
                  className="flex items-start justify-between gap-3 rounded-[4px] border border-border bg-background p-3.5"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[6px] bg-muted text-muted-foreground">
                      <HugeiconsIcon
                        icon={UserIcon}
                        size={18}
                        strokeWidth={1.7}
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">
                        {contact.name}
                      </p>
                      <p
                        className="mt-0.5 truncate font-mono text-[11px] text-muted-foreground"
                        title={contact.fingerprint}
                      >
                        {shortenFingerprint(contact.fingerprint)}
                      </p>
                      <p className="mt-1 text-[11px] text-muted-foreground">
                        Added {formatTimestamp(contact.createdAt)}
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(contact)}
                    aria-label={`Remove ${contact.name}`}
                    title={`Remove ${contact.name}`}
                  >
                    <HugeiconsIcon
                      icon={Delete02Icon}
                      size={16}
                      strokeWidth={1.8}
                    />
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Card>
      </div>
      {showGuide ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={() => setShowGuide(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ssh-guide-title"
            className="w-full max-w-md rounded-[6px] border border-border bg-card p-5"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2">
                <HugeiconsIcon
                  icon={InformationCircleIcon}
                  size={18}
                  strokeWidth={1.7}
                  className="text-amber-500 dark:text-amber-400"
                />
                <h3
                  id="ssh-guide-title"
                  className="text-sm font-semibold tracking-tight"
                >
                  Get your SSH public key
                </h3>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={() => setShowGuide(false)}
                aria-label="Close guide"
              >
                <HugeiconsIcon
                  icon={Cancel01Icon}
                  size={15}
                  strokeWidth={1.8}
                />
              </Button>
            </div>

            <ol className="mt-4 space-y-3 text-xs text-muted-foreground">
              <li>
                <span className="font-medium text-foreground">
                  1. Check for an existing RSA key.
                </span>
                <div className="mt-1.5 space-y-1 font-mono text-[11px] text-foreground">
                  <p>macOS / Linux</p>
                  <code className="block rounded-[3px] border border-border bg-muted px-2 py-1">
                    cat ~/.ssh/id_krypt.pub
                  </code>
                  <p className="pt-1">Windows PowerShell</p>
                  <code className="block rounded-[3px] border border-border bg-muted px-2 py-1">
                    type $env:USERPROFILE\.ssh\id_krypt.pub
                  </code>
                  <p className="pt-1 text-[10px]">
                    (Or use <code className="font-mono text-foreground">id_rsa.pub</code> if that is your key name.)
                  </p>
                </div>
                <p className="mt-1">
                  If the output starts with{' '}
                  <code className="font-mono text-foreground">ssh-rsa</code>,
                  copy the whole line.
                </p>
              </li>
              <li>
                <span className="font-medium text-foreground">
                  2. Generate one if missing.
                </span>
                <code className="mt-1.5 block rounded-[3px] border border-border bg-muted px-2 py-1 font-mono text-[11px] text-foreground">
                  ssh-keygen -t rsa -b 4096 -C "you@company.com"
                </code>
                <p className="mt-1">
                  When asked for file path/name, use{' '}
                  <code className="font-mono text-foreground">id_krypt</code>{' '}
                  (for example{' '}
                  <code className="font-mono text-foreground">
                    ~/.ssh/id_krypt
                  </code>
                  ). Press Enter twice for an empty passphrase — encrypted
                  private keys cannot be used here.
                </p>
              </li>
              <li>
                <span className="font-medium text-foreground">
                  3. Paste it into the Public key field.
                </span>
                <p className="mt-1">
                  Only{' '}
                  <code className="font-mono text-foreground">ssh-rsa</code>{' '}
                  keys are supported.{' '}
                  <code className="font-mono text-foreground">ssh-ed25519</code>{' '}
                  will be rejected.
                </p>
              </li>
              <li>
                <span className="font-medium text-foreground">
                  4. Keep the private key secret.
                </span>
                <p className="mt-1">
                  The receiver needs{' '}
                  <code className="font-mono text-foreground">id_rsa</code> to
                  decrypt. Never send it through chat or email.
                </p>
              </li>
            </ol>

            <div className="mt-5 flex justify-end">
              <Button size="sm" onClick={() => setShowGuide(false)} autoFocus>
                Got it
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  )
}
