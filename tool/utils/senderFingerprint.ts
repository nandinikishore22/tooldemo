import type { SenderMetadata } from '../types'

interface UserAgentBrand {
  brand: string
  version: string
}

interface UserAgentData {
  platform?: string
  brands?: UserAgentBrand[]
}

function getUserAgentData(): UserAgentData | undefined {
  return (navigator as unknown as { userAgentData?: UserAgentData }).userAgentData
}

function detectBrowser(uaData: UserAgentData | undefined): string {
  const brands = uaData?.brands?.filter(
    (brand) => !/not.?a.?brand/i.test(brand.brand),
  )
  if (brands && brands.length > 0) {
    const preferred =
      brands.find((brand) =>
        /google chrome|microsoft edge|opera|firefox|safari|chromium/i.test(
          brand.brand,
        ),
      ) ?? brands[0]
    return `${preferred.brand} ${preferred.version}`
  }

  const ua = navigator.userAgent
  if (/edg\//i.test(ua)) return 'Microsoft Edge'
  if (/opr\//i.test(ua)) return 'Opera'
  if (/firefox\//i.test(ua)) return 'Firefox'
  if (/chrome\//i.test(ua)) return 'Chrome'
  if (/safari\//i.test(ua)) return 'Safari'
  return 'Unknown'
}

export function collectSenderMetadata(): SenderMetadata {
  const uaData = getUserAgentData()

  return {
    encryptedAt: new Date().toISOString(),
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Unknown',
    os: uaData?.platform || navigator.platform || 'Unknown',
    browser: detectBrowser(uaData),
    userAgent: navigator.userAgent,
    screenResolution: `${window.screen.width}x${window.screen.height}`,
    language: navigator.language || 'Unknown',
  }
}
