import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

export default defineConfig({
  plugins: [
    vue(),
    vueDevTools()
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  server: {
    port: 5176, // 前端运行端口（与后端跨域配置一致）
    proxy: {
      // 统一代理后端API
      '/api': {
        target: 'http://localhost:8082', // 后端服务地址
        changeOrigin: true, // 解决跨域问题
        // 保留/api前缀，与后端控制器@RequestMapping一致
        rewrite: (path) => path,
        // 增强代理配置，支持视频断点续传和文件上传
        configure: (proxy) => {
          proxy.on('proxyReq', (proxyReq) => {
            // 支持断点续传的请求头
            proxyReq.setHeader('Accept-Ranges', 'bytes');
          });
          proxy.on('proxyRes', (proxyRes) => {
            // 允许前端获取响应头，支持大文件处理
            proxyRes.headers['Access-Control-Expose-Headers'] = 'Content-Range, Accept-Ranges, Content-Length, Content-Disposition';
          });
        }
      },
      // 代理/demo前缀的请求
      '/demo': {
        target: 'http://localhost:8082', // 后端服务地址
        changeOrigin: true, // 解决跨域问题
        // 重写路径，添加/api前缀
        rewrite: (path) => `/api${path}`,
        // 增强代理配置，支持视频断点续传和文件上传
        configure: (proxy) => {
          proxy.on('proxyReq', (proxyReq) => {
            // 支持断点续传的请求头
            proxyReq.setHeader('Accept-Ranges', 'bytes');
          });
          proxy.on('proxyRes', (proxyRes) => {
            // 允许前端获取响应头，支持大文件处理
            proxyRes.headers['Access-Control-Expose-Headers'] = 'Content-Range, Accept-Ranges, Content-Length, Content-Disposition';
          });
        }
      }
    }
  }
})