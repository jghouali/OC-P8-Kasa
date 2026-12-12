import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: false,
    serverActions: {
      bodySizeLimit: "11mb",
    },
    proxyClientMaxBodySize: "11mb",
  },
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    formats: ["image/avif", "image/webp"],
    dangerouslyAllowLocalIP: true,
    remotePatterns: [
      new URL("https://s3-eu-west-1.amazonaws.com/course.oc-static.com/projects/front-end-kasa-project/**"),
      new URL("http://localhost:3001/uploads/**")
    ],
  },
};

export default nextConfig;
