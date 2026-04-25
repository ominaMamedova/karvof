import type { NextConfig } from "next";
import dns from "node:dns";

// Fix for Next.js 15+ undici fetch timeout issues on Windows with IPv6
dns.setDefaultResultOrder("ipv4first");

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'dev-api.karvo.uz', pathname: '/**' },
      { protocol: 'https', hostname: 'via.placeholder.com', pathname: '/**' },
    ],
  },
};

export default nextConfig;
