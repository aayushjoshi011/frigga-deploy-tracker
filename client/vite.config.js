import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// The dev server forwards /api requests to the Express backend,
// so the frontend can call fetch('/api/...') without CORS or hard-coded ports.
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': 'http://localhost:5001',
    },
  },
})
