/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ["@offertrust/shared"],
  async rewrites() {
    return [
      {
        source: "/api",
        destination: "http://localhost:5000/api",
      },
      {
        source: "/api/:path*",
        destination: "http://localhost:5000/api/:path*",
      },
    ];
  },
};

export default nextConfig;
