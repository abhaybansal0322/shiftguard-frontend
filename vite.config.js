import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  // The backend's .env file, so both agree on which day is today. Only names that start with envPrefix reach the
  // browser, so this must never match a password or key.
  envDir: '..',
  envPrefix: 'APP_TIME_ZONE',
  server: {
    proxy: {
      '/api': 'http://127.0.0.1:8080',
    },
  },
})
