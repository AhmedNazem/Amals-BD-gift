import type { NextConfig } from 'next';
const config: NextConfig = {
  devIndicators: false,
  experimental: { globalNotFound: true },
  transpilePackages: ['@amal/shared'],
  async rewrites() {
    if (process.env.NEXT_PUBLIC_STOREFRONT_PREVIEW === '1') return [];
    const api = process.env.API_INTERNAL_URL || 'http://127.0.0.1:4000';
    return [
      { source: '/api/auth/:path*', destination: `${api}/api/auth/:path*` },
      { source: '/api/:path*', destination: `${api}/:path*` },
    ];
  },
  async headers() {
    return [
      {
        source: '/reveals/presets/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
      {
        source: '/:path*',
        headers: [
          { key: 'Referrer-Policy', value: 'same-origin' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
        ],
      },
    ];
  },
};
export default config;
