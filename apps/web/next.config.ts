import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  transpilePackages: ["@workspace/ui", "@workspace/logger", "@workspace/env"],
  serverExternalPackages: ["pino", "pino-pretty"],
}

export default nextConfig
