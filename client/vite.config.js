import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import path from 'path'
import { fileURLToPath } from 'url'
import { visualizer } from 'rollup-plugin-visualizer'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

export default defineConfig(({ command }) => ({
  plugins: [
    react(),
    tailwindcss(),
    // Bundle analyzer only runs on `npm run build` — running it in dev
    // added seconds to every server start and re-wrote bundle-analysis.html.
    ...(command === 'build'
      ? [visualizer({ open: false, gzipSize: true, brotliSize: true, filename: 'bundle-analysis.html' })]
      : []),
  ],
  optimizeDeps: {
    // Pre-bundle heavy deps once so Vite doesn't re-optimize mid-session.
    // NOTE: do NOT list react/react-dom here — Vite must keep a single
    // shared React instance or hooks crash with "Should have a queue".
    include: [
      'react-router-dom', 'framer-motion',
      'lucide-react', 'qrcode',
      'three', '@react-three/fiber', '@react-three/drei',
      'recharts', 'qrcode-generator',
    ],
  },
  build: {
    chunkSizeWarningLimit: 2000,
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
    // Prevent duplicate React instances — the #1 cause of
    // "Should have a queue / invalid hook call" crashes.
    dedupe: ['react', 'react-dom', 'react-router-dom', 'framer-motion'],
  },
  server: {
    host: true,
    port: 5173,
    hmr: {
      host: 'localhost',
      clientPort: 5173,
    },
    proxy: {
      '/api': {
        target: 'http://localhost:4000',
        changeOrigin: true,
        secure: false,
        // Forward cookies from the API server back to the browser.
        // Without this, the refresh token cookie set by the API on
        // localhost:4000 would not be visible through the Vite proxy.
        cookieDomainRewrite: { 'localhost': 'localhost' },
        configure: (proxy) => {
          // Strip SameSite=Lax and Secure flags from cookies so they
          // work through the cross-port Vite proxy in development.
          proxy.on('proxyRes', (proxyRes) => {
            const setCookie = proxyRes.headers['set-cookie']
            if (setCookie) {
              proxyRes.headers['set-cookie'] = setCookie.map((cookie) =>
                cookie
                  .replace(/;\s*SameSite=\w+/gi, '')
                  .replace(/;\s*Secure/gi, '')
              )
            }
          })
        },
      },
      '/images': {
        target: 'http://localhost:4000',
        changeOrigin: true,
        secure: false,
      },
      '/uploads': {
        target: 'http://localhost:4000',
        changeOrigin: true,
        secure: false,
      },
    },
    watch: {
      ignored: ['**/node_modules/**', '**/storage/**', '**/vendor/**', '**/bundle-analysis.html'],
    },
  },
}))
