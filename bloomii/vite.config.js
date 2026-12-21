import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

/* ============================================================================
   Vite config
   - React plugin for JSX + fast refresh
   - /api and /images are proxied to the Express API (npm run api) in development
   - set VITE_API_BASE_URL in .env to point the app at another API instead
   ========================================================================== */
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': { target: 'http://localhost:4000', changeOrigin: true },
      '/images': { target: 'http://localhost:4000', changeOrigin: true },
    },
  },
})
