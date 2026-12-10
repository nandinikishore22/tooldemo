'use client'

import dynamic from 'next/dynamic'

// The Krypt app reads the browser's saved keys and vault when it starts,
// so it renders in the browser only. The placeholder keeps the space while it loads.
const KryptApp = dynamic(() => import('../tool/KryptApp'), {
  ssr: false,
  loading: () => (
    <div className="flex min-h-[380px] items-center justify-center text-sm text-muted-foreground">Loading Krypt…</div>
  ),
})

export function KryptTool() {
  return <KryptApp />
}
