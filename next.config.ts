import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'export',
  images: {
    unoptimized: true,
  },
  // Note: This disables server-side features for static export
  // Authentication will need to be handled client-side only
};

export default nextConfig;
