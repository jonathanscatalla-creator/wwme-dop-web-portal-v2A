import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'standalone',
  allowedDevOrigins: [
    'ais-dev-7ka7sovho37dkfnsavbcnu-30679614461.asia-east1.run.app',
    'ais-pre-7ka7sovho37dkfnsavbcnu-30679614461.asia-east1.run.app',
    'ais-dev-iazgzs4zagk2tyokhwoogh-30679614461.asia-east1.run.app',
    'ais-pre-iazgzs4zagk2tyokhwoogh-30679614461.asia-east1.run.app',
    '**.run.app',
    '**.googleusercontent.com',
    'localhost',
    '127.0.0.1',
  ],
  /* config options here */
  env: {
    NEXT_PUBLIC_BUILD_ID:
      process.env.VERCEL_GIT_COMMIT_SHA ||
      process.env.NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA ||
      '',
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
