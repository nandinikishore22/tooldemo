'use client'
import { HugeiconsIcon } from '@hugeicons/react'
import { Moon02Icon, Sun03Icon } from '@hugeicons/core-free-icons'

function setTheme(mode) {
  document.documentElement.classList.toggle('dark', mode === 'dark')
  try {
    localStorage.setItem('krypt-site-theme', mode)
  } catch {}
}

// Two-option switch. The active state is driven by the `dark` class on <html>
// (via Tailwind `dark:` variants), so it is always correct on first paint.
export function ThemeToggle() {
  const base =
    'inline-flex h-7 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium transition-colors'
  return (
    <div
      role="group"
      aria-label="Color theme"
      className="inline-flex items-center gap-0.5 rounded-full border border-border bg-muted/60 p-0.5"
    >
      <button
        type="button"
        onClick={() => setTheme('light')}
        aria-label="Light mode"
        className={`${base} bg-background text-foreground shadow-sm dark:bg-transparent dark:text-muted-foreground dark:shadow-none dark:hover:text-foreground`}
      >
        <HugeiconsIcon icon={Sun03Icon} size={14} />
        <span className="hidden sm:inline">Light</span>
      </button>
      <button
        type="button"
        onClick={() => setTheme('dark')}
        aria-label="Dark mode"
        className={`${base} text-muted-foreground hover:text-foreground dark:bg-accent dark:text-foreground dark:shadow-sm`}
      >
        <HugeiconsIcon icon={Moon02Icon} size={14} />
        <span className="hidden sm:inline">Dark</span>
      </button>
    </div>
  )
}
