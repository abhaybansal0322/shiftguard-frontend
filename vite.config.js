import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => ({
  plugins: [react()],
  // Only names that start with envPrefix reach the browser, so this must never match a password or key
  envPrefix: 'APP_TIME_ZONE',
  server: {
    proxy: {
      '/api': loadEnv(mode, process.cwd(), 'BACKEND_URL').BACKEND_URL || 'http://127.0.0.1:8080',
    },
  },
}))
