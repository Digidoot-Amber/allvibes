import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // Records that this app was last updated by Next's own security upgrade.
    agentUpgrade: "security",
  },
  // The dev badge defaults to bottom-left, where it sits on top of the
  // world's "?" button. Move it out of the way while developing.
  devIndicators: {
    position: "bottom-right",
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
