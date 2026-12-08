'use client'
import { useEffect, useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Cancel01Icon, Menu01Icon } from '@hugeicons/core-free-icons'

// Header menu for phones and tablets. Hidden on large screens, where the
// links are shown inline.
export function MobileMenu({ items, cta }) {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const { label, ...ctaProps } = cta

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? 'Close menu' : 'Open menu'}
        className="inline-flex size-9 items-center justify-center rounded-md border border-border text-foreground transition-colors hover:bg-accent"
      >
        <HugeiconsIcon icon={open ? Cancel01Icon : Menu01Icon} size={18} />
      </button>

      {open && (
        <div
          id="mobile-menu"
          className="absolute inset-x-0 top-16 border-b border-border bg-background px-4 pb-5 sm:px-6 lg:px-8 shadow-lg shadow-black/10"
        >
          <nav className="flex flex-col py-2">
            {items.map((n) => (
              <a
                key={n.href}
                href={n.href}
                onClick={() => setOpen(false)}
                className="border-b border-border py-3.5 text-[15px] text-foreground last:border-b-0"
              >
                {n.label}
              </a>
            ))}
          </nav>
          <a
            {...ctaProps}
            onClick={() => setOpen(false)}
            className="mt-2 flex h-11 items-center justify-center rounded-md bg-primary text-sm font-medium text-primary-foreground"
          >
            {label}
          </a>
        </div>
      )}
    </div>
  )
}
