import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  // Cloudflare Pages deployment with serverless functions for API routes
}

export default nextConfig
