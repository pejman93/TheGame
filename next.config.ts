import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  eslint: { ignoreDuringBuilds: true },
  webpack(config) {
    // The face finder's bundled TensorFlow has a Node-only `require` that never runs in the browser.
    config.ignoreWarnings = [
      ...(config.ignoreWarnings ?? []),
      { module: /@vladmandic[\\/]face-api/, message: /Critical dependency/ },
    ];
    return config;
  },
};

export default nextConfig;
