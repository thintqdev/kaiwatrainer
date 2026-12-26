import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  // Xuất /day/1/index.html để mở được trên mọi static host.
  trailingSlash: true,
  // Ẩn nút của Next.js vì nó đè lên nút chấm thẻ trên điện thoại.
  devIndicators: false,
  // Không để `next dev` tự tạo hoặc sửa AGENTS.md.
  agentRules: false,
  experimental: { agentUpgrade: false },
  turbopack: {
    // Thư mục cha có package-lock.json riêng nên phải chỉ rõ gốc project.
    root: __dirname,
    rules: { "*.css": { loaders: ["@tailwindcss/turbopack"] } },
  },
};

export default nextConfig;
