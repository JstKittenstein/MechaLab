import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const config: NextConfig = { transpilePackages: ["@repo/db", "@repo/i18n", "@repo/ui"] };
export default createNextIntlPlugin("./src/i18n/request.ts")(config);
