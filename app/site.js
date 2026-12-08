// Central site config.
// Live domain is picked in this order:
//   1. NEXT_PUBLIC_SITE_URL (set this once you have your domain, e.g. https://krypt.example.com)
//   2. Vercel's production domain (automatic when deployed on Vercel)
//   3. http://localhost:3000 (local development)
const vercelUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : ''

export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || vercelUrl || 'http://localhost:3000').replace(/\/$/, '')

// A production build without a real domain would point the OG image, canonical
// URL and sitemap at localhost, so shared links would show no preview.
if (process.env.NODE_ENV === 'production' && siteUrl.includes('localhost') && !globalThis.__kryptUrlWarned) {
  globalThis.__kryptUrlWarned = true
  console.warn(
    '\n[krypt] NEXT_PUBLIC_SITE_URL is not set. Links in the OG image, canonical URL and sitemap will point to localhost.\n' +
      '        Set it before deploying, e.g. NEXT_PUBLIC_SITE_URL=https://your-domain.com npm run build\n',
  )
}

// Link to the hosted Krypt app. Leave empty until the app is live:
// the website's buttons then point to the demo instead.
// Set it like: NEXT_PUBLIC_TOOL_URL=https://app.example.com
export const toolUrl = (process.env.NEXT_PUBLIC_TOOL_URL || '').trim()

export const site = {
  name: 'Krypt',
  title: 'Krypt: browser-only secret sharing for teams',
  shortDescription: 'Encrypted secret sharing that runs in your browser.',
  description:
    'Krypt encrypts text and files for a single recipient using their ssh-rsa public key, entirely in the browser with RSA-OAEP and AES-256-GCM. No server, no uploads, no API calls. A product by Dotix.',
  keywords: [
    'secret sharing',
    'client-side encryption',
    'end-to-end encryption',
    'AES-256-GCM',
    'RSA-OAEP',
    'ssh-rsa',
    'Web Crypto',
    'zero backend',
    'credential sharing',
    'env file encryption',
    'Dotix',
  ],
  ogImage: '/og-image.png',
  company: 'Dotix',
}
