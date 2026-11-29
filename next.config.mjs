/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  images: {
    // The source portraits are WebP too: fast cold resizing without AVIF's encoding cost.
    formats: ['image/webp'],
    minimumCacheTTL: 86400,
    deviceSizes: [360, 480, 640, 768, 1024, 1440],
    imageSizes: [64, 96, 160, 256, 320],
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ];
  },
};
export default nextConfig;
