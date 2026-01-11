/// <reference types="vite/client" />
import { defineConfig, loadEnv } from 'vite'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURL(new URL('./src')),
      '@components': fileURL(new URL('./src/components')),
    },
  },
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },
})

// Load environment variables
export const env = {
  API_BASE_URL: loadEnv('VITE_API_BASE_URL', 'http://localhost:3001/api'),
  APP_TITLE: loadEnv('VITE_APP_TITLE', 'JWT Authentication System'),
}
