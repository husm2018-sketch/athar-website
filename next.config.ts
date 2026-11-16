import type { NextConfig } from "next";

const config: NextConfig = {
  agentRules: false,
  output: "export",
  trailingSlash: true,
  basePath: process.env.ATHAR_BASE_PATH ?? "",
  env: { NEXT_PUBLIC_ATHAR_BASE_PATH: process.env.ATHAR_BASE_PATH ?? "" },
  images: { unoptimized: true },
};

export default config;
