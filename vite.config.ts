import { defineConfig } from 'vite'
import path from 'node:path'

export default defineConfig({
  base: '/',  // served at the root of https://polygoniac.com

  resolve: {
    alias: {
      '@': path.resolve(process.cwd(), 'src'),
    },
  },

  // Every page of the site: the game list at / and one page per game at /<game>/.
  build: {
    rollupOptions: {
      input: {
        main: path.resolve(process.cwd(), 'index.html'),
        'void-racer': path.resolve(process.cwd(), 'void-racer/index.html'),
      },
    },
  },

  // Online play talks to the relay at /ws; in development it runs separately (npm run relay).
  server: {
    port: 5173,
    open: true,
    proxy: { '/ws': { target: 'ws://localhost:8787', ws: true } },
  },
  preview: {
    proxy: { '/ws': { target: 'ws://localhost:8787', ws: true } },
  },
})
