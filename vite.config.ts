import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'fs'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: '192.168.1.253',
    port: 5173,
    https: {
      key: fs.readFileSync(path.resolve(__dirname, 'certs/key.pem')),
      cert: fs.readFileSync(path.resolve(__dirname, 'certs/cert.pem')),
    },
    proxy: {
      '/api': {
        target: 'http://192.168.1.26:8000',
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/api/, '/api')
      },
      '/ipcamera': {
        target: 'http://192.168.0.10',
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/ipcamera/, '')
      },
      '/api/photos': {
        target: 'http://localhost:3001',
        changeOrigin: true,
        secure: false
      }
    }
  },
})
