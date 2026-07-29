import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  // Allow loading images/videos from backend
  images: {
    remotePatterns: [
      {
        protocol: "http",
        hostname: "localhost",
        port: "5000",
      },
    ],
  },
};

export default nextConfig;
