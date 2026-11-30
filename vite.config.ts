import { defineConfig } from 'vite'
import path from 'node:path'

export default defineConfig({
  base: '/',  // served at the root of https://polygoniac.com

  resolve: {
    alias: {
      '@': path.resolve(process.cwd(), 'src'),
    },
  },

  server: {
    port: 5173,
    open: true,
  },
})
