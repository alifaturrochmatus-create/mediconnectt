import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/m4': { target: 'http://localhost:8004', rewrite: (path) => path.replace(/^\/m4/, '') },
      '/m1': { target: 'http://localhost:8001', rewrite: (path) => path.replace(/^\/m1/, '') },
      '/m2': { target: 'http://localhost:8002', rewrite: (path) => path.replace(/^\/m2/, '') },
      '/m3': { target: 'http://localhost:8003', rewrite: (path) => path.replace(/^\/m3/, '') },
    }
  }
})
