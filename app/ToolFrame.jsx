'use client'

import { useEffect, useRef, useState } from 'react'

// Shows the real Krypt app (built into /app by `npm run sync-tool`) inside the page.
// The app is on the same origin, so the page can size the frame to its content,
// keep its light/dark theme in step with the site, and hide the app's own header and footer.
// None of this changes the app's code.

const HIDE_APP_CHROME = `
  #root > div > header, #root > div > main > footer { display: none !important; }
  #root > div { min-height: 0 !important; }
  #root > div > main { padding-top: 0 !important; padding-bottom: 8px !important; max-width: none !important; }
  html, body { background: transparent !important; }
  body { min-width: 0 !important; }
  /* The frame is sized to the app, so it never needs its own scrollbar (also hides it while the height animates). */
  html { overflow: hidden !important; }
  /* Fade the new tab in when switching. "backwards" leaves no transform behind, so the app's fixed dialogs still cover the frame. */
  #root > div > main > section > * { animation: krypt-tab-in 220ms cubic-bezier(0.2, 0.8, 0.2, 1) backwards; }
  @keyframes krypt-tab-in { from { opacity: 0; transform: translateY(6px); } }
  @media (prefers-reduced-motion: reduce) { #root > div > main > section > * { animation: none; } }
`

function siteTheme() {
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light'
}

export function ToolFrame() {
  const frameRef = useRef(null)
  const [src, setSrc] = useState(null)
  const [height, setHeight] = useState(420)
  const [ready, setReady] = useState(false)

  // Give the app the site's theme before it first renders (both share localStorage).
  useEffect(() => {
    try {
      localStorage.setItem('krypt-theme', siteTheme())
    } catch {}
    // Static hosts such as Vercel serve public/app/index.html at /app (the .html path itself can 404),
    // while the Next dev server only serves the file by its full name.
    setSrc(process.env.NODE_ENV === 'production' ? '/app' : '/app/index.html')
  }, [])

  useEffect(() => {
    const frame = frameRef.current
    if (!frame || !src) return
    let cleanup = () => {}

    const onLoad = () => {
      cleanup()
      const doc = frame.contentDocument
      if (!doc) return

      const style = doc.createElement('style')
      style.textContent = HIDE_APP_CHROME
      doc.head.appendChild(style)

      const applyTheme = () => {
        const t = siteTheme()
        doc.documentElement.classList.toggle('dark', t === 'dark')
        doc.documentElement.style.colorScheme = t
        // Matching color-scheme keeps the frame transparent instead of painting its own backdrop.
        frame.style.colorScheme = t
        try {
          localStorage.setItem('krypt-theme', t)
        } catch {}
      }
      applyTheme()
      const themeObserver = new MutationObserver(applyTheme)
      themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })

      // Grow the frame with the app so there is no inner scrollbar.
      const measure = () => {
        const root = doc.getElementById('root')
        const h = Math.ceil((root ? root.getBoundingClientRect().height : doc.body.scrollHeight) || 0)
        if (h > 0) setHeight(h)
      }
      const sizeObserver = new ResizeObserver(measure)
      sizeObserver.observe(doc.body)
      const root = doc.getElementById('root')
      if (root) sizeObserver.observe(root)
      measure()

      // The app's dialogs are centred in the frame, which can be taller than the screen.
      // Move any open dialog to where the visitor is currently looking.
      const placeDialogs = () => {
        const rect = frame.getBoundingClientRect()
        const visibleTop = Math.max(0, -rect.top)
        doc.querySelectorAll('[aria-modal="true"]').forEach((panel) => {
          const overlay = panel.parentElement
          if (!overlay) return
          overlay.style.alignItems = 'flex-start'
          overlay.style.paddingTop = `${visibleTop + 24}px`
        })
      }
      const dialogObserver = new MutationObserver(placeDialogs)
      dialogObserver.observe(doc.body, { childList: true, subtree: true })
      window.addEventListener('scroll', placeDialogs, { passive: true })

      // When the tab changes while the visitor is scrolled past the top of the tool,
      // bring the tab bar back into view instead of leaving them partway down another tab.
      const nav = doc.querySelector('#root > div > main > nav')
      const onTabChange = () => {
        const top = frame.getBoundingClientRect().top
        if (top < 72) window.scrollTo({ top: window.scrollY + top - 96, behavior: 'smooth' })
      }
      const tabObserver = new MutationObserver(onTabChange)
      if (nav) tabObserver.observe(nav, { attributes: true, subtree: true, attributeFilter: ['aria-current'] })

      setReady(true)
      cleanup = () => {
        tabObserver.disconnect()
        themeObserver.disconnect()
        sizeObserver.disconnect()
        dialogObserver.disconnect()
        window.removeEventListener('scroll', placeDialogs)
      }
    }

    frame.addEventListener('load', onLoad)
    if (frame.contentDocument?.readyState === 'complete' && frame.contentDocument.getElementById('root')) onLoad()
    return () => {
      frame.removeEventListener('load', onLoad)
      cleanup()
    }
  }, [src])

  return (
    <div className="relative">
      {!ready && (
        <div className="absolute inset-0 flex items-center justify-center text-sm text-muted-foreground">Loading Krypt…</div>
      )}
      <iframe
        ref={frameRef}
        src={src || undefined}
        title="Krypt: encrypt and decrypt secrets in your browser"
        allow="publickey-credentials-get; publickey-credentials-create; clipboard-read; clipboard-write"
        className={`block w-full border-0 transition-[opacity,height] duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none ${ready ? 'opacity-100' : 'opacity-0'}`}
        style={{ height }}
      />
    </div>
  )
}
