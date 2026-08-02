import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  images: {
    domains: ['lostarkcodex.com', 'cdn-lostark.game.onstove.com'],
  },
};

export default nextConfig;
