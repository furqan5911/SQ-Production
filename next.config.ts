import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Contact page was replaced by the site-wide "Get a quote" modal.
  async redirects() {
    return [{ source: "/contact", destination: "/#quote", permanent: true }];
  },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "pub-b15bbd49746c4d96b2482593b2520339.r2.dev",
      },
    ],
  },
};

export default nextConfig;
