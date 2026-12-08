import { HugeiconsIcon } from '@hugeicons/react'
import {
  ArrowRight01Icon,
  BulbIcon,
  Cancel01Icon,
  BookOpen01Icon,
  Building03Icon,
  CodeIcon,
  ComputerTerminal01Icon,
  CpuIcon,
  Exchange01Icon,
  FileKeyIcon,
  FileLockedIcon,
  FileZipIcon,
  FingerPrintIcon,
  Key01Icon,
  LockedIcon,
  LockKeyIcon,
  PasswordValidationIcon,
  SecurityCheckIcon,
  SourceCodeIcon,
  Settings01Icon,
  Shield01Icon,
  ShieldKeyIcon,
  SquareUnlock01Icon,
  Tick02Icon,
  UserGroupIcon,
  UserShield01Icon,
  WifiOff01Icon,
} from '@hugeicons/core-free-icons'
import { ThemeToggle } from './ThemeToggle'
import { MobileMenu } from './MobileMenu'
import { Demo } from './Demo'
import { toolUrl } from './site'

/* ---------- content ---------- */

// Colour sets used to give each card its own accent. Full class names so Tailwind keeps them.
const TONES = {
  violet: { badge: 'text-violet-600 dark:text-violet-400 bg-violet-500/10', wash: 'from-violet-500/[0.07]', bar: 'bg-violet-500' },
  sky: { badge: 'text-sky-600 dark:text-sky-400 bg-sky-500/10', wash: 'from-sky-500/[0.07]', bar: 'bg-sky-500' },
  emerald: { badge: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10', wash: 'from-emerald-500/[0.07]', bar: 'bg-emerald-500' },
  amber: { badge: 'text-amber-600 dark:text-amber-400 bg-amber-500/10', wash: 'from-amber-500/[0.07]', bar: 'bg-amber-500' },
  rose: { badge: 'text-rose-600 dark:text-rose-400 bg-rose-500/10', wash: 'from-rose-500/[0.07]', bar: 'bg-rose-500' },
  teal: { badge: 'text-teal-600 dark:text-teal-400 bg-teal-500/10', wash: 'from-teal-500/[0.07]', bar: 'bg-teal-500' },
}

const NAV = [
  { href: '#overview', label: 'Overview' },
  { href: '#how', label: 'Workflow' },
  { href: '#demo', label: 'Demo' },
  { href: '#security', label: 'Security' },
  { href: '#audience', label: 'Use cases' },
]

// Before and after, for the overview comparison.
const COMPARE = [
  ['Secrets get pasted into chat and email, and stay there in plain text.', 'Only a sealed file is sent. Only the intended key can open it.'],
  ['“Secure share” services route your data through their servers.', 'Everything runs in the browser. Nothing is uploaded.'],
  ['Another account, another tool, another vendor to review.', 'Uses the ssh-rsa keys your team already has. No accounts.'],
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
  [FileZipIcon, 'Backup and restore', 'ZIP backup after passkey approval. Restore it on another browser.', 'sky'],
  [Exchange01Icon, 'Import and export', 'Move saved team keys between browsers as a JSON file.', 'violet'],
  [BookOpen01Icon, 'Existing SSH keys', 'Built-in guide for macOS, Linux and Windows.', 'teal'],
  [LockedIcon, 'Lock and delete', 'Clear the key from memory, or remove it from this browser.', 'rose'],
]

const FLOW = [
  ['Plain text', 'Text or file, held only in the tab’s memory.', 'amber'],
  ['AES-256-GCM', 'A one-time key encrypts the content and binds the sender details.', 'violet'],
  ['RSA-OAEP', 'The one-time key is encrypted with the receiver’s public key.', 'sky'],
  ['.encrypted.txt', 'One file, safe to send over any channel.', 'emerald'],
]

const GUARANTEES = [
  [WifiOff01Icon, 'No backend', 'Runs in the browser with the Web Crypto API. Nothing is uploaded, logged or proxied.', 'emerald'],
  [ShieldKeyIcon, 'Hybrid encryption', 'A one-time AES-256-GCM key, wrapped with the receiver’s RSA-OAEP (SHA-256) public key.', 'violet'],
  [SecurityCheckIcon, 'Tamper detection', 'Sender details are bound as AES-GCM additional data. Any change makes decryption fail.', 'rose'],
  [FingerPrintIcon, 'Fingerprint check', 'The receiver’s key fingerprint is checked against the private key before decrypting.', 'sky'],
  [PasswordValidationIcon, 'Password-protected vault', 'Private key stored with AES-256-GCM, using PBKDF2-SHA-256 at 600,000 iterations.', 'amber'],
  [CpuIcon, 'Keys stay in memory', 'Cleared on Lock or refresh, never displayed. Copying needs a passkey; the clipboard clears after 60s.', 'teal'],
]

const SPECS = [
  ['Content encryption', 'AES-256-GCM', 'New random key per file'],
  ['Key wrapping', 'RSA-OAEP', 'With SHA-256'],
  ['Vault key pair', 'RSA 2048-bit', 'Generated in the browser'],
  ['Key derivation', 'PBKDF2-SHA-256', '600,000 iterations'],
  ['Vault password', '10+ characters', 'Encrypts the private key'],
  ['Public key format', 'OpenSSH ssh-rsa', 'Saved with SHA-256 fingerprint'],
  ['Private key formats', 'OpenSSH / PKCS#8', 'Unencrypted, or the local vault'],
  ['Approval', 'WebAuthn passkey', 'Local; password-only fallback'],
  ['Authenticated data', 'Sender metadata', 'Time, OS, browser, timezone, screen, language'],
  ['Network calls', 'None', 'Nothing leaves the browser'],
]

const AUDIENCE = [
  [CodeIcon, 'Engineering teams', 'Hand over .env files, API tokens and signing keystores without leaving plain text behind.', 'violet'],
  [ComputerTerminal01Icon, 'DevOps and SRE', 'Distribute infrastructure credentials during on-call and incidents.', 'sky'],
  [UserShield01Icon, 'Security and compliance', 'A documented model with no third-party processor to review.', 'emerald'],
  [Building03Icon, 'Agencies and enterprises', 'Deliver credentials to clients over any channel. Only the intended key opens them.', 'amber'],
]

const NEEDS = ['Browser with Web Crypto', 'OpenSSH ssh-rsa public keys', 'HTTPS or localhost for passkeys', 'Windows Hello / Touch ID (optional)']

// What the app does not cover, written as practical advice.
const PRACTICES = [
  ['Confirm fingerprints', 'A fingerprint shows a file was made for your key, not who sent it. Check it with the sender.'],
  ['Check file names', 'Content and sender details are authenticated. File name and type are not.'],
  ['Store backups safely', 'A backup ZIP holds the private key in plain text.'],
  ['Pick a strong vault password', 'It is what encrypts your key. The passkey is a local approval step.'],
]

/* ---------- building blocks ---------- */

// Content width grows with the screen so large monitors don't show wide empty sides.
const wrap = 'mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 xl:max-w-7xl 2xl:max-w-[1440px] 3xl:max-w-[1600px]'

// Two-tone heading: a short label in full colour, then the point in muted text.
function SectionHead({ title, lead, body }) {
  return (
    <div className="max-w-3xl">
      <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl sm:leading-[1.15]">
        {title}. <span className="text-muted-foreground">{lead}</span>
      </h2>
      {body && <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground text-pretty">{body}</p>}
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

function IconBadge({ icon, tone = TONES.violet.badge }) {
  return (
    <span className={`inline-flex size-10 shrink-0 items-center justify-center rounded-lg ${tone}`}>
      <HugeiconsIcon icon={icon} size={20} />
    </span>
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
            <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl lg:text-[3.25rem] lg:leading-[1.08]">
              Share credentials with your team.{' '}
              <span className="bg-gradient-to-r from-violet-500 via-fuchsia-500 to-sky-500 bg-clip-text text-transparent">
                Encrypted before they leave the browser.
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
          title="Overview"
          lead="Credentials deserve better than a chat thread."
          body="A secret sharing tool for teams that runs entirely in the browser, using the public keys your engineers already have."
        />

        {/* Before and after */}
        <div className="mt-12 grid md:grid-cols-2">
          <div className="md:pr-10">
            <div className="text-xs font-semibold tracking-[0.14em] text-rose-500 uppercase">The usual way</div>
            <ul className="mt-5 space-y-5">
              {COMPARE.map(([bad]) => (
                <li key={bad} className="flex gap-3 text-[15px] leading-relaxed text-muted-foreground">
                  <span className="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-rose-500/10 text-rose-500">
                    <HugeiconsIcon icon={Cancel01Icon} size={14} />
                  </span>
                  {bad}
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-10 border-t border-border pt-10 md:mt-0 md:border-t-0 md:border-l md:pt-0 md:pl-10">
            <div className="text-xs font-semibold tracking-[0.14em] text-emerald-500 uppercase">With Krypt</div>
            <ul className="mt-5 space-y-5">
              {COMPARE.map(([, good]) => (
                <li key={good} className="flex gap-3 text-[15px] leading-relaxed">
                  <span className="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-500">
                    <HugeiconsIcon icon={Tick02Icon} size={14} />
                  </span>
                  {good}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Keys explained as a small diagram */}
        <div className="mt-16 rounded-2xl bg-gradient-to-r from-emerald-500/[0.07] via-transparent to-violet-500/[0.07] px-6 py-8 sm:px-10">
          <div className="text-sm font-semibold">How keys work</div>
          <div className="mt-6 flex flex-col items-start gap-6 md:flex-row md:items-center md:gap-4">
            <div className="flex items-center gap-3 md:flex-1">
              <IconBadge icon={SquareUnlock01Icon} tone={TONES.emerald.badge} />
              <div>
                <div className="text-sm font-semibold">Public key</div>
                <div className="text-sm text-muted-foreground">An open padlock. Share it freely.</div>
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground md:flex-col md:gap-1">
              <span>locks</span>
              <HugeiconsIcon icon={ArrowRight01Icon} size={16} className="rotate-90 md:rotate-0" />
            </div>
            <div className="flex items-center gap-3 md:flex-1 md:justify-center">
              <IconBadge icon={FileLockedIcon} tone={TONES.sky.badge} />
              <div>
                <div className="font-mono text-sm font-semibold">secret.encrypted.txt</div>
                <div className="text-sm text-muted-foreground">Safe to send anywhere.</div>
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground md:flex-col md:gap-1">
              <span>opens with</span>
              <HugeiconsIcon icon={ArrowRight01Icon} size={16} className="rotate-90 md:rotate-0" />
            </div>
            <div className="flex items-center gap-3 md:flex-1 md:justify-end">
              <IconBadge icon={Key01Icon} tone={TONES.violet.badge} />
              <div>
                <div className="text-sm font-semibold">Private key</div>
                <div className="text-sm text-muted-foreground">Only you have it. Keep it to yourself.</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="border-y border-border bg-muted/20">
        <div className={`${wrap} py-20`}>
          <SectionHead
            title="Workflow"
            lead="From key pair to decrypted file in four steps."
            body="Key, share, encrypt, decrypt. Each step is a tab in the app. No accounts, no sign-up."
          />

          {/* Timeline */}
          <ol className="mt-14 grid gap-10 md:grid-cols-2 md:gap-x-10 lg:grid-cols-4 lg:gap-6">
            {STEPS.map((s, i) => (
              <li key={s.title} className="relative flex flex-col">
                <div className="flex items-center">
                  <span className={`relative z-10 inline-flex size-12 shrink-0 items-center justify-center rounded-2xl ring-4 ring-background ${s.tone}`}>
                    <HugeiconsIcon icon={s.icon} size={22} />
                  </span>
                  {i < STEPS.length - 1 && <span className="ml-4 hidden h-px flex-1 border-t border-dashed border-border lg:block" />}
                </div>
                <div className="mt-5 flex items-baseline gap-2">
                  <span className="font-mono text-xs text-muted-foreground">0{i + 1}</span>
                  <span className="text-xs text-muted-foreground">{s.tab} tab</span>
                </div>
                <h3 className="mt-1 text-lg font-semibold">{s.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{s.body}</p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {s.chips.map((c) => (
                    <span key={c} className="rounded-full bg-muted px-2.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                      {c}
                    </span>
                  ))}
                </div>
              </li>
            ))}
          </ol>

          {/* Extras as a plain icon list */}
          <div className="mt-16 border-t border-border pt-10">
            <h3 className="text-sm font-semibold">Also in the app</h3>
            <ul className="mt-6 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
              {EXTRAS.map(([icon, t, b, tone]) => (
                <li key={t} className="flex items-start gap-3">
                  <HugeiconsIcon icon={icon} size={20} className={`mt-0.5 shrink-0 ${TONES[tone].badge.split(' bg-')[0]}`} />
                  <div>
                    <div className="text-sm font-medium">{t}</div>
                    <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground">{b}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Demo */}
      <section id="demo" className={`${wrap} py-20`}>
        <SectionHead
          title="Live demo"
          lead="Run the full flow right here, in your browser."
          body="Same encryption and file format as the app. A temporary key pair is created in this tab and discarded when you leave. Nothing is sent anywhere."
        />
        <div className="mt-10">
          <Demo toolUrl={toolUrl} />
        </div>
      </section>

      {/* Security */}
      <section id="security" className="relative border-t border-border bg-brand/[0.035]">
        <div className="hero-glow pointer-events-none absolute inset-0 opacity-60" />
        <div className={`${wrap} relative py-20`}>
          <SectionHead
            title="Security model"
            lead="Your data is encrypted in the browser, before anything is sent."
            body="Hybrid encryption on the browser’s own Web Crypto API. No third-party cryptography libraries. A small ZIP library is used only for local backups."
          />

          {/* How a secret becomes a file */}
          <ol className="mt-14 grid gap-8 md:grid-cols-4 md:gap-6">
            {FLOW.map(([n, d, tone], i) => (
              <li key={n}>
                <div className="flex items-center">
                  <span className={`inline-flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${TONES[tone].badge}`}>
                    {i + 1}
                  </span>
                  {i < FLOW.length - 1 && <span className="ml-3 hidden h-px flex-1 border-t border-dashed border-border md:block" />}
                </div>
                <div className="mt-4 font-mono text-base font-semibold">{n}</div>
                <p className="mt-1.5 max-w-xs text-sm leading-relaxed text-muted-foreground">{d}</p>
              </li>
            ))}
          </ol>

          {/* Safeguards */}
          <div className="mt-20 grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <h3 className="text-2xl font-semibold tracking-tight text-balance">Six safeguards, built into every file.</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Each one is enforced by the app itself. None of them depends on a server, an account or a setting you have to turn on.
              </p>
              <div className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-border pt-6">
                {[
                  ['256-bit', 'AES-GCM content key'],
                  ['600k', 'PBKDF2 iterations'],
                  ['60s', 'Clipboard auto-clear'],
                  ['0', 'Network calls'],
                ].map(([k, v]) => (
                  <div key={k}>
                    <div className="font-mono text-xl font-semibold text-brand">{k}</div>
                    <div className="mt-0.5 text-xs text-muted-foreground">{v}</div>
                  </div>
                ))}
              </div>
            </div>
            <ul className="grid gap-x-10 sm:grid-cols-2">
              {GUARANTEES.map(([icon, t, b, tone]) => (
                <li key={t} className="flex gap-4 border-t border-border py-6">
                  <IconBadge icon={icon} tone={TONES[tone].badge} />
                  <div>
                    <h4 className="text-[15px] font-semibold">{t}</h4>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{b}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Technical details and good practice */}
          <div className="mt-20 grid gap-12 lg:grid-cols-[1.25fr_0.75fr] lg:gap-16">
            <div>
              <div className="flex items-center gap-3">
                <HugeiconsIcon icon={SourceCodeIcon} size={20} className="text-sky-500" />
                <h3 className="text-lg font-semibold">Technical details</h3>
              </div>
              <dl className="mt-5">
                {SPECS.map(([k, v, note]) => (
                  <div key={k} className="grid gap-1 border-t border-border py-3 sm:grid-cols-[170px_1fr] sm:gap-6">
                    <dt className="text-sm text-muted-foreground">{k}</dt>
                    <dd className="text-sm">
                      <span className="font-mono font-semibold">{v}</span>
                      <span className="text-muted-foreground"> · {note}</span>
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div>
              <div className="flex items-center gap-3">
                <HugeiconsIcon icon={BulbIcon} size={20} className="text-amber-500" />
                <h3 className="text-lg font-semibold">Good practice</h3>
              </div>
              <ol className="mt-5 space-y-6 border-l-2 border-amber-500/40 pl-6">
                {PRACTICES.map(([t, b], i) => (
                  <li key={t} className="relative">
                    <span className="absolute top-0.5 -left-[35px] inline-flex size-5 items-center justify-center rounded-full bg-amber-500 text-[11px] font-semibold text-white dark:text-zinc-950">
                      {i + 1}
                    </span>
                    <div className="text-sm font-semibold">{t}</div>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{b}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* Audience */}
      <section id="audience" className="border-t border-border">
        <div className={`${wrap} py-20`}>
          <SectionHead
            title="Use cases"
            lead="Built for teams that hand over credentials every day."
            body="Anyone with a modern browser and an RSA key pair can use it, without adding another hosted service."
          />
          <div className="mt-12 grid gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {AUDIENCE.map(([icon, t, b, tone], i) => (
              <div key={t} className={`sm:px-6 ${i % 2 === 0 ? 'sm:pl-0' : 'sm:border-l sm:border-border'} lg:border-l lg:border-border lg:pl-6 ${i === 0 ? 'lg:border-l-0 lg:pl-0' : ''}`}>
                <HugeiconsIcon icon={icon} size={26} className={TONES[tone].badge.split(' bg-')[0]} />
                <h3 className="mt-4 text-base font-semibold">{t}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{b}</p>
              </div>
            ))}
          </div>
          <div className="mt-14 flex flex-col gap-3 rounded-2xl bg-muted/50 px-6 py-5 sm:flex-row sm:items-center sm:gap-6">
            <span className="shrink-0 text-sm font-semibold">You will need</span>
            <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
              {NEEDS.map((n) => (
                <li key={n} className="flex items-center gap-2">
                  <span className="size-1.5 rounded-full bg-brand" />
                  {n}
                </li>
              ))}
            </ul>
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
