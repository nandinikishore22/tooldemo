'use client'

import { useEffect, useRef, useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import type { IconSvgElement } from '@hugeicons/react'
import {
  FileKeyIcon,
  LockKeyIcon,
  Settings01Icon,
  UserGroupIcon,
} from '@hugeicons/core-free-icons'
import { EncryptTab } from './components/EncryptTab'
import { DecryptTab } from './components/DecryptTab'
import { ConfigsTab } from './components/ConfigsTab'
import { TeamKeys } from './components/TeamKeys'
import { useVault } from './hooks/useVault'
import type { Contact } from './types'
import { loadContacts, saveContacts } from './utils/storage'

type Tab = 'encrypt' | 'decrypt' | 'keys' | 'configs'

interface TabDefinition {
  id: Tab
  label: string
  icon: IconSvgElement
  iconClass: string
  title: string
  description: string
}

const TABS: TabDefinition[] = [
  {
    id: 'encrypt',
    label: 'Encrypt',
    icon: LockKeyIcon,
    iconClass: 'text-violet-500 dark:text-violet-400',
    title: 'Encrypt a secret for a teammate',
    description:
      'Hybrid RSA-OAEP + AES-256-GCM. Keys and plaintext stay in this tab — no server, no uploads.',
  },
  {
    id: 'decrypt',
    label: 'Decrypt',
    icon: FileKeyIcon,
    iconClass: 'text-teal-500 dark:text-teal-400',
    title: 'Decrypt a file you received',
    description:
      'Load the encrypted envelope, then use your vault key or a pasted private key. The recipient fingerprint is verified before decryption.',
  },
  {
    id: 'keys',
    label: 'Team Keys',
    icon: UserGroupIcon,
    iconClass: 'text-amber-500 dark:text-amber-400',
    title: 'Manage team public keys',
    description:
      'Save teammates’ ssh-rsa public keys and their locally computed fingerprints. Only public keys are persisted.',
  },
  {
    id: 'configs',
    label: 'Configs',
    icon: Settings01Icon,
    iconClass: 'text-emerald-500 dark:text-emerald-400',
    title: 'Your vault and key pair',
    description:
      'Generate a personal RSA key pair in this browser. The private key is encrypted with your vault password and protected by a platform passkey gate.',
  },
]

// The Krypt app, rendered inside the website. The site provides the header, footer and theme,
// so the app's own header, footer and theme switch are left out here.
function KryptApp() {
  const [tab, setTab] = useState<Tab>('encrypt')
  const [contacts, setContacts] = useState<Contact[]>(() => loadContacts())
  const vault = useVault()
  const navRef = useRef<HTMLElement>(null)
  const firstRender = useRef(true)

  // When the tab changes while the visitor is scrolled past the tab bar, bring it back into view.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    const nav = navRef.current
    if (!nav) return
    const top = nav.getBoundingClientRect().top
    if (top < 72) {
      window.scrollTo({ top: window.scrollY + top - 96, behavior: 'smooth' })
    }
  }, [tab])

  function handleContactsChange(next: Contact[]) {
    setContacts(next)
    saveContacts(next)
  }

  const activeTab = TABS.find((item) => item.id === tab) ?? TABS[0]

  return (
    <div className="krypt-app text-foreground">
      <div className="px-4 pb-6 sm:px-6">
        <div className="mb-7">
          <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
            {activeTab.title}
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            {activeTab.description}
          </p>
        </div>

        <nav
          ref={navRef}
          className="mb-5 flex w-full gap-0.5 overflow-x-auto scrollbar-none rounded-[4px] border border-border bg-muted/60 p-0.5 sm:inline-flex sm:w-auto sm:overflow-visible"
          aria-label="Sections"
        >
          {TABS.map((item) => {
            const active = item.id === tab
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`flex shrink-0 items-center justify-center gap-1.5 rounded-[3px] px-2.5 py-1.5 text-xs font-medium outline-none transition-all duration-150 hover:-translate-y-px sm:px-3 ${
                  active
                    ? 'bg-background text-foreground'
                    : 'text-muted-foreground hover:bg-background/60 hover:text-foreground'
                }`}
              >
                <HugeiconsIcon
                  icon={item.icon}
                  size={14}
                  strokeWidth={1.8}
                  className={item.iconClass}
                />
                {item.label}
              </button>
            )
          })}
        </nav>

        <section className="krypt-tab-panel">
          {tab === 'encrypt' ? (
            <EncryptTab
              contacts={contacts}
              vaultStatus={vault.status}
              onGoToKeys={() => setTab('keys')}
              onGoToConfigs={() => setTab('configs')}
            />
          ) : null}
          {tab === 'decrypt' ? (
            <DecryptTab
              vault={vault}
              onGoToConfigs={() => setTab('configs')}
            />
          ) : null}
          {tab === 'keys' ? (
            <TeamKeys
              contacts={contacts}
              onChange={handleContactsChange}
            />
          ) : null}
          {tab === 'configs' ? <ConfigsTab vault={vault} /> : null}
        </section>

      </div>
    </div>
  )
}

export default KryptApp
