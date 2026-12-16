import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // AGENTS.md is the rulebook people and their AI assistants follow here, so
  // it is not somewhere a build tool gets to add instructions. Next writes
  // three separate blocks into it, each with its own switch:
  //   agentRules   — tells agents to read Next's own docs (on by default)
  //   agentUpgrade — upgrade instructions (experimental, below)
  //   agentFeedback — a reporting pass; off unless turned on, leave it off
  // With agentRules off, `next dev` deletes the block it already wrote.
  agentRules: false,
  experimental: {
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
