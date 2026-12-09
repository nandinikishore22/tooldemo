// Builds the Krypt app and copies the result into public/app, where the homepage shows it.
// The app's source is only read, never changed. Point TOOL_DIR at your copy of the app if it lives elsewhere.
//
//   npm run sync-tool
//   $env:TOOL_DIR = "C:\path\to\krypt-vite"; npm run sync-tool
import { execSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const toolDir = path.resolve(process.env.TOOL_DIR || path.join(root, 'src_zip', 'krypt-vite-master'))
const outDir = path.join(root, 'public', 'app')

if (!existsSync(path.join(toolDir, 'package.json'))) {
  console.error(`Krypt app not found at ${toolDir}. Set TOOL_DIR to the app folder.`)
  process.exit(1)
}
if (!existsSync(path.join(toolDir, 'node_modules'))) {
  console.log('Installing the app dependencies (first run only)...')
  execSync('npm install', { cwd: toolDir, stdio: 'inherit' })
}

console.log(`Building the Krypt app from ${toolDir}`)
execSync(`npx vite build --base=/app/ --outDir "${outDir}" --emptyOutDir`, { cwd: toolDir, stdio: 'inherit' })
console.log(`Done. The app is in ${outDir} and is served at /app/`)
