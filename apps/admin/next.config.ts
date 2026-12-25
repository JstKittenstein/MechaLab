import type { NextConfig } from "next";

const config: NextConfig = {
  transpilePackages: ["@repo/db"],
  headers: async () => [
    { source: "/:path*", headers: [
      { key: "X-Robots-Tag", value: "noindex, nofollow" },
      { key: "X-Frame-Options", value: "DENY" },
    ] },
  ],
};
export default config;
