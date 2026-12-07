import type { NextConfig } from "next";

const basePath = process.env.FORMA_BASE_PATH ?? "/forma-web";
const config: NextConfig = {
  output: "export",
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
  env: { NEXT_PUBLIC_FORMA_BASE_PATH: basePath },
};
export default config;
