import type { NextConfig } from "next"

const cwd = process.cwd()
const normalizedRoot = cwd.charAt(0).toUpperCase() + cwd.slice(1)

const nextConfig: NextConfig = {
  turbopack: {
    root: normalizedRoot,
  },
  experimental: {
    // A 10 MB CV plus the rest of the application form
    serverActions: {
      bodySizeLimit: "12mb",
    },
    proxyClientMaxBodySize: "12mb",
  },
}

export default nextConfig

