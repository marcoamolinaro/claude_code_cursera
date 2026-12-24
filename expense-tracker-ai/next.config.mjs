/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // The app serves no optimized images, so keep that endpoint closed.
  images: { unoptimized: true },
};

export default nextConfig;
