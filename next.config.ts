import type { NextConfig } from "next";

const isGitHubPages = process.env.GITHUB_PAGES === "true";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  basePath: isGitHubPages ? "/Real-estate-client-website" : undefined,
  env: {
    NEXT_PUBLIC_BASE_PATH: isGitHubPages ? "/Real-estate-client-website" : "",
  },
  images: {
    loader: "custom",
    loaderFile: "./lib/image-loader.ts",
  },
  experimental: {
    turbopackPluginRuntimeStrategy: "forceWorkerThreads",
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
