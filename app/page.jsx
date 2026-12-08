import { HugeiconsIcon } from '@hugeicons/react'
import {
  Alert02Icon,
  ArrowDown01Icon,
  BookOpen01Icon,
  Building03Icon,
  Chatting01Icon,
  CodeIcon,
  ComputerTerminal01Icon,
  CpuIcon,
  Exchange01Icon,
  FileKeyIcon,
  FileZipIcon,
  FingerPrintIcon,
  Key01Icon,
  LockedIcon,
  LockKeyIcon,
  PasswordValidationIcon,
  SecurityCheckIcon,
  ServerStack01Icon,
  Settings01Icon,
  Shield01Icon,
  ShieldKeyIcon,
  SquareUnlock01Icon,
  UserGroupIcon,
  UserShield01Icon,
  WifiOff01Icon,
} from '@hugeicons/core-free-icons'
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
    icon: Chatting01Icon,
    title: 'Secrets leak into chat',
    body: 'API keys and .env files get pasted into Slack and email, and stay there in plain text.',
  },
  {
    icon: ServerStack01Icon,
    title: 'Share tools need a server',
    body: 'Most “secure share” services route your data through their servers. Krypt sends nothing anywhere.',
  },
  {
    icon: Key01Icon,
    title: 'Your team already has keys',
    body: 'Use the ssh-rsa keys engineers already have, or create a new pair in the browser in seconds.',
  },
]

// Icons and colours match the tabs in the Krypt app itself.
const STEPS = [
  {
    icon: Settings01Icon,
    tone: 'text-emerald-500 bg-emerald-500/10',
    tab: 'Configs',
    title: 'Create your key',
    body: 'Generate an RSA key pair in the browser, encrypted with your vault password.',
    chips: ['RSA 2048', 'Password 10+ chars', 'Passkey approval'],
  },
  {
    icon: UserGroupIcon,
    tone: 'text-amber-500 bg-amber-500/10',
    tab: 'Team Keys',
    title: 'Share and add keys',
    body: 'Share your public key from Configs. Add teammates’ ssh-rsa keys in Team Keys.',
    chips: ['Public keys only', 'Saved with fingerprint'],
  },
  {
    icon: LockKeyIcon,
    tone: 'text-violet-500 bg-violet-500/10',
    tab: 'Encrypt',
    title: 'Encrypt and send',
    body: 'Pick a teammate, paste text or choose a file, then copy or download the result.',
    chips: ['.env .txt .json .jks .keystore', 'secret.encrypted.txt'],
  },
  {
    icon: FileKeyIcon,
    tone: 'text-teal-500 bg-teal-500/10',
    tab: 'Decrypt',
    title: 'Decrypt and open',
    body: 'Upload or paste the file and decrypt with your vault key or a pasted private key.',
    chips: ['Fingerprint check', 'Integrity check', 'OpenSSH / PKCS#8'],
  },
]

// Other features of the Krypt app, taken from its Configs and Team Keys tabs.
const EXTRAS = [
  [FileZipIcon, 'Backup and restore', 'ZIP backup after passkey approval. Restore it on another browser.'],
  [Exchange01Icon, 'Import and export', 'Move saved team keys between browsers as a JSON file.'],
  [BookOpen01Icon, 'Existing SSH keys', 'Built-in guide for macOS, Linux and Windows.'],
  [LockedIcon, 'Lock and delete', 'Clear the key from memory, or remove it from this browser.'],
]

const FLOW = [
  ['Plain text', 'Text or file, held only in the tab’s memory.'],
  ['AES-256-GCM', 'A one-time key encrypts the content and binds the sender details.'],
  ['RSA-OAEP', 'The one-time key is encrypted with the receiver’s public key.'],
  ['.encrypted.txt', 'One file, safe to send over any channel.'],
]

const GUARANTEES = [
  [WifiOff01Icon, 'No backend', 'Runs in the browser with the Web Crypto API. Nothing is uploaded, logged or proxied.'],
  [ShieldKeyIcon, 'Hybrid encryption', 'A one-time AES-256-GCM key, wrapped with the receiver’s RSA-OAEP (SHA-256) public key.'],
  [SecurityCheckIcon, 'Tamper detection', 'Sender details are bound as AES-GCM additional data. Any change makes decryption fail.'],
  [FingerPrintIcon, 'Fingerprint check', 'The receiver’s key fingerprint is checked against the private key before decrypting.'],
  [PasswordValidationIcon, 'Password-protected vault', 'Private key stored with AES-256-GCM, using PBKDF2-SHA-256 at 600,000 iterations.'],
  [CpuIcon, 'Keys stay in memory', 'Cleared on Lock or refresh, never displayed. Copying needs a passkey; the clipboard clears after 60s.'],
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
  [CodeIcon, 'Engineering teams', 'Hand over .env files, API tokens and signing keystores without leaving plain text behind.'],
  [ComputerTerminal01Icon, 'DevOps and SRE', 'Distribute infrastructure credentials during on-call and incidents.'],
  [UserShield01Icon, 'Security and compliance', 'A documented model with no third-party processor to review.'],
  [Building03Icon, 'Agencies and enterprises', 'Deliver credentials to clients over any channel. Only the intended key opens them.'],
]

const NEEDS = ['Browser with Web Crypto', 'OpenSSH ssh-rsa public keys', 'HTTPS or localhost for passkeys', 'Windows Hello / Touch ID (optional)']

const LIMITS = [
  'A fingerprint shows a file was made for your key, not who sent it. Confirm fingerprints with the sender.',
  'File name and type are not authenticated. Content and sender details are.',
  'A backup ZIP holds the private key in plain text. Keep it somewhere safe.',
  'The passkey is a local approval step. The vault password is what encrypts the key.',
]

/* ---------- building blocks ---------- */

// Content width grows with the screen so large monitors don't show wide empty sides.
const wrap = 'mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 xl:max-w-7xl 2xl:max-w-[1440px] 3xl:max-w-[1600px]'

function SectionHead({ title, body }) {
  return (
    <div className="max-w-2xl">
      <h2 className="text-3xl font-semibold tracking-tight text-balance">{title}</h2>
      {body && <p className="mt-3 text-base leading-relaxed text-muted-foreground text-pretty">{body}</p>}
    </div>
  )
}

// Same mark as the Krypt app header: a shield in a solid square.
function Logo({ size }) {
  const sm = size === 'sm'
  return (
    <span className={`flex items-center justify-center rounded-[5px] bg-primary text-primary-foreground ${sm ? 'size-6' : 'size-8'}`}>
      <HugeiconsIcon icon={Shield01Icon} size={sm ? 15 : 19} strokeWidth={1.8} />
    </span>
  )
}

function IconBadge({ icon, tone = 'text-brand bg-brand/10' }) {
  return (
    <span className={`inline-flex size-10 shrink-0 items-center justify-center rounded-lg ${tone}`}>
      <HugeiconsIcon icon={icon} size={20} />
    </span>
  )
}

function Card({ icon, title, body, tone }) {
  return (
    <div className="rounded-xl border border-border bg-card p-6 transition-colors hover:border-foreground/20">
      <IconBadge icon={icon} tone={tone} />
      <h3 className="mt-4 text-base font-semibold">{title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{body}</p>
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
        <div className={`${wrap} flex h-16 items-center justify-between gap-4`}>
          <a href="#top" className="flex items-center gap-2.5">
            <Logo />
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
        <div className={`${wrap} relative grid items-center gap-14 pt-16 pb-20 lg:grid-cols-[1.1fr_0.9fr] lg:pt-28 lg:pb-24`}>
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
          <div className={`${wrap} grid grid-cols-2 md:grid-cols-4`}>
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
      <section id="overview" className={`${wrap} py-20`}>
        <SectionHead
          title="Why Krypt"
          body="A secret sharing tool for teams that runs entirely in the browser, using the public keys your engineers already have."
        />
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {PROBLEMS.map((p) => (
            <Card key={p.title} {...p} />
          ))}
        </div>

        {/* Keys explained */}
        <div className="mt-4 grid gap-4 rounded-xl border border-border bg-muted/40 p-4 sm:grid-cols-[auto_1fr_1fr] sm:items-center sm:p-5">
          <div className="text-sm font-semibold sm:pr-4">How keys work</div>
          <div className="flex items-start gap-3 rounded-lg bg-card p-4">
            <IconBadge icon={SquareUnlock01Icon} tone="text-emerald-500 bg-emerald-500/10" />
            <p className="text-sm leading-relaxed text-muted-foreground">
              <span className="font-medium text-foreground">Public key</span> is an open padlock. Share it freely, anyone can lock
              something for you.
            </p>
          </div>
          <div className="flex items-start gap-3 rounded-lg bg-card p-4">
            <IconBadge icon={Key01Icon} tone="text-violet-500 bg-violet-500/10" />
            <p className="text-sm leading-relaxed text-muted-foreground">
              <span className="font-medium text-foreground">Private key</span> is the only key that opens it. Keep it to yourself.
            </p>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="border-y border-border bg-muted/20">
        <div className={`${wrap} py-20`}>
          <SectionHead title="How it works" body="Key, share, encrypt, decrypt. Each step is a tab in the app. No accounts, no sign-up." />
          <ol className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <li key={s.title} className="relative flex flex-col rounded-xl border border-border bg-card p-6">
                <div className="flex items-center justify-between">
                  <IconBadge icon={s.icon} tone={s.tone} />
                  <span className="font-mono text-3xl font-semibold text-muted-foreground/30">0{i + 1}</span>
                </div>
                <div className="mt-4 text-xs text-muted-foreground">{s.tab} tab</div>
                <h3 className="mt-1 text-base font-semibold">{s.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{s.body}</p>
                <div className="mt-auto flex flex-wrap gap-1.5 pt-4">
                  {s.chips.map((c) => (
                    <span key={c} className="rounded-md border border-border bg-muted/50 px-2 py-0.5 font-mono text-[11px] text-muted-foreground">
                      {c}
                    </span>
                  ))}
                </div>
              </li>
            ))}
          </ol>

          <h3 className="mt-12 text-sm font-semibold">Also in the app</h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {EXTRAS.map(([icon, t, b]) => (
              <div key={t} className="flex items-start gap-3 rounded-xl border border-border bg-card p-4">
                <IconBadge icon={icon} />
                <div>
                  <div className="text-sm font-medium">{t}</div>
                  <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{b}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Demo */}
      <section id="demo" className={`${wrap} py-20`}>
        <SectionHead
          title="Try it here"
          body="Same encryption and file format as the app. A temporary key pair is created in this tab and discarded when you leave. Nothing is sent anywhere."
        />
        <div className="mt-10">
          <Demo toolUrl={toolUrl} />
        </div>
      </section>

      {/* Security */}
      <section id="security" className="border-t border-border bg-muted/20">
        <div className={`${wrap} py-20`}>
          <SectionHead
            title="How Krypt secures your data"
            body="Hybrid encryption on the browser’s own Web Crypto API. No third-party cryptography libraries. A small ZIP library is used only for local backups."
          />

          <ol className="mt-10 grid overflow-hidden rounded-xl border border-border bg-card md:grid-cols-4">
            {FLOW.map(([n, d], i) => (
              <li key={n} className="border-b border-border p-6 last:border-b-0 md:border-r md:border-b-0 md:last:border-r-0">
                <span className="text-xs text-muted-foreground">{i + 1}</span>
                <div className="mt-1 font-mono text-base font-semibold">{n}</div>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{d}</p>
              </li>
            ))}
          </ol>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {GUARANTEES.map(([icon, t, b]) => (
              <Card key={t} icon={icon} title={t} body={b} />
            ))}
          </div>

          <div className="mt-6 grid items-start gap-4 lg:grid-cols-[1.2fr_0.8fr]">
            <details className="group overflow-hidden rounded-xl border border-border bg-card">
              <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-4 text-sm font-semibold [&::-webkit-details-marker]:hidden">
                Technical details
                <HugeiconsIcon icon={ArrowDown01Icon} size={18} className="text-muted-foreground transition-transform group-open:rotate-180" />
              </summary>
              <dl className="divide-y divide-border border-t border-border">
                {SPECS.map(([k, v]) => (
                  <div key={k} className="grid gap-1 px-5 py-3 sm:grid-cols-[190px_1fr] sm:gap-4">
                    <dt className="text-sm text-muted-foreground">{k}</dt>
                    <dd className="font-mono text-[13px]">{v}</dd>
                  </div>
                ))}
              </dl>
            </details>

            <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-5">
              <h3 className="text-sm font-semibold">Limitations</h3>
              <ul className="mt-4 space-y-3">
                {LIMITS.map((l) => (
                  <li key={l} className="flex gap-2.5 text-sm leading-relaxed text-muted-foreground">
                    <HugeiconsIcon icon={Alert02Icon} size={16} className="mt-0.5 shrink-0 text-amber-500" />
                    <span>{l}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Audience */}
      <section id="audience" className="border-t border-border">
        <div className={`${wrap} py-20`}>
          <SectionHead
            title="Who it’s for"
            body="Anyone with a modern browser and an RSA key pair. Built for teams that hand over credentials without adding another hosted service."
          />
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {AUDIENCE.map(([icon, t, b]) => (
              <Card key={t} icon={icon} title={t} body={b} />
            ))}
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-2">
            <span className="mr-1 text-sm font-medium">You will need:</span>
            {NEEDS.map((n) => (
              <span key={n} className="rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground">
                {n}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border">
        <div className={`${wrap} flex flex-col gap-6 py-10 sm:flex-row sm:items-center sm:justify-between`}>
          <div className="flex items-center gap-2.5">
            <Logo size="sm" />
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
          <div className={`${wrap} flex flex-col items-center justify-between gap-2 py-6 text-xs text-muted-foreground sm:flex-row`}>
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
