import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // The CV was renamed after the name change; keep old links working.
      { source: '/Dollatham_CV.pdf', destination: '/Chayakrit_CV.pdf', permanent: true },
    ];
  },
};

export default nextConfig;
