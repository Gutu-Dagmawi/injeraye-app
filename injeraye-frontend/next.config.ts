import type { NextConfig } from "next";

/**
 * The API lives on the same host as the pages, under /api, so the session cookie stays first-party. In
 * development Next forwards /api to the backend; in production the reverse proxy in front of both does it.
 */
const apiOrigin = process.env.INJERAYE_API_ORIGIN ?? "http://localhost:8090";

/**
 * Headers for every route. The Content-Security-Policy comes later, with the first screen that needs scripts of
 * its own: it needs a nonce per request.
 *
 * - Referrer-Policy: no-referrer, so an address never leaks to another site.
 * - Permissions-Policy: every browser feature off. A screen that needs one turns it on here, in its own change.
 * - Vary: the page's language comes from Accept-Language, so no cache may hand one language to another person.
 */
const securityHeaders = [
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "no-referrer" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Vary", value: "Accept-Language, Cookie" },
];

const nextConfig: NextConfig = {
  reactCompiler: true,
  poweredByHeader: false,
  output: "standalone",
  turbopack: { root: import.meta.dirname },
  rewrites() {
    return Promise.resolve([{ source: "/api/:path*", destination: `${apiOrigin}/api/:path*` }]);
  },
  headers() {
    return Promise.resolve([{ source: "/:path*", headers: securityHeaders }]);
  },
};

export default nextConfig;
