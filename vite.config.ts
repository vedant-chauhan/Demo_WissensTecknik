import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'
import { seoPages } from './scripts/seo.mjs'

const alias = { '@': fileURLToPath(new URL('./src', import.meta.url)) }
const root = fileURLToPath(new URL('.', import.meta.url))

// VITE_BASE lets the same app build for a root domain (default "/")
// or for any sub-path / static file host ("./", paired with VITE_ROUTER=hash).
export default defineConfig({
  base: process.env.VITE_BASE ?? '/',
  // program pages with their own link previews only make sense with real paths (not hash routing)
  plugins: [react(), seoPages({ root, alias, enabled: process.env.VITE_ROUTER !== 'hash' })],
  resolve: { alias },
  build: {
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          motion: ['framer-motion'],
          gsap: ['gsap', 'lenis'],
          physics: ['matter-js'],
        },
      },
    },
  },
})
