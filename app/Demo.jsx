'use client'
import { useRef, useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  Alert02Icon,
  ArrowRight01Icon,
  CheckmarkCircle02Icon,
  Copy01Icon,
  Download04Icon,
  File02Icon,
  FileKeyIcon,
  Key01Icon,
  LockKeyIcon,
  RefreshIcon,
  Share08Icon,
  SquareUnlock02Icon,
  Upload04Icon,
} from '@hugeicons/core-free-icons'
import { decodeText, decryptEnvelope, encryptBytes, encryptText, generateKeyPair, parseEnvelope, tamper } from './demo-crypto'

const STEPS = [
  { id: 'key', label: 'Key', icon: Key01Icon },
  { id: 'share', label: 'Share', icon: Share08Icon },
  { id: 'encrypt', label: 'Encrypt', icon: LockKeyIcon },
  { id: 'decrypt', label: 'Decrypt', icon: FileKeyIcon },
  { id: 'open', label: 'Open file', icon: SquareUnlock02Icon },
]

// Placeholder values only. Not real credentials.
const SAMPLE = `DATABASE_URL=postgres://user:password@localhost:5432/app
API_KEY=example-api-key
JWT_SECRET=example-jwt-secret`

// Same file types the Krypt app accepts in its Encrypt tab.
const FILE_ACCEPT = '.env,.txt,.json,.jks,.keystore,text/plain,application/json'
const MAX_FILE = 5 * 1024 * 1024

const btn =
  'inline-flex h-10 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50'
const btnGhost =
  'inline-flex h-10 items-center justify-center gap-2 rounded-md border border-border px-4 text-sm font-medium transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-50'
const label = 'block text-[11px] font-medium uppercase tracking-wider text-muted-foreground'

function short(text, head = 28, tail = 14) {
  return text.length > head + tail + 1 ? `${text.slice(0, head)}…${text.slice(-tail)}` : text
}

function formatSize(n) {
  if (n < 1024) return `${n} B`
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`
  return `${(n / (1024 * 1024)).toFixed(1)} MB`
}

function download(name, data, type = 'text/plain') {
  const url = URL.createObjectURL(new Blob([data], { type }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

// Same rule the app uses to decide whether to preview decrypted content.
function looksTextual(payload) {
  const name = payload.filename || ''
  const mime = payload.mime || ''
  return (
    payload.type === 'text' ||
    mime.startsWith('text/') ||
    mime === 'application/json' ||
    /\.(txt|json|env|md|csv|ya?ml|xml|log)$/i.test(name)
  )
}

function Field({ title, children, mono = false }) {
  return (
    <div className="rounded-lg border border-border bg-muted/40 px-3.5 py-2.5">
      <div className={label}>{title}</div>
      <div className={`mt-1 break-all text-[13px] ${mono ? 'font-mono' : ''}`}>{children}</div>
    </div>
  )
}

function Note({ tone = 'ok', children }) {
  const styles =
    tone === 'ok'
      ? 'border-emerald-500/30 bg-emerald-500/[0.06] text-emerald-700 dark:text-emerald-400'
      : 'border-red-500/30 bg-red-500/[0.06] text-red-700 dark:text-red-400'
  return (
    <div className={`flex items-start gap-2.5 rounded-lg border px-3.5 py-3 text-sm ${styles}`}>
      <HugeiconsIcon icon={tone === 'ok' ? CheckmarkCircle02Icon : Alert02Icon} size={18} className="mt-px shrink-0" />
      <div>{children}</div>
    </div>
  )
}

function Segmented({ value, onChange, options }) {
  return (
    <div className="inline-flex rounded-md border border-border bg-muted/50 p-0.5">
      {options.map(([v, text]) => (
        <button
          key={v}
          type="button"
          onClick={() => onChange(v)}
          className={`h-8 rounded px-3.5 text-sm font-medium transition-colors ${
            value === v ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          {text}
        </button>
      ))}
    </div>
  )
}

export function Demo({ toolUrl }) {
  const [step, setStep] = useState(0)
  const [done, setDone] = useState(-1) // highest completed step index
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [keys, setKeys] = useState(null)
  const [shared, setShared] = useState(false)
  const [copied, setCopied] = useState(false)

  // Encrypt
  const [mode, setMode] = useState('text')
  const [secret, setSecret] = useState(SAMPLE)
  const [file, setFile] = useState(null)
  const [envelope, setEnvelope] = useState('')

  // Decrypt
  const [received, setReceived] = useState(null) // { name, text }
  const [tamperResult, setTamperResult] = useState('')
  const [result, setResult] = useState(null)

  const fileInput = useRef(null)
  const receivedInput = useRef(null)

  const complete = (i) => {
    setDone((d) => Math.max(d, i))
    setStep(i + 1)
    setError('')
  }

  const run = async (fn) => {
    setBusy(true)
    setError('')
    try {
      await fn()
    } catch (e) {
      setError(e?.message || 'Something went wrong.')
    } finally {
      setBusy(false)
    }
  }

  const reset = () => {
    setStep(0)
    setDone(-1)
    setError('')
    setKeys(null)
    setShared(false)
    setMode('text')
    setSecret(SAMPLE)
    setFile(null)
    setEnvelope('')
    setReceived(null)
    setTamperResult('')
    setResult(null)
  }

  const clearEncrypted = () => {
    setEnvelope('')
    setReceived(null)
    setResult(null)
    setTamperResult('')
    setDone((d) => Math.min(d, 1))
  }

  /* Step 1 */
  const onGenerate = () => run(async () => setKeys(await generateKeyPair()))

  /* Step 2 */
  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(keys.sshPublicKey)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {}
  }

  /* Step 3 */
  const onPickFile = (e) => {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (!f) return
    if (f.size > MAX_FILE) {
      setError(`This demo accepts files up to ${formatSize(MAX_FILE)}.`)
      return
    }
    setError('')
    setFile(f)
    clearEncrypted()
  }

  const onEncrypt = () =>
    run(async () => {
      if (mode === 'text') {
        setEnvelope(await encryptText(secret, keys))
      } else {
        const bytes = new Uint8Array(await file.arrayBuffer())
        setEnvelope(
          await encryptBytes(bytes, keys, {
            type: 'file',
            filename: file.name,
            mime: file.type || 'application/octet-stream',
          }),
        )
      }
      setReceived(null)
      setResult(null)
      setTamperResult('')
    })

  const onSend = () => {
    setReceived({ name: 'secret.encrypted.txt', text: envelope })
    setTamperResult('')
    setResult(null)
    complete(2)
  }

  const onDownloadEncrypted = () => {
    download('secret.encrypted.txt', envelope)
    setDone((d) => Math.max(d, 2))
  }

  /* Step 4 */
  const onLoadReceived = (e) => {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (!f) return
    run(async () => {
      const text = await f.text()
      parseEnvelope(text) // throws a readable error if it isn't a Krypt file
      setReceived({ name: f.name, text })
      setTamperResult('')
      setResult(null)
    })
  }

  const onDecrypt = () =>
    run(async () => {
      setResult(await decryptEnvelope(received.text, keys))
      complete(3)
    })

  const onTamper = () =>
    run(async () => {
      try {
        await decryptEnvelope(tamper(received.text), keys)
        setTamperResult('Unexpected: the modified copy opened.')
      } catch (e) {
        setTamperResult(e.message)
      }
    })

  const receivedEnv = (() => {
    try {
      return received ? parseEnvelope(received.text) : null
    } catch {
      return null
    }
  })()
  const fingerprintsMatch = receivedEnv && keys && receivedEnv.recipientFingerprint === keys.fingerprint

  const canOpen = (i) => i <= done + 1

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-2xl shadow-black/5">
      {/* Stepper */}
      <div data-stepper className="flex items-stretch border-b border-border bg-muted/30">
        {STEPS.map((s, i) => {
          const active = i === step
          const isDone = i <= done
          return (
            <button
              key={s.id}
              type="button"
              disabled={!canOpen(i)}
              onClick={() => {
                setStep(i)
                setError('')
              }}
              className={`relative flex min-w-0 flex-1 flex-col items-center gap-1.5 px-1 py-3 text-center text-[11px] transition-colors disabled:cursor-not-allowed sm:flex-row sm:gap-2.5 sm:px-4 sm:py-4 sm:text-left sm:text-sm ${
                active ? 'bg-card text-foreground' : 'text-muted-foreground hover:text-foreground disabled:hover:text-muted-foreground'
              }`}
            >
              <span
                className={`inline-flex size-7 shrink-0 items-center justify-center rounded-full border ${
                  isDone
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                    : active
                      ? 'border-brand/50 bg-brand/10 text-brand'
                      : 'border-border'
                }`}
              >
                <HugeiconsIcon icon={isDone ? CheckmarkCircle02Icon : s.icon} size={14} />
              </span>
              <span className="whitespace-nowrap font-medium">{s.label}</span>
              {active && <span className="absolute inset-x-0 bottom-0 h-0.5 bg-brand" />}
            </button>
          )
        })}
      </div>

      <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[0.8fr_1.2fr]">
        {/* Left: what is happening */}
        <div>
          {step === 0 && (
            <>
              <h3 className="text-lg font-semibold">Create your key pair</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                The receiver generates an RSA-2048 key pair in their browser. The <b className="text-foreground">public key</b> is a
                lock anyone can use. The <b className="text-foreground">private key</b> never leaves this page.
              </p>
              <p className="mt-3 text-xs text-muted-foreground">In the app: Configs tab, Generate key pair, then set a vault password.</p>
            </>
          )}
          {step === 1 && (
            <>
              <h3 className="text-lg font-semibold">Share your public key</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Send the public key to your teammate. They save it once in Team Keys, together with its fingerprint. Sharing a public
                key is safe. It can only lock, never unlock.
              </p>
              <p className="mt-3 text-xs text-muted-foreground">In the app: copy or share your key in Configs. Your teammate adds it in Team Keys.</p>
            </>
          )}
          {step === 2 && (
            <>
              <h3 className="text-lg font-semibold">Encrypt a secret or a file</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Your teammate encrypts text or a file for you. A one-time AES-256-GCM key seals the content, and that key is locked
                with your public key. The result is one file, secret.encrypted.txt.
              </p>
              <p className="mt-3 text-xs text-muted-foreground">
                In real use, this file is sent over email or chat. Here you can send it to the next step, or download it and upload it
                there yourself.
              </p>
            </>
          )}
          {step === 3 && (
            <>
              <h3 className="text-lg font-semibold">Receive and decrypt</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                The receiver loads the file. Krypt first checks that it was encrypted for their key, then opens it with their private
                key. If anything in the file was changed on the way, it refuses to open it.
              </p>
              <p className="mt-3 text-xs text-muted-foreground">In the app: Decrypt tab. Upload or paste the file, then decrypt with your vault key.</p>
            </>
          )}
          {step === 4 && (
            <>
              <h3 className="text-lg font-semibold">Open the file</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                The original content is back, along with sender details that could not have been altered. Nothing was uploaded at
                any point.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                <button type="button" onClick={reset} className={btnGhost}>
                  <HugeiconsIcon icon={RefreshIcon} size={16} />
                  Start over
                </button>
                {toolUrl && (
                  <a href={toolUrl} target="_blank" rel="noopener noreferrer" className={btn}>
                    Open the app
                  </a>
                )}
              </div>
            </>
          )}
          <p className="mt-6 border-t border-border pt-4 text-xs leading-relaxed text-muted-foreground">
            The demo key exists only in this tab. Files encrypted here can be opened here until you leave or refresh the page.
          </p>
        </div>

        {/* Right: interactive area */}
        <div className="min-w-0 space-y-3">
          {error && <Note tone="error">{error}</Note>}

          {/* Step 1: Key */}
          {step === 0 &&
            (keys ? (
              <>
                <Field title="Public key (ssh-rsa)" mono>
                  {short(keys.sshPublicKey, 46, 18)}
                </Field>
                <Field title="Fingerprint" mono>
                  {keys.fingerprint}
                </Field>
                <Field title="Private key">
                  <span className="text-muted-foreground">Kept in memory only. Never displayed.</span>
                </Field>
                <div className="pt-2">
                  <button type="button" className={btn} onClick={() => complete(0)}>
                    Continue
                  </button>
                </div>
              </>
            ) : (
              <div className="flex min-h-[240px] flex-col items-center justify-center rounded-xl border border-dashed border-border p-8 text-center">
                <span className="inline-flex size-12 items-center justify-center rounded-full bg-brand/10 text-brand">
                  <HugeiconsIcon icon={Key01Icon} size={22} />
                </span>
                <p className="mt-4 text-sm text-muted-foreground">No key pair yet.</p>
                <button type="button" className={`${btn} mt-4`} onClick={onGenerate} disabled={busy}>
                  {busy ? 'Generating…' : 'Generate key pair'}
                </button>
              </div>
            ))}

          {/* Step 2: Share */}
          {step === 1 && keys && (
            <>
              <div className="rounded-xl border border-border p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className={label}>Your public key</div>
                  <button type="button" onClick={onCopy} className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground">
                    <HugeiconsIcon icon={Copy01Icon} size={14} />
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                </div>
                <div className="mt-2 break-all font-mono text-[12px]">{short(keys.sshPublicKey, 60, 18)}</div>
              </div>
              <div className="flex justify-center text-muted-foreground">
                <HugeiconsIcon icon={ArrowRight01Icon} size={18} className="rotate-90" />
              </div>
              <div className={`rounded-xl border p-4 transition-colors ${shared ? 'border-emerald-500/40 bg-emerald-500/[0.04]' : 'border-dashed border-border'}`}>
                <div className={label}>Teammate’s Team Keys</div>
                {shared ? (
                  <div className="mt-3 flex items-center gap-3">
                    <span className="inline-flex size-9 items-center justify-center rounded-full bg-amber-500/15 text-sm font-semibold text-amber-600 dark:text-amber-400">
                      Y
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-medium">You</div>
                      <div className="truncate font-mono text-[11px] text-muted-foreground">{keys.fingerprint}</div>
                    </div>
                    <HugeiconsIcon icon={CheckmarkCircle02Icon} size={18} className="ml-auto text-emerald-500" />
                  </div>
                ) : (
                  <p className="mt-2 text-sm text-muted-foreground">Empty. Share your key to add it.</p>
                )}
              </div>
              <div className="pt-2">
                {shared ? (
                  <button type="button" className={btn} onClick={() => complete(1)}>
                    Continue
                  </button>
                ) : (
                  <button type="button" className={btn} onClick={() => setShared(true)}>
                    <HugeiconsIcon icon={Share08Icon} size={16} />
                    Share public key
                  </button>
                )}
              </div>
            </>
          )}

          {/* Step 3: Encrypt */}
          {step === 2 && keys && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <Segmented
                  value={mode}
                  onChange={(v) => {
                    setMode(v)
                    setError('')
                    clearEncrypted()
                  }}
                  options={[
                    ['text', 'Text'],
                    ['file', 'File'],
                  ]}
                />
                <span className="text-xs text-muted-foreground">For: You</span>
              </div>

              {mode === 'text' ? (
                <textarea
                  aria-label="Secret text"
                  value={secret}
                  onChange={(e) => {
                    setSecret(e.target.value)
                    clearEncrypted()
                  }}
                  rows={4}
                  className="w-full resize-y rounded-lg border border-border bg-background px-3.5 py-3 font-mono text-[12.5px] leading-relaxed outline-none focus:border-ring focus:ring-2 focus:ring-ring/30"
                />
              ) : (
                <>
                  <input ref={fileInput} type="file" accept={FILE_ACCEPT} onChange={onPickFile} className="hidden" />
                  {file ? (
                    <div className="flex items-center gap-3 rounded-lg border border-border px-3.5 py-3">
                      <HugeiconsIcon icon={File02Icon} size={20} className="shrink-0 text-muted-foreground" />
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-medium">{file.name}</div>
                        <div className="text-xs text-muted-foreground">{formatSize(file.size)}</div>
                      </div>
                      <button type="button" onClick={() => fileInput.current?.click()} className="text-xs text-muted-foreground hover:text-foreground">
                        Change
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => fileInput.current?.click()}
                      className="flex w-full flex-col items-center justify-center rounded-lg border border-dashed border-border px-4 py-8 text-center transition-colors hover:bg-muted/40"
                    >
                      <HugeiconsIcon icon={Upload04Icon} size={22} className="text-muted-foreground" />
                      <span className="mt-2 text-sm font-medium">Choose a file</span>
                      <span className="mt-1 text-xs text-muted-foreground">.env, .txt, .json, .jks, .keystore · up to 5 MB</span>
                    </button>
                  )}
                </>
              )}

              {!envelope ? (
                <button
                  type="button"
                  className={btn}
                  onClick={onEncrypt}
                  disabled={busy || (mode === 'text' ? !secret.trim() : !file)}
                >
                  <HugeiconsIcon icon={LockKeyIcon} size={16} />
                  {busy ? 'Encrypting…' : 'Encrypt'}
                </button>
              ) : (
                <>
                  <div className="overflow-hidden rounded-lg border border-border">
                    <div className="flex items-center justify-between border-b border-border bg-muted/40 px-3.5 py-2">
                      <span className="font-mono text-[11px] text-muted-foreground">secret.encrypted.txt</span>
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                        <HugeiconsIcon icon={CheckmarkCircle02Icon} size={12} />
                        encrypted
                      </span>
                    </div>
                    <pre className="max-h-48 overflow-auto p-3.5 font-mono text-[11px] leading-relaxed text-muted-foreground">{envelope}</pre>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" className={btn} onClick={onSend}>
                      Send to receiver
                    </button>
                    <button type="button" className={btnGhost} onClick={onDownloadEncrypted}>
                      <HugeiconsIcon icon={Download04Icon} size={16} />
                      Download file
                    </button>
                  </div>
                  {done >= 2 && step === 2 && (
                    <p className="text-xs text-muted-foreground">
                      Downloaded.{' '}
                      <button type="button" className="font-medium text-foreground underline underline-offset-2" onClick={() => complete(2)}>
                        Go to Decrypt
                      </button>{' '}
                      and upload it there.
                    </p>
                  )}
                </>
              )}
            </>
          )}

          {/* Step 4: Decrypt */}
          {step === 3 && keys && (
            <>
              <input ref={receivedInput} type="file" accept=".txt,text/plain,application/json" onChange={onLoadReceived} className="hidden" />
              {received ? (
                <div className="flex items-center gap-3 rounded-lg border border-border px-3.5 py-3">
                  <HugeiconsIcon icon={File02Icon} size={20} className="shrink-0 text-muted-foreground" />
                  <div className="min-w-0 flex-1">
                    <div className={label}>Received file</div>
                    <div className="truncate font-mono text-[13px]">{received.name}</div>
                  </div>
                  <button type="button" onClick={() => receivedInput.current?.click()} className="text-xs text-muted-foreground hover:text-foreground">
                    Upload another
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => receivedInput.current?.click()}
                  className="flex w-full flex-col items-center justify-center rounded-lg border border-dashed border-border px-4 py-8 text-center transition-colors hover:bg-muted/40"
                >
                  <HugeiconsIcon icon={Upload04Icon} size={22} className="text-muted-foreground" />
                  <span className="mt-2 text-sm font-medium">Upload the received file</span>
                  <span className="mt-1 text-xs text-muted-foreground">Choose the secret.encrypted.txt you downloaded</span>
                </button>
              )}

              {receivedEnv && (
                <>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Field title="File is for" mono>
                      {short(receivedEnv.recipientFingerprint, 16, 8)}
                    </Field>
                    <Field title="Your key" mono>
                      {short(keys.fingerprint, 16, 8)}
                    </Field>
                  </div>
                  {fingerprintsMatch ? (
                    <Note>Fingerprints match. This file was encrypted for your key.</Note>
                  ) : (
                    <Note tone="error">
                      Fingerprints do not match. This file was encrypted for a different key, so it cannot be opened here.
                    </Note>
                  )}
                  <div>
                    <button type="button" className={btn} onClick={onDecrypt} disabled={busy || !fingerprintsMatch}>
                      <HugeiconsIcon icon={FileKeyIcon} size={16} />
                      {busy ? 'Decrypting…' : 'Decrypt with my key'}
                    </button>
                  </div>

                  {fingerprintsMatch && (
                    <div className="mt-2 rounded-lg border border-dashed border-border p-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <div className="text-sm font-medium">Optional test: what if the file is changed?</div>
                          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                            Edits a copy of the file, the way someone could on the way to you, and tries to open it. Your file is not
                            touched.
                          </p>
                        </div>
                        <button type="button" className={btnGhost} onClick={onTamper} disabled={busy}>
                          Run test
                        </button>
                      </div>
                      {tamperResult && (
                        <p className="mt-3 border-t border-border pt-3 text-sm">
                          <span className="font-medium">Result: the changed copy was rejected.</span>{' '}
                          <span className="text-muted-foreground">{tamperResult} Your original file can still be decrypted.</span>
                        </p>
                      )}
                    </div>
                  )}
                </>
              )}
            </>
          )}

          {/* Step 5: Open */}
          {step === 4 && result && (
            <>
              <Note>Decrypted and verified. The content and sender details have not been changed.</Note>
              {result.payload.type === 'file' ? (
                <div className="overflow-hidden rounded-lg border border-border">
                  <div className="flex items-center gap-3 px-3.5 py-3">
                    <HugeiconsIcon icon={File02Icon} size={20} className="shrink-0 text-muted-foreground" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium">{result.payload.filename}</div>
                      <div className="text-xs text-muted-foreground">
                        {formatSize(result.data.length)} · {result.payload.mime}
                      </div>
                    </div>
                    <button
                      type="button"
                      className={btn}
                      onClick={() => download(result.payload.filename || 'decrypted.bin', result.data, result.payload.mime || 'application/octet-stream')}
                    >
                      <HugeiconsIcon icon={Download04Icon} size={16} />
                      Download
                    </button>
                  </div>
                  {looksTextual(result.payload) && (
                    <pre className="max-h-40 overflow-auto whitespace-pre-wrap break-all border-t border-border p-3.5 font-mono text-[12.5px] leading-relaxed">
                      {decodeText(result.data.slice(0, 20000))}
                    </pre>
                  )}
                </div>
              ) : (
                <div className="overflow-hidden rounded-lg border border-border">
                  <div className="flex items-center justify-between border-b border-border bg-muted/40 px-3.5 py-2">
                    <span className="font-mono text-[11px] text-muted-foreground">secret.env</span>
                    <button
                      type="button"
                      onClick={() => download('secret.env', result.data)}
                      className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground hover:text-foreground"
                    >
                      <HugeiconsIcon icon={Download04Icon} size={12} />
                      Download
                    </button>
                  </div>
                  <pre className="max-h-40 overflow-auto whitespace-pre-wrap break-all p-3.5 font-mono text-[12.5px] leading-relaxed">
                    {decodeText(result.data)}
                  </pre>
                </div>
              )}
              <div className="grid gap-3 sm:grid-cols-3">
                <Field title="Encrypted at">{new Date(result.metadata.encryptedAt).toLocaleString()}</Field>
                <Field title="Sender OS">{result.metadata.os}</Field>
                <Field title="Browser">{result.metadata.browser}</Field>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
