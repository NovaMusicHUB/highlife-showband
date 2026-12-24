import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // The site serves plain <img> files from /public and never uses next/image,
    // so the /_next/image resize endpoint stays off (less attack surface).
    unoptimized: true,
  },
};

export default nextConfig;
