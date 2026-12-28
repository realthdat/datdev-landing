import type { NextConfig } from "next";

// Trang tĩnh trên Cloudflare: không có máy chủ Next để tối ưu ảnh lúc chạy
const nextConfig: NextConfig = { output: "export", images: { unoptimized: true } };

export default nextConfig;
