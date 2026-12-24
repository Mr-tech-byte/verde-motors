/**
 * GitHub Pages serves project sites from a sub-path
 * (https://<user>.github.io/<repo>/), so CI builds with
 * NEXT_PUBLIC_BASE_PATH=/verde-motors. Local dev/build stays at the root.
 *
 * @type {import('next').NextConfig}
 */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

const nextConfig = {
  // Emit a fully static site into `out/` so it can be hosted on GitHub Pages.
  output: "export",
  basePath,
  // Static hosts have no Next.js image optimizer; the project is all inline SVG.
  images: { unoptimized: true },
  reactStrictMode: true,
  experimental: {
    optimizePackageImports: ["framer-motion"],
  },
};

export default nextConfig;
