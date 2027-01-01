import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig, loadEnv } from 'vite'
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

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const backendOrigin = (
    env.VITE_BACKEND_URL || 'https://dorak-backend-two.vercel.app/api'
  ).replace(/\/api\/?$/, '')

  return {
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
      open: false,
      proxy: {
        '/api': {
          target: backendOrigin,
          changeOrigin: true,
          secure: true,
        },
      },
    },
    preview: {
      port: 4173,
      proxy: {
        '/api': {
          target: backendOrigin,
          changeOrigin: true,
          secure: true,
        },
      },
    },
  }
})
