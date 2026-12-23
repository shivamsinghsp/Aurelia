import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [],
  },
  experimental: {
    optimizePackageImports: ['@react-three/fiber', '@react-three/drei', 'three', 'gsap'],
  },
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
      '*.glsl': {
        loaders: ['asset/source'],
      },
      '*.vs': {
        loaders: ['asset/source'],
      },
      '*.fs': {
        loaders: ['asset/source'],
      },
      '*.vert': {
        loaders: ['asset/source'],
      },
      '*.frag': {
        loaders: ['asset/source'],
      },
    },
  },
  headers: async () => [
    {
      source: '/models/:path*',
      headers: [
        { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
      ],
    },
    {
      source: '/textures/:path*',
      headers: [
        { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
      ],
    },
  ],
};

export default nextConfig;
