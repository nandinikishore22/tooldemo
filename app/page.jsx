import { HugeiconsIcon } from '@hugeicons/react'
import {
  Add01Icon,
  ArrowRight02Icon,
  Building03Icon,
  CodeIcon,
  ComputerTerminal01Icon,
  FileKeyIcon,
  FingerPrintIcon,
  Key01Icon,
  LockKeyIcon,
  PasswordValidationIcon,
  SecurityCheckIcon,
  Settings01Icon,
  Shield01Icon,
  SquareUnlock01Icon,
  Tick02Icon,
  UserGroupIcon,
  UserShield01Icon,
  WifiOff01Icon,
} from '@hugeicons/core-free-icons'
import { ThemeToggle } from './ThemeToggle'
import { MobileMenu } from './MobileMenu'
import { ToolFrame } from './ToolFrame'
import { FAQS } from './faq'

/* ---------- content ---------- */

// Colour sets used to give each card its own accent. Full class names so Tailwind keeps them.
const TONES = {
  violet: { badge: 'text-violet-600 dark:text-violet-400 bg-violet-500/10', wash: 'from-violet-500/[0.07]' },
  sky: { badge: 'text-sky-600 dark:text-sky-400 bg-sky-500/10', wash: 'from-sky-500/[0.07]' },
  emerald: { badge: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10', wash: 'from-emerald-500/[0.07]' },
  amber: { badge: 'text-amber-600 dark:text-amber-400 bg-amber-500/10', wash: 'from-amber-500/[0.07]' },
  rose: { badge: 'text-rose-600 dark:text-rose-400 bg-rose-500/10', wash: 'from-rose-500/[0.07]' },
  teal: { badge: 'text-teal-600 dark:text-teal-400 bg-teal-500/10', wash: 'from-teal-500/[0.07]' },
}

const NAV = [
  { href: '#tool', label: 'Tool' },
  { href: '#how', label: 'How to use' },
  { href: '#guide', label: 'Guide' },
  { href: '#security', label: 'Security' },
  { href: '#use-cases', label: 'Use cases' },
  { href: '#faq', label: 'FAQ' },
]

// Icons and colours match the tabs in the Krypt app itself.
const STEPS = [
  {
    icon: Settings01Icon,
    tone: 'text-emerald-500 bg-emerald-500/10',
    tab: 'Configs',
    title: 'Create your key pair',
    body: 'Generate an RSA 2048-bit key pair in the browser, locked with your vault password.',
  },
  {
    icon: UserGroupIcon,
    tone: 'text-amber-500 bg-amber-500/10',
    tab: 'Team Keys',
    title: 'Add a teammate’s public key',
    body: 'Paste their ssh-rsa public key. Krypt saves it with its SHA-256 fingerprint.',
  },
  {
    icon: LockKeyIcon,
    tone: 'text-violet-500 bg-violet-500/10',
    tab: 'Encrypt',
    title: 'Encrypt text or a file',
    body: 'Pick the recipient, paste a secret or choose a file, then copy or download the result.',
  },
  {
    icon: FileKeyIcon,
    tone: 'text-teal-500 bg-teal-500/10',
    tab: 'Decrypt',
    title: 'Decrypt with the private key',
    body: 'The recipient opens the file with their vault key or a pasted OpenSSH / PKCS#8 key.',
  },
]

// Commands match the SSH key guide inside the Krypt app (Team Keys tab).
const KEY_COMMANDS = [
  ['macOS and Linux', 'cat ~/.ssh/id_rsa.pub'],
  ['Windows (PowerShell)', String.raw`type $env:USERPROFILE\.ssh\id_rsa.pub`],
  ['No RSA key yet? Create one', 'ssh-keygen -t rsa -b 4096 -C "you@company.com"'],
]

const FLOW = [
  ['Plain text', 'Held in the tab’s memory only.', 'amber'],
  ['AES-256-GCM', 'A random per-file key encrypts the content.', 'violet'],
  ['RSA-OAEP', 'The content key is wrapped with the recipient’s public key.', 'sky'],
  ['.encrypted.txt', 'A single file, safe to transmit over any channel.', 'emerald'],
]

const GUARANTEES = [
  [WifiOff01Icon, 'Client-side only', 'Built on the browser’s Web Crypto API. Nothing is uploaded, logged or proxied.', 'emerald'],
  [SecurityCheckIcon, 'Tamper detection', 'Sender details are authenticated with AES-GCM. Any change makes decryption fail.', 'rose'],
  [FingerPrintIcon, 'Fingerprint check', 'The recipient’s key fingerprint is matched before anything is decrypted.', 'sky'],
  [PasswordValidationIcon, 'Encrypted key vault', 'Your private key is stored with AES-256-GCM and PBKDF2 at 600,000 iterations.', 'amber'],
]

const SPECS = [
  ['Content encryption', 'AES-256-GCM, new key per file'],
  ['Key wrapping', 'RSA-OAEP with SHA-256'],
  ['Generated key pair', 'RSA 2048-bit'],
  ['Public key format', 'OpenSSH ssh-rsa'],
  ['Private key formats', 'OpenSSH, PKCS#8, Krypt vault'],
  ['Vault key derivation', 'PBKDF2-SHA-256, 600,000 iterations'],
  ['Approval', 'WebAuthn passkey (optional)'],
  ['Network calls', 'None'],
]

const USE_CASES = [
  [CodeIcon, 'Environment files and API keys', 'Distribute .env files, API tokens and database connection strings to developers without exposing them in chat history.', 'violet'],
  [ComputerTerminal01Icon, 'Infrastructure access', 'Hand over server, cloud and database credentials during onboarding, rotations and incident response.', 'sky'],
  [Building03Icon, 'Client handover', 'Deliver production logins and signing keystores to clients over email, readable only by the intended recipient.', 'amber'],
  [UserShield01Icon, 'Security and compliance', 'No third-party processor stores or handles secrets, which keeps vendor risk assessments out of scope.', 'emerald'],
]

/* ---------- building blocks ---------- */

// Content width grows with the screen so large monitors don't show wide empty sides.
const wrap = 'mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 xl:max-w-7xl 2xl:max-w-[1440px] 3xl:max-w-[1600px]'

function SectionHead({ eyebrow, title, body }) {
  return (
    <div className="max-w-2xl">
      {eyebrow && <p className="mb-3 text-xs font-semibold tracking-[0.14em] text-brand uppercase">{eyebrow}</p>}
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

function IconBadge({ icon, tone = TONES.violet.badge }) {
  return (
    <span className={`inline-flex size-10 shrink-0 items-center justify-center rounded-lg ${tone}`}>
      <HugeiconsIcon icon={icon} size={20} />
    </span>
  )
}

function Card({ icon, title, body, tone = 'violet' }) {
  const t = TONES[tone]
  return (
    <div className={`rounded-xl border border-border bg-card bg-gradient-to-b ${t.wash} to-transparent to-60% p-6 transition-all hover:-translate-y-0.5 hover:border-foreground/20 hover:shadow-lg hover:shadow-black/5`}>
      <IconBadge icon={icon} tone={t.badge} />
      <h3 className="mt-4 text-base font-semibold">{title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{body}</p>
    </div>
  )
}


/* ---------- page ---------- */

export default function Home() {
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
            <MobileMenu items={NAV} cta={{ href: '#tool', label: 'Open the tool' }} />
          </div>
        </div>
      </header>

      <main>
        {/* The tool is the hero */}
        <section id="top" className="relative">
          <div className="hero-grid pointer-events-none absolute inset-0" />
          <div className={`${wrap} relative pt-10 pb-14 lg:pt-12`}>
            <div>
              <h1 className="text-center text-2xl font-semibold tracking-tight text-balance sm:text-3xl lg:text-4xl">
                Encrypt text and files with an SSH public key
              </h1>
              <p className="mx-auto mt-3 max-w-3xl text-center text-base leading-relaxed text-muted-foreground text-balance">
                Share passwords, API keys and .env files with a teammate using their{' '}
                <code className="whitespace-nowrap rounded bg-muted px-1.5 py-0.5 font-mono text-[0.85em] text-foreground">ssh-rsa</code> key. AES-256-GCM
                and RSA-OAEP encryption that runs in your browser.
              </p>
              <ul className="mt-4 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
                {['No sign-up', 'Nothing uploaded', 'Runs in your browser', 'Works with existing SSH keys'].map((t) => (
                  <li key={t} className="flex items-center gap-1.5">
                    <HugeiconsIcon icon={Tick02Icon} size={16} className="text-emerald-500" />
                    {t}
                  </li>
                ))}
              </ul>

              <div id="tool" className="mt-8 scroll-mt-20 rounded-2xl border border-border bg-card pt-6 shadow-xl shadow-black/5">
                <ToolFrame />
              </div>
            </div>
          </div>
        </section>

        {/* What it is: text on the left, key explainer on the right */}
        <section id="about" className="border-t border-border">
          <div className={`${wrap} grid gap-10 py-16 lg:grid-cols-[1.2fr_1fr] lg:gap-16 lg:py-20`}>
            <div>
              <h2 className="text-3xl font-semibold tracking-tight text-balance">Client-side encryption for credential sharing</h2>
              <div className="mt-4 space-y-4 text-base leading-relaxed text-muted-foreground text-pretty">
                <p>
                  Credentials shared over Slack, Teams or email are retained in plain text across message history, search indexes and
                  backups. Hosted secret-sharing services reduce that exposure but still process the secret on their own servers.
                </p>
                <p>
                  Krypt performs encryption locally in the browser using the recipient’s SSH public key. The output is a single
                  encrypted file that can be transmitted over any channel and decrypted only with the corresponding private key. It
                  works with the ssh-rsa keys engineering teams already manage, with no accounts or infrastructure to provision.
                </p>
              </div>
            </div>
            <div className="grid content-start gap-3">
              <div className="flex items-start gap-4 rounded-xl border border-border bg-card p-5">
                <IconBadge icon={SquareUnlock01Icon} tone={TONES.emerald.badge} />
                <p className="text-sm leading-relaxed text-muted-foreground">
                  <span className="block font-medium text-foreground">Public key</span>
                  Used to encrypt. Safe to distribute, so teammates can encrypt data that only you can decrypt.
                </p>
              </div>
              <div className="flex items-start gap-4 rounded-xl border border-border bg-card p-5">
                <IconBadge icon={Key01Icon} tone={TONES.violet.badge} />
                <p className="text-sm leading-relaxed text-muted-foreground">
                  <span className="block font-medium text-foreground">Private key</span>
                  Used to decrypt. Held in an encrypted local vault and never transmitted.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* How to use */}
        <section id="how" className="border-t border-border bg-muted/30">
          <div className={`${wrap} py-16 lg:py-20`}>
            <SectionHead
              title="Encrypting a secret with an SSH public key"
              body="Each step corresponds to a tab in the tool."
            />
            <ol className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {STEPS.map((s, i) => (
                <li key={s.title} className="flex flex-col rounded-xl border border-border bg-card p-6">
                  <div className="flex items-center justify-between">
                    <IconBadge icon={s.icon} tone={s.tone} />
                    <span className="font-mono text-3xl font-semibold text-muted-foreground/30">0{i + 1}</span>
                  </div>
                  <div className="mt-4 text-xs text-muted-foreground">{s.tab} tab</div>
                  <h3 className="mt-1 text-base font-semibold">{s.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{s.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Guide: short how-to for finding an SSH key, plus why chat is unsafe */}
        <section id="guide" className="border-t border-border">
          <div className={`${wrap} grid gap-10 py-16 lg:grid-cols-2 lg:gap-16 lg:py-20`}>
            <div>
              <h2 className="text-3xl font-semibold tracking-tight text-balance">Locating your SSH public key</h2>
              <div className="mt-4 space-y-4 text-base leading-relaxed text-muted-foreground text-pretty">
                <p>
                  An OpenSSH public key is a single line beginning with{' '}
                  <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.85em] text-foreground">ssh-rsa</code>, stored by default
                  as <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.85em] text-foreground">id_rsa.pub</code> in the{' '}
                  <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.85em] text-foreground">.ssh</code> directory of the user
                  profile. The public key can be distributed freely. The private key, the same filename without{' '}
                  <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.85em] text-foreground">.pub</code>, must remain on
                  the owner’s machine.
                </p>
                <p>
                  Krypt accepts RSA keys only. For an existing{' '}
                  <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.85em] text-foreground">ssh-ed25519</code> key, generate an
                  RSA key pair with the command shown and an empty passphrase, since passphrase-protected private keys are not supported.
                  A key pair can also be generated in the browser from the Configs tab.
                </p>
              </div>

              <h3 className="mt-10 text-lg font-semibold">The risk of sharing credentials in plain text</h3>
              <p className="mt-3 text-base leading-relaxed text-muted-foreground text-pretty">
                Messaging and email platforms retain every message in readable form, in server storage, search indexes, backups and
                each recipient’s mailbox. A credential sent this way remains exposed long after it is rotated or forgotten, and is
                available to anyone who later gains access to those accounts. Encrypting it with the recipient’s public key first
                ensures that the retained copy is ciphertext only.
              </p>
            </div>

            <div className="grid content-start gap-3 lg:pt-12">
              {KEY_COMMANDS.map(([label, cmd]) => (
                <div key={label} className="overflow-hidden rounded-xl border border-border bg-card">
                  <div className="border-b border-border px-4 py-2.5 text-xs font-medium text-muted-foreground">{label}</div>
                  <pre className="overflow-x-auto px-4 py-3.5 font-mono text-[13px]">
                    <code>{cmd}</code>
                  </pre>
                </div>
              ))}
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                Share the complete output line, beginning with <span className="font-mono text-foreground">ssh-rsa</span>. Recipients
                register it in the Team Keys tab.
              </p>
            </div>
          </div>
        </section>

        {/* Security */}
        <section id="security" className="border-t border-border bg-muted/30">
          <div className={`${wrap} py-16 lg:py-20`}>
            <SectionHead
              title="Encryption model"
              body="Hybrid encryption on the browser’s own Web Crypto API, with no third-party cryptography libraries."
            />

            <ol className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {FLOW.map(([n, d, tone], i) => (
                <li key={n} className="relative rounded-xl border border-border bg-card p-5">
                  <div className="flex items-center gap-2">
                    <span className={`inline-flex size-6 items-center justify-center rounded-full text-xs font-semibold ${TONES[tone].badge}`}>{i + 1}</span>
                    <span className="font-mono text-sm font-semibold">{n}</span>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{d}</p>
                  {i < FLOW.length - 1 && (
                    <HugeiconsIcon icon={ArrowRight02Icon} size={16} className="absolute top-5 right-4 hidden text-muted-foreground/50 lg:block" />
                  )}
                </li>
              ))}
            </ol>

            <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_0.9fr] lg:gap-12">
              <div className="grid gap-4 sm:grid-cols-2">
                {GUARANTEES.map(([icon, t, b, tone]) => (
                  <Card key={t} icon={icon} title={t} body={b} tone={tone} />
                ))}
              </div>
              <div>
                <h3 className="text-sm font-semibold">Technical specifications</h3>
                <dl className="mt-3 divide-y divide-border rounded-xl border border-border bg-card text-sm">
                  {SPECS.map(([k, v]) => (
                    <div key={k} className="flex items-baseline justify-between gap-4 px-4 py-3">
                      <dt className="text-muted-foreground">{k}</dt>
                      <dd className="text-right font-mono text-[13px] font-medium">{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </div>
        </section>

        {/* Use cases: icon list, no cards */}
        <section id="use-cases" className="border-t border-border">
          <div className={`${wrap} py-16 lg:py-20`}>
            <SectionHead title="Use cases" body="Where client-side encryption replaces plain-text credential sharing." />
            <ul className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2">
              {USE_CASES.map(([icon, t, b, tone]) => (
                <li key={t} className="flex items-start gap-4">
                  <IconBadge icon={icon} tone={TONES[tone].badge} />
                  <div>
                    <h3 className="text-base font-semibold">{t}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{b}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* FAQ: heading on top, questions in two columns */}
        <section id="faq" className="border-t border-border bg-muted/30">
          <div className={`${wrap} py-16 lg:py-20`}>
            <SectionHead
              title="Frequently asked questions"
              body="SSH key encryption, supported formats and data handling."
            />
            <div className="mt-10 grid items-start gap-x-10 md:grid-cols-2">
              {[FAQS.slice(0, Math.ceil(FAQS.length / 2)), FAQS.slice(Math.ceil(FAQS.length / 2))].map((col, i) => (
                <div key={i} className={`divide-y divide-border border-b border-border ${i === 0 ? 'border-t' : 'md:border-t'}`}>
                  {col.map(({ q, a }) => (
                    <details key={q} className="group">
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-left font-medium [&::-webkit-details-marker]:hidden">
                        {q}
                        <HugeiconsIcon icon={Add01Icon} size={18} className="shrink-0 text-muted-foreground transition-transform group-open:rotate-45" />
                      </summary>
                      <p className="pb-5 text-sm leading-relaxed text-muted-foreground">{a}</p>
                    </details>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border">
        <div className={`${wrap} flex flex-col gap-6 py-10 sm:flex-row sm:items-center sm:justify-between`}>
          <div className="flex items-center gap-2.5">
            <Logo size="sm" />
            <span className="font-semibold">Krypt</span>
            <span className="text-sm text-muted-foreground">SSH key encryption in your browser</span>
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
              A product by{' '}
              <a
                href="https://dotix.io"
                target="_blank"
                rel="noopener"
                className="font-semibold text-foreground underline-offset-4 hover:underline"
              >
                Dotix
              </a>
            </span>
          </div>
        </div>
      </footer>
    </div>
  )
}
