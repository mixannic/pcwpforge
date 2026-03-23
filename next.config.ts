import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Uncomment 'output: "standalone"' for production deployment
  // output: "standalone",

  // Allow cross-origin requests in development (for local network access)
  allowedDevOrigins: [
    'localhost',
    '127.0.0.1',
    '192.168.1.45',
    '192.168.0.0/16',
    '10.0.0.0/8',
    '83.239.97.242',
  ],

  // Image optimization settings
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
    // Allowed image qualities
    qualities: [70, 75, 80, 90, 100],
    // For local development, disable image optimization for faster builds
    unoptimized: process.env.NODE_ENV === 'development',
  },

  // TypeScript settings
  typescript: {
    ignoreBuildErrors: true,
  },

  // React settings
  reactStrictMode: false,

  // Experimental features
  experimental: {
    // Enable for better performance
    optimizePackageImports: ['lucide-react', 'framer-motion'],
  },
};

export default nextConfig;
