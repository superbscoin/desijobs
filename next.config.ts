import type { NextConfig } from "next";
import withPWAInit from "@ducanh2912/next-pwa";

const withPWA = withPWAInit({
  dest: "public",
  disable: process.env.NODE_ENV === "development",
  register: true,
});

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: '/jobs/in-:city',
        destination: '/jobs/city/:city',
      },
      {
        source: '/jobs/in-:city/:industry',
        destination: '/jobs/city/:city/:industry',
      },
      {
        source: '/jobs/:role-jobs',
        destination: '/jobs/role/:role',
      }
    ]
  }
};

export default withPWA(nextConfig);
