import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

/** Prevents Vercel from hanging if Node keeps the process alive after Vite finishes. */
function forceExitAfterBuild() {
  return {
    name: 'force-exit-after-build',
    apply: 'build',
    closeBundle() {
      setTimeout(() => process.exit(0), 0)
    },
  }
}

export default defineConfig({
  plugins: [react(), forceExitAfterBuild()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  build: {
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          charts: ['recharts'],
          icons: ['lucide-react'],
        },
      },
    },
  },
  server: {
    port: 5174,
    open: true,
    proxy: {
      '/api': {
        target: 'https://dorak-backend.vercel.app',
        changeOrigin: true,
        secure: true,
      },
    },
  },
  preview: {
    port: 4173,
    proxy: {
      '/api': {
        target: 'https://dorak-backend.vercel.app',
        changeOrigin: true,
        secure: true,
      },
    },
  },
})
