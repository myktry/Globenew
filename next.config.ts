import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    root: __dirname,
    resolveAlias: {
      'three/webgpu': 'three/build/three.webgpu.js',
      'three/tsl': 'three/build/three.webgpu.js',
    },
  },
  // Remove transpilePackages to let Next.js handle these as external modules
  // transpilePackages: ["three", "react-globe.gl", "globe.gl", "three-globe", "three-render-objects"],
  webpack: (config) => {
    config.resolve.alias = {
      ...config.resolve.alias,
      'three/webgpu': 'three/build/three.webgpu.js',
      'three/tsl': 'three/build/three.webgpu.js',
    };
    // Handle better-sqlite3 native module
    config.externals = config.externals || [];
    config.externals.push('better-sqlite3');
    return config;
  },
};

export default nextConfig;
