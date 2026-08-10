import type { NextConfig } from "next"

const cwd = process.cwd()
const normalizedRoot = cwd.charAt(0).toUpperCase() + cwd.slice(1)

const nextConfig: NextConfig = {
  turbopack: {
    root: normalizedRoot,
  },
  experimental: {
    serverActions: {
      bodySizeLimit: "10mb",
    },
  },
}

export default nextConfig

