import type { NextConfig } from "next";

// Security headers sent with every response. The CSP is intentionally
// limited to directives that don't break Next.js inline scripts; tightening
// script-src needs nonces (see node_modules/next/dist/docs, "Content Security Policy").
const securityHeaders = [
  {
    key: "Content-Security-Policy",
    value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'",
  },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
  ...(process.env.NODE_ENV === "production"
    ? [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" }]
    : []),
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  // Database drivers load native/wasm files at runtime: keep them out of the bundle.
  serverExternalPackages: ["@electric-sql/pglite", "postgres"],
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

// GitHub Pages preview: PAGES_PREVIEW=1 is set only by
// .github/workflows/pages-preview.yml, after scripts/pages-preview/prepare.mjs
// has removed the server-only parts. It builds plain HTML files served from
// /<repo-name>. It has no effect on the real site.
if (process.env.PAGES_PREVIEW === "1") {
  Object.assign(nextConfig, {
    output: "export",
    basePath: process.env.NEXT_PUBLIC_BASE_PATH ?? "",
    trailingSlash: true,
    // Static exports don't support Cache Components or Partial Prefetching yet.
    cacheComponents: false,
    partialPrefetching: false,
    // Static hosts can't resize images; the loader also adds the /<repo-name> prefix.
    images: { loader: "custom", loaderFile: "./scripts/pages-preview/image-loader.ts" },
  } satisfies NextConfig);
  // Static exports can't send response headers.
  delete nextConfig.headers;
}

export default nextConfig;
