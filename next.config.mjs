/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Lint is available via `npm run lint`; don't let it gate production builds.
  eslint: { ignoreDuringBuilds: true },
};

export default nextConfig;
