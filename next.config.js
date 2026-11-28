/** @type {import('next').NextConfig} */
const FE_ENV = process.env.FE_ENV || 'local';

const apiOrigin = (() => {
  const fallback = {
    local: 'http://localhost:8000',
    staging: 'https://api-staging.reelcraft.app',
    production: 'https://api.reelcraft.app',
  }[FE_ENV];
  try {
    return new URL(process.env.NEXT_PUBLIC_API_URL || fallback).origin;
  } catch {
    return fallback;
  }
})();

// Origins the browser uploads to / plays media from (S3 bucket, CDN). Space separated.
const storageOrigins = process.env.NEXT_PUBLIC_STORAGE_ORIGINS || 'https://*.amazonaws.com';
const dev = process.env.NODE_ENV !== 'production';

const csp = [
  "default-src 'self'",
  `script-src 'self'${dev ? " 'unsafe-eval' 'unsafe-inline'" : " 'unsafe-inline'"}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' blob: data: ${apiOrigin} ${storageOrigins}`,
  `media-src 'self' blob: ${apiOrigin} ${storageOrigins}`,
  `connect-src 'self' ${apiOrigin} ${storageOrigins}${dev ? ' ws:' : ''}`,
  "font-src 'self' data:",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join('; ');

const securityHeaders = [
  { key: 'Content-Security-Policy', value: csp },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=()' },
  { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains; preload' },
  { key: 'X-DNS-Prefetch-Control', value: 'on' },
];

module.exports = {
  reactStrictMode: true,
  poweredByHeader: false,
  output: 'standalone',
  env: { FE_ENV },
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }];
  },
};
