/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Product thumbnails/previews are seller-provided URLs stored via
    // the API contract; allow optimizing remote http(s) images.
    remotePatterns: [
      { protocol: "https", hostname: "**" },
      { protocol: "http", hostname: "**" },
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
