import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Both switches are what create-next-app turns on for Next.js 16.
  // cacheComponents: pages are prerendered, and data is cached only where
  // the code says so with "use cache".
  cacheComponents: true,
  // partialPrefetching: links preload the static part of a route.
  partialPrefetching: true,
  experimental: {
    serverActions: {
      // The admin forms upload files through Server Actions. The default
      // limit is 1 MB. Uploads are capped at 4 MB in src/lib/uploads.ts, and
      // Vercel itself refuses anything over 4.5 MB.
      bodySizeLimit: "5mb",
    },
  },
};

export default nextConfig;
