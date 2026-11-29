/** @type {import('next').NextConfig} */
const apiUrl = process.env.API_URL || "http://localhost:5000";

const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ["@offertrust/shared"],
  async rewrites() {
    return [
      {
        source: "/api",
        destination: `${apiUrl}/api`,
      },
      {
        source: "/api/:path*",
        destination: `${apiUrl}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
