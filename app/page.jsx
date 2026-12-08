import { HugeiconsIcon } from '@hugeicons/react'
import { FileKeyIcon, LockKeyIcon, Settings01Icon, UserGroupIcon } from '@hugeicons/core-free-icons'
import { ThemeToggle } from './ThemeToggle'
import { MobileMenu } from './MobileMenu'
import { Demo } from './Demo'
import { toolUrl } from './site'

/* ---------- content ---------- */

const NAV = [
  { href: '#overview', label: 'Overview' },
  { href: '#how', label: 'How it works' },
  { href: '#demo', label: 'Demo' },
  { href: '#security', label: 'Security' },
  { href: '#audience', label: 'Who it’s for' },
]

const PROBLEMS = [
  {
    title: 'Secrets end up in chat and email.',
    body: 'API keys, .env files and keystores get pasted into Slack threads and inboxes, and stay there in plain text.',
  },
  {
    title: 'Most sharing tools need a server.',
    body: 'Even “secure share” services route your data through someone else’s infrastructure. Krypt does not send it anywhere.',
  },
  {
    title: 'Your team already has keys.',
    body: 'Many engineers already have an ssh-rsa key pair. Krypt can use those keys, or create a new pair in the browser in a few seconds.',
  },
]

// Icons and colours match the tabs in the Krypt app itself.
const STEPS = [
  {
    icon: Settings01Icon,
    tone: 'text-emerald-500',
    tab: 'Configs',
    title: 'Create your key',
    body: 'Generate an RSA key pair in the browser. Set a vault password of at least 10 characters, which encrypts the private key, and approve with a passkey such as Windows Hello or Touch ID.',
  },
  {
    icon: UserGroupIcon,
    tone: 'text-amber-500',
    tab: 'Team Keys',
    title: 'Share and add keys',
    body: 'Copy or share your public key from Configs. Add teammates’ ssh-rsa keys in Team Keys, where each is saved with its fingerprint. Only public keys are stored.',
  },
  {
    icon: LockKeyIcon,
    tone: 'text-violet-500',
    tab: 'Encrypt',
    title: 'Encrypt and send',
    body: 'Pick a teammate, paste text or choose a file (.env, .txt, .json, .jks, .keystore), then copy the result or download it as secret.encrypted.txt and send it over any channel.',
  },
  {
    icon: FileKeyIcon,
    tone: 'text-teal-500',
    tab: 'Decrypt',
    title: 'Decrypt and open',
    body: 'The receiver uploads or pastes the file and decrypts it with their vault key, or with a pasted OpenSSH or PKCS#8 private key. The fingerprint and integrity are checked first.',
  },
]

// Other features of the Krypt app, taken from its Configs and Team Keys tabs.
const EXTRAS = [
  ['Backup and restore', 'Download your key pair as a ZIP after passkey approval, and import it again on another browser with a new vault password.'],
  ['Team key import and export', 'Move your saved team keys between browsers as a JSON file.'],
  ['Existing SSH keys', 'A built-in guide shows how to find or create an ssh-rsa key on macOS, Linux and Windows.'],
  ['Lock and delete', 'Lock the vault to clear the key from memory, or delete the key pair from this browser.'],
]

const GUARANTEES = [
  ['No backend', 'Encryption and decryption run in the browser with the native Web Crypto API. Nothing is uploaded, logged or proxied.'],
  ['Hybrid encryption', 'A one-time AES-256-GCM key encrypts the content. That key is then encrypted with the receiver’s RSA-OAEP (SHA-256) public key.'],
  ['Tamper detection', 'Sender details are bound to the content as AES-GCM additional data. If anything in the file changes, decryption fails.'],
  ['Fingerprint check', 'Each file records the receiver’s key fingerprint, which is checked against the private key before decrypting.'],
  ['Password-protected vault', 'The private key is stored encrypted with AES-256-GCM, using a key derived from your password with PBKDF2-SHA-256 at 600,000 iterations.'],
  ['Keys stay in memory', 'An unlocked key exists only in memory and is cleared on Lock or refresh. The private key is never displayed. Copying it needs passkey approval, and the clipboard is cleared after 60 seconds.'],
]

const SPECS = [
  ['Content encryption', 'AES-256-GCM, new random key per file'],
  ['Key wrapping', 'RSA-OAEP with SHA-256'],
  ['Vault key pair', 'RSA 2048-bit, generated in the browser'],
  ['Vault key derivation', 'PBKDF2-SHA-256, 600,000 iterations'],
  ['Authenticated data', 'Sender time, OS, browser, timezone, screen, language'],
  ['Public key format', 'OpenSSH ssh-rsa'],
  ['Private key formats', 'Unencrypted OpenSSH or PKCS#8, or the local vault'],
  ['Vault password', 'At least 10 characters'],
  ['Approval', 'WebAuthn platform passkey (local); password-only fallback'],
  ['Network calls', 'None'],
]

const AUDIENCE = [
  ['Engineering teams', 'Hand over .env files, API tokens and signing keystores without leaving plain text behind.'],
  ['DevOps and SRE', 'Rotate and distribute infrastructure credentials during on-call and incidents.'],
  ['Security and compliance', 'A documented model with no third-party processor to review.'],
  ['Agencies and enterprises', 'Deliver credentials to clients and vendors over any channel. Only the intended key can open them.'],
]

const LIMITS = [
  'A fingerprint shows a file was encrypted for your key. It does not prove who sent it, so confirm fingerprints with the sender directly.',
  'File name and type are not authenticated. Content and sender details are.',
  'A backup ZIP holds the private key in plain text. Keep it somewhere safe.',
  'The passkey is a local approval step tied to the site address. The vault password is what encrypts the key.',
]

/* ---------- building blocks ---------- */

function SectionHead({ title, body }) {
  return (
    <div className="max-w-2xl">
      <h2 className="text-3xl font-semibold tracking-tight text-balance">{title}</h2>
      {body && <p className="mt-3 text-base leading-relaxed text-muted-foreground text-pretty">{body}</p>}
    </div>
  )
}

const primaryBtn =
  'inline-flex h-11 items-center rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90'
const secondaryBtn =
  'inline-flex h-11 items-center rounded-md border border-border px-5 text-sm font-medium transition-colors hover:bg-accent'

/* ---------- page ---------- */

export default function Home() {
  const appLink = toolUrl ? { href: toolUrl, target: '_blank', rel: 'noopener noreferrer' } : null

  return (
    <div className="relative overflow-x-clip">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5">
          <a href="#top" className="flex items-center gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/favicon.svg" alt="" className="size-6" />
            <span className="text-[15px] font-semibold tracking-tight">Krypt</span>
            <span className="hidden text-sm text-muted-foreground sm:inline">by Dotix</span>
          </a>
          <nav className="hidden items-center gap-6 lg:flex">
            {NAV.map((n) => (
              <a key={n.href} href={n.href} className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                {n.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle />
            <MobileMenu items={NAV} cta={appLink ? { ...appLink, label: 'Open the app' } : { href: '#demo', label: 'Try the demo' }} />
            <a
              {...(appLink || { href: '#demo' })}
              className="hidden h-9 items-center rounded-md bg-primary px-3.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 sm:inline-flex"
            >
              {appLink ? 'Open the app' : 'Try the demo'}
            </a>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section id="top" className="relative">
        <div className="hero-glow pointer-events-none absolute inset-0" />
        <div className="hero-grid pointer-events-none absolute inset-0" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-5 pt-16 pb-20 lg:grid-cols-[1.1fr_0.9fr] lg:pt-28 lg:pb-24">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-background/60 px-3 py-1 text-xs text-muted-foreground backdrop-blur">
              <span className="size-1.5 rounded-full bg-emerald-500" />
              Browser-only · No backend · No uploads
            </span>
            <h1 className="mt-6 text-4xl font-semibold tracking-tight text-balance sm:text-5xl lg:text-[3.5rem] lg:leading-[1.05]">
              Share secrets with your team.{' '}
              <span className="bg-gradient-to-r from-violet-500 via-fuchsia-500 to-sky-500 bg-clip-text text-transparent">
                Trust no server.
              </span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground text-pretty">
              Krypt encrypts text and files for one person using their existing{' '}
              <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.85em] text-foreground">ssh-rsa</code> public key,
              entirely inside the browser. What leaves your machine is a sealed file only the intended key can open.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <a href="#demo" className={primaryBtn}>
                Try the demo
              </a>
              {appLink ? (
                <a {...appLink} className={`${secondaryBtn} bg-background/60 backdrop-blur`}>
                  Open the app
                </a>
              ) : (
                <a href="#security" className={`${secondaryBtn} bg-background/60 backdrop-blur`}>
                  How it secures data
                </a>
              )}
            </div>
          </div>

          {/* Sample of the real file format */}
          <figure className="relative">
            <figcaption className="relative mb-3 text-sm text-muted-foreground">
              <span className="font-medium text-foreground">This is what gets sent.</span> Only the receiver’s key can open it.
            </figcaption>
            <div className="absolute -inset-6 rounded-3xl bg-gradient-to-br from-violet-500/20 via-transparent to-teal-500/20 blur-2xl" />
            <div className="relative overflow-hidden rounded-xl border border-border bg-card shadow-2xl shadow-black/10">
              <div className="flex items-center justify-between border-b border-border px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="size-2.5 rounded-full bg-zinc-300 dark:bg-zinc-700" />
                  <span className="size-2.5 rounded-full bg-zinc-300 dark:bg-zinc-700" />
                  <span className="size-2.5 rounded-full bg-zinc-300 dark:bg-zinc-700" />
                </div>
                <span className="font-mono text-[11px] text-muted-foreground">secret.encrypted.txt</span>
                <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-600 dark:text-emerald-400">
                  sealed
                </span>
              </div>
              <pre className="overflow-x-auto p-5 font-mono text-[12px] leading-relaxed">
                <code>
                  <span className="text-muted-foreground">{'{'}</span>
                  {'\n  '}<span className="text-violet-500">&quot;version&quot;</span>: <span className="text-teal-600 dark:text-teal-400">&quot;1.0&quot;</span>,
                  {'\n  '}<span className="text-violet-500">&quot;algorithm&quot;</span>: <span className="text-teal-600 dark:text-teal-400">&quot;AES-256-GCM+RSA-OAEP-256&quot;</span>,
                  {'\n  '}<span className="text-violet-500">&quot;recipientFingerprint&quot;</span>: <span className="text-teal-600 dark:text-teal-400">&quot;SHA256:9f2c…a71e&quot;</span>,
                  {'\n  '}<span className="text-violet-500">&quot;encryptedKey&quot;</span>: <span className="text-teal-600 dark:text-teal-400">&quot;kQ3m8Zr…&quot;</span>,
                  {'\n  '}<span className="text-violet-500">&quot;iv&quot;</span>: <span className="text-teal-600 dark:text-teal-400">&quot;Hc1vP0…&quot;</span>,
                  {'\n  '}<span className="text-violet-500">&quot;ciphertext&quot;</span>: <span className="text-teal-600 dark:text-teal-400">&quot;Q29uZmlk…&quot;</span>,
                  {'\n  '}<span className="text-violet-500">&quot;senderMetadataRaw&quot;</span>: <span className="text-muted-foreground">&quot;{'{'}time, os, browser…{'}'}&quot;</span>
                  {'\n'}<span className="text-muted-foreground">{'}'}</span>
                </code>
              </pre>
              <div className="grid grid-cols-3 border-t border-border text-center text-[11px]">
                {[
                  ['Encrypted', 'in browser'],
                  ['Verified', 'fingerprint'],
                  ['Authenticated', 'metadata'],
                ].map(([a, b]) => (
                  <div key={a} className="border-r border-border px-2 py-3 last:border-r-0">
                    <div className="font-medium">{a}</div>
                    <div className="text-muted-foreground">{b}</div>
                  </div>
                ))}
              </div>
            </div>
          </figure>
        </div>

        {/* Stats strip */}
        <div className="relative border-y border-border bg-muted/30">
          <div className="mx-auto grid max-w-6xl grid-cols-2 px-5 md:grid-cols-4">
            {[
              ['0', 'servers, uploads or API calls'],
              ['AES-256', 'GCM authenticated encryption'],
              ['RSA-OAEP', 'SHA-256 key wrapping'],
              ['600k', 'PBKDF2 iterations on the vault'],
            ].map(([k, v], i) => (
              <div
                key={k}
                className={`border-border py-7 ${i % 2 === 1 ? 'border-l pl-6' : ''} ${i > 1 ? 'border-t md:border-t-0' : ''} ${i === 2 ? 'md:border-l md:pl-8' : ''} ${i % 2 === 1 ? 'md:pl-8' : ''}`}
              >
                <div className="font-mono text-2xl font-semibold tracking-tight">{k}</div>
                <div className="mt-1 text-xs text-muted-foreground">{v}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Overview */}
      <section id="overview" className="mx-auto max-w-6xl px-5 py-20">
        <SectionHead
          title="Why Krypt"
          body="Krypt is a secret sharing tool for teams that runs entirely in the browser. It uses the public keys your engineers already have to deliver passwords, tokens, environment files and keystores, encrypted from end to end."
        />
        <div className="mt-10 grid gap-x-10 gap-y-8 border-t border-border pt-10 md:grid-cols-3">
          {PROBLEMS.map((p) => (
            <div key={p.title}>
              <h3 className="text-base font-semibold">{p.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{p.body}</p>
            </div>
          ))}
        </div>
        <p className="mt-10 max-w-3xl rounded-lg bg-muted/50 px-5 py-4 text-sm leading-relaxed text-muted-foreground">
          <span className="font-medium text-foreground">How keys work:</span> a public key is like an open padlock. Anyone can use it
          to lock something for you. Only your private key opens it. Share your public key freely and keep the private key to yourself.
        </p>
      </section>

      {/* How it works */}
      <section id="how" className="border-y border-border bg-muted/20">
        <div className="mx-auto max-w-6xl px-5 py-20">
          <SectionHead
            title="How it works"
            body="Key, share, encrypt, decrypt. Each step maps to a tab in the app. No accounts and no sign-up."
          />
          <ol className="mt-10 grid gap-px overflow-hidden rounded-xl border border-border bg-border md:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <li key={s.title} className="bg-card p-6">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span className="font-medium text-foreground">Step {i + 1}</span>
                  <span>·</span>
                  <HugeiconsIcon icon={s.icon} size={14} className={s.tone} />
                  <span>{s.tab}</span>
                </div>
                <h3 className="mt-3 text-base font-semibold">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.body}</p>
              </li>
            ))}
          </ol>

          <div className="mt-8 rounded-xl border border-border bg-card p-6">
            <h3 className="text-sm font-semibold">Also in the app</h3>
            <ul className="mt-4 grid gap-x-10 gap-y-3 text-sm leading-relaxed text-muted-foreground sm:grid-cols-2">
              {EXTRAS.map(([t, b]) => (
                <li key={t}>
                  <span className="font-medium text-foreground">{t}.</span> {b}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Demo */}
      <section id="demo" className="mx-auto max-w-6xl px-5 py-20">
        <SectionHead
          title="Try it here"
          body="This demo uses the same encryption and file format as the app. A temporary key pair is created in this tab and discarded when you leave. Nothing is sent anywhere."
        />
        <div className="mt-10">
          <Demo toolUrl={toolUrl} />
        </div>
      </section>

      {/* Security */}
      <section id="security" className="border-t border-border bg-muted/20">
        <div className="mx-auto max-w-6xl px-5 py-20">
          <SectionHead
            title="How Krypt secures your data"
            body="Krypt uses hybrid encryption built on the browser’s own Web Crypto API. No third-party cryptography libraries are used. A small ZIP library is used only to create and read local backups."
          />

          <ol className="mt-10 grid overflow-hidden rounded-xl border border-border bg-card md:grid-cols-4">
            {[
              ['Plain text', 'Text or file, held only in the tab’s memory.'],
              ['AES-256-GCM', 'A one-time random key encrypts the content and binds the sender details.'],
              ['RSA-OAEP', 'The one-time key is encrypted with the receiver’s public key.'],
              ['.encrypted.txt', 'One file, safe to send over any channel.'],
            ].map(([n, d], i) => (
              <li key={n} className="border-b border-border p-6 last:border-b-0 md:border-r md:border-b-0 md:last:border-r-0">
                <span className="text-xs text-muted-foreground">{i + 1}</span>
                <div className="mt-1 font-mono text-base font-semibold">{n}</div>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{d}</p>
              </li>
            ))}
          </ol>

          <dl className="mt-10 grid gap-x-10 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
            {GUARANTEES.map(([t, b]) => (
              <div key={t} className="border-l-2 border-brand/40 pl-4">
                <dt className="text-sm font-semibold">{t}</dt>
                <dd className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{b}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-12 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="overflow-hidden rounded-xl border border-border bg-card">
              <h3 className="border-b border-border px-5 py-3 text-sm font-semibold">Technical details</h3>
              <dl className="divide-y divide-border">
                {SPECS.map(([k, v]) => (
                  <div key={k} className="grid gap-1 px-5 py-3 sm:grid-cols-[190px_1fr] sm:gap-4">
                    <dt className="text-sm text-muted-foreground">{k}</dt>
                    <dd className="font-mono text-[13px]">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="rounded-xl border border-border bg-card p-6">
              <h3 className="text-sm font-semibold">Limitations</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">What Krypt does not protect against, stated plainly.</p>
              <ul className="mt-5 list-disc space-y-3 pl-4 text-sm leading-relaxed text-muted-foreground marker:text-amber-500">
                {LIMITS.map((l) => (
                  <li key={l}>{l}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Audience */}
      <section id="audience" className="border-t border-border">
        <div className="mx-auto max-w-6xl px-5 py-20">
          <SectionHead
            title="Who it’s for"
            body="Anyone with a modern browser and an RSA key pair can use Krypt. It suits organisations that need to hand over credentials safely without adding another hosted service."
          />
          <div className="mt-10 grid gap-x-10 gap-y-8 border-t border-border pt-10 sm:grid-cols-2 lg:grid-cols-4">
            {AUDIENCE.map(([t, b]) => (
              <div key={t}>
                <h3 className="text-base font-semibold">{t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{b}</p>
              </div>
            ))}
          </div>
          <p className="mt-12 text-sm text-muted-foreground">
            <span className="font-medium text-foreground">You will need:</span> a browser with Web Crypto support, OpenSSH{' '}
            <code className="font-mono text-[0.9em]">ssh-rsa</code> public keys, and HTTPS or localhost for passkeys. Windows Hello or
            Touch ID is optional.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-10 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/favicon.svg" alt="" className="size-5" />
            <span className="font-semibold">Krypt</span>
          </div>
          <nav className="flex flex-wrap gap-6 text-sm text-muted-foreground">
            {NAV.map((n) => (
              <a key={n.href} href={n.href} className="hover:text-foreground">
                {n.label}
              </a>
            ))}
          </nav>
        </div>
        <div className="border-t border-border">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-5 py-6 text-xs text-muted-foreground sm:flex-row">
            <span>© {new Date().getFullYear()} Dotix. All rights reserved.</span>
            <span className="text-sm">
              A product by <span className="font-semibold text-foreground">Dotix</span>
            </span>
          </div>
        </div>
      </footer>
    </div>
  )
}
