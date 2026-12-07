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
