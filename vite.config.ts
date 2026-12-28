import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  // 使用相对路径，兼容 GitHub Pages 的项目子路径。
  base: './',
  plugins: [react()],
  server: {
    // 允许临时公网测试隧道访问本地开发服务器。
    allowedHosts: true,
  },
  build: {
    // Three.js 场景独立按需加载，压缩后约 237 KB。
    chunkSizeWarningLimit: 950,
  },
})
