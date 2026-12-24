import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Static export: plain files on DigitalOcean's free static hosting.
  // The contact form is handled by functions/packages/api/contact.
  output: "export",
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
