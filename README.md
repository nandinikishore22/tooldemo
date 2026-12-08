# Krypt website

Single-page product site for Krypt, Dotix's browser-only secret sharing tool. Built with Next.js (static export), Tailwind CSS and plain JavaScript.

The site explains what the tool does, how it secures data and who it is for, and includes a working demo of the encrypt and decrypt flow.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Build

```bash
npm run build
```

The static site is written to `out/` and can be hosted on any static host (Vercel, Netlify, S3, Nginx).

## Settings

Both are optional and read at build time.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Live domain, used for canonical URL, Open Graph image, sitemap and structured data. On Vercel the production domain is used automatically. Falls back to `http://localhost:3000`. |
| `NEXT_PUBLIC_TOOL_URL` | Link to the hosted Krypt app. When set, the header, hero and demo show an "Open the app" button. When empty, buttons point to the demo. |

## Project layout

| Path | Contents |
| --- | --- |
| `app/page.jsx` | Page content and sections |
| `app/Demo.jsx` | Interactive demo (Key, Share, Encrypt, Decrypt, Open file) |
| `app/demo-crypto.js` | Demo encryption. Uses the same algorithms and file format as the Krypt app |
| `app/layout.jsx` | Metadata, Open Graph, Twitter card and JSON-LD |
| `app/site.js` | Site name, description, domain and app link |
| `app/robots.js`, `app/sitemap.js` | robots.txt and sitemap.xml |
| `public/` | favicon.ico, favicon.svg, app icons, og-image.png, web manifest |

## Notes

- **Content source.** Feature and security details are taken from the Krypt app's source code. Where the app's README or flow.md differ from the code, the code was followed (for example, the encrypted file is `secret.encrypted.txt`, and there is no sender name field).
- **Demo compatibility.** Files encrypted in the demo can be decrypted by the Krypt app's crypto code and the other way round. The demo creates a temporary key pair in the browser tab, so its files can only be opened in that tab before it is closed or refreshed. Nothing is sent to a server.
- **Node version.** Node 20.19+ or 22+ is recommended. On older Node 20 releases, the `magic-string` override in `package.json` keeps the Tailwind build working. It can be removed after upgrading Node.
