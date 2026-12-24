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
  // Assignment-required Buyer Purchases URL → the existing Buyer
  // Orders implementation (no duplicated page or logic).
  async redirects() {
    return [
      {
        source: "/dashboard/buyer/purchases",
        destination: "/dashboard/buyer/orders",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
