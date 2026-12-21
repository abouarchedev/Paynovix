import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => ({
  base: mode === 'github-pages' ? '/Paynovix/' : '/',
  plugins: [react()],
  server: {
    port: 3000,
    strictPort: true,
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (
            /[\\/]node_modules[\\/](recharts|victory-vendor|d3-[^\\/]+|decimal\.js-light)[\\/]/.test(
              id,
            )
          )
            return 'graphiques'
        },
      },
    },
  },
}))
