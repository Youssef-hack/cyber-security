import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // تصدير ثابت كامل — الناتج في مجلد out/ جاهز للرفع على
  // Cloudflare Pages / GitHub Pages / Netlify / أي استضافة ملفات ثابتة
  output: "export",
  images: { unoptimized: true },
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
};

export default nextConfig;
