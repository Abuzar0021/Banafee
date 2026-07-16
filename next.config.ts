import type { NextConfig } from "next";

/**
 * Security headers.
 * script-src includes Google Translate hosts so the optional
 * "translate this site" feature keeps working; everything else is locked
 * to same-origin. 'unsafe-inline' is required by Next.js hydration scripts
 * and the Google Translate widget. 'unsafe-eval' is added only in
 * development, where Next.js's webpack HMR/Fast Refresh runtime relies on
 * eval() — without it the dev bundle throws a CSP violation, hydration
 * never finishes, and client effects (e.g. the preloader) never run.
 */
const isDev = process.env.NODE_ENV !== "production";
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} https://translate.google.com https://translate.googleapis.com https://translate-pa.googleapis.com`,
  "style-src 'self' 'unsafe-inline' https://www.gstatic.com https://fonts.googleapis.com",
  "img-src 'self' data: blob: https://fonts.gstatic.com https://www.gstatic.com https://translate.googleapis.com https://translate.google.com https://www.google.com",
  "font-src 'self' data: https://fonts.gstatic.com",
  "connect-src 'self' https://translate.googleapis.com https://translate-pa.googleapis.com https://translate.google.com",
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
