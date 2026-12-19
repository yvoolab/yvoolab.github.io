import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Static export for GitHub Pages. Repo is a user page (yvoolab.github.io),
  // served from the domain root, so no basePath is needed.
  output: "export",
  // Emit out/tools/index.html rather than out/tools.html, so /tools/ resolves
  // on GitHub Pages' plain static file server.
  trailingSlash: true,
  // unzipper>=0.12.5 (Zip Slip fix, via exceljs) requires an optional S3 client in a code path
  // this site never uses (exceljs stream reader). Stub it so the prerender bundle resolves.
  webpack: (config) => {
    config.resolve.alias = { ...config.resolve.alias, "@aws-sdk/client-s3": false };
    return config;
  },
};

export default nextConfig;
