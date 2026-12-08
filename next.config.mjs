/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  images: { unoptimized: true },
  // Stop Next.js from writing AGENTS.md into the project.
  agentRules: false,
  experimental: { agentUpgrade: false },
}

export default nextConfig
