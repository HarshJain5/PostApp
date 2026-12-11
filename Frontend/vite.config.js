import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Dev server proxies API + uploaded images to the Express backend on :8000,
// so the app can use same-origin relative URLs (no CORS issues in dev).
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/postapi': 'http://localhost:8000',
      '/userapi': 'http://localhost:8000',
      '/public': 'http://localhost:8000'
    }
  }
})
