import './globals.css'
import { site, siteUrl } from './site'
import { FAQS } from './faq'

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: site.title,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  keywords: site.keywords,
  authors: [{ name: site.company }],
  creator: site.company,
  publisher: site.company,
  category: 'security',
  alternates: { canonical: '/' },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon.svg', type: 'image/svg+xml' },
    ],
    shortcut: '/favicon.ico',
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  manifest: '/site.webmanifest',
  openGraph: {
    type: 'website',
    url: '/',
    siteName: site.name,
    title: site.title,
    description: site.description,
    locale: 'en_US',
    images: [
      {
        url: site.ogImage,
        width: 1200,
        height: 630,
        alt: 'Krypt by Dotix: encrypted secret sharing in the browser',
        type: 'image/png',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: site.title,
    description: site.description,
    images: [{ url: site.ogImage, alt: 'Krypt by Dotix: encrypted secret sharing in the browser' }],
  },
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#09090b' },
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
  ],
}

const themeScript = `(function(){try{var t=localStorage.getItem('krypt-site-theme');if(t!=='light'){document.documentElement.classList.add('dark')}}catch(e){document.documentElement.classList.add('dark')}})()`

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${siteUrl}/#organization`,
      name: site.company,
      url: 'https://dotix.io',
      logo: { '@type': 'ImageObject', url: `${siteUrl}/icon-512.png`, width: 512, height: 512 },
    },
    {
      '@type': 'WebSite',
      '@id': `${siteUrl}/#website`,
      url: siteUrl,
      name: site.name,
      description: site.description,
      inLanguage: 'en',
      publisher: { '@id': `${siteUrl}/#organization` },
    },
    {
      '@type': 'WebPage',
      '@id': `${siteUrl}/#webpage`,
      url: siteUrl,
      name: site.title,
      description: site.description,
      isPartOf: { '@id': `${siteUrl}/#website` },
      about: { '@id': `${siteUrl}/#software` },
      primaryImageOfPage: { '@type': 'ImageObject', url: `${siteUrl}${site.ogImage}`, width: 1200, height: 630 },
      inLanguage: 'en',
    },
    {
      '@type': 'SoftwareApplication',
      '@id': `${siteUrl}/#software`,
      name: site.name,
      description: site.description,
      url: siteUrl,
      image: `${siteUrl}${site.ogImage}`,
      applicationCategory: 'SecurityApplication',
      operatingSystem: 'Any (modern web browser)',
      browserRequirements: 'Requires a modern browser with the Web Crypto API. Passkeys require HTTPS or localhost.',
      featureList: [
        'Hybrid encryption: RSA-OAEP (SHA-256) wraps a one-time AES-256-GCM key',
        'Runs in the browser: no backend, no uploads, no API calls',
        'Recipient key fingerprint verification',
        'Authenticated sender metadata (tamper-evident envelopes)',
        'Local vault encrypted with PBKDF2-SHA-256 (600,000 iterations)',
        'Platform passkey approval gate (Windows Hello, Touch ID)',
        'Team public key management with JSON import and export',
        'Key pair backup and restore as a ZIP file',
      ],
      publisher: { '@id': `${siteUrl}/#organization` },
      creator: { '@id': `${siteUrl}/#organization` },
    },
    {
      '@type': 'FAQPage',
      '@id': `${siteUrl}/#faq`,
      mainEntity: FAQS.map(({ q, a }) => ({
        '@type': 'Question',
        name: q,
        acceptedAnswer: { '@type': 'Answer', text: a },
      })),
    },
  ],
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
        />
      </head>
      <body>{children}</body>
    </html>
  )
}
