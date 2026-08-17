/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "i.ytimg.com" },
      { protocol: "https", hostname: "img.youtube.com" },
    ],
  },
  async rewrites() {
    // Only proxy to the local FastAPI dev server when running `next dev`.
    // In production (Vercel), /api/* is handled by the Python serverless
    // function directly via vercel.json's rewrite — this rewrite must NOT
    // apply there, or it'll try to hit a nonexistent localhost:8000.
    if (process.env.NODE_ENV === "production") {
      return [];
    }
    return [
      {
        source: "/api/:path*",
        destination: "http://localhost:8000/api/:path*",
      },
    ];
  },
};

module.exports = nextConfig;