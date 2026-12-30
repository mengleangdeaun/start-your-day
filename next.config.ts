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
  headers: async () => [
    {
      source: "/:path*",
      headers: [
        // Other sites can't show the portal inside their own page; its own file previews still can
        { key: "X-Frame-Options", value: "SAMEORIGIN" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        // Links to other sites don't give away the page address, such as a candidate's test link
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      ],
    },
  ],
}

export default nextConfig

