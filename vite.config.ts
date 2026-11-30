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

  server: {
    port: 5173,
    open: true,
  },
})
