import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // Next writes its own upgrade instructions into AGENTS.md unless this is
    // off. AGENTS.md is the rulebook people and their AI assistants follow
    // here, so it is not somewhere a build tool gets to add instructions.
    agentUpgrade: false,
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
