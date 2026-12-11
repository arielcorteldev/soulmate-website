import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // DEV ONLY. Next 16 blocks dev-server requests from any host except
  // localhost. A phone on the Wi-Fi opens the site via the Mac's LAN IP
  // (e.g. 192.168.254.99:3000), so without this the page's HTML loads but
  // React never hydrates: no JavaScript runs, so no animations on the phone.
  // `*` matches one part of the address, so this covers any 192.168.x.x IP
  // the router hands out. Has no effect on the production build.
  allowedDevOrigins: ["192.168.*.*"],
  partialPrefetching: true,
  images: {
    // Which formats next/image may convert the photos to. The browser says
    // what it supports in its `Accept` header, and Next picks the FIRST
    // match in this list:
    //
    //   iPhone (iOS 16+), modern Chrome/Firefox → AVIF  (~20% smaller than WebP)
    //   older browsers                          → WebP  (the old default)
    //   neither                                 → the original JPEG
    //
    // With ~100 photos, 20% smaller adds up on mobile data. The cost:
    // AVIF is slower to ENCODE, so the very first request for each photo
    // (at each size) takes longer; after that it's served from the cache.
    // So after each deploy, scroll the whole site once yourself before
    // sending her the link, and she gets the cached, fast versions.
    formats: ["image/avif", "image/webp"],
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

export default nextConfig;
