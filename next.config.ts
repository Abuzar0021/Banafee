import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

/**
 * Security headers.
 * script-src includes Google Translate hosts so the optional
 * "translate this site" feature keeps working; everything else is locked
 * to same-origin. 'unsafe-inline' is required by Next.js hydration scripts
 * and the Google Translate widget.
 *
 * 'unsafe-eval' is added ONLY in development: Next.js's dev-mode hot-reload
 * runtime (react-refresh) evaluates code via eval() to patch modules live.
 * Without it here, the CSP silently blocks the entire client bundle from
 * running in `next dev` — React never hydrates, so nothing on the page
 * (including the preloader) ever becomes interactive. Production builds
 * don't need or get 'unsafe-eval'.
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' ${isDev ? "'unsafe-eval' " : ""}https://translate.google.com https://translate.googleapis.com https://translate-pa.googleapis.com`,
  "style-src 'self' 'unsafe-inline' https://www.gstatic.com https://fonts.googleapis.com",
  "img-src 'self' data: blob: https://fonts.gstatic.com https://www.gstatic.com https://translate.googleapis.com https://translate.google.com https://www.google.com",
  "font-src 'self' data: https://fonts.gstatic.com",
  `connect-src 'self' https://translate.googleapis.com https://translate-pa.googleapis.com https://translate.google.com${isDev ? " ws:" : ""}`,
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=()",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains",
  },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  images: {
    formats: ["image/avif", "image/webp"],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
