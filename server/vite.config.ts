import { defineConfig } from 'vite';

// Builds the relay into one Node file, server/dist/relay.mjs. Only 'ws' stays outside the bundle.
export default defineConfig({
  build: {
    ssr: 'server/src/main.ts',
    outDir: 'server/dist',
    emptyOutDir: true,
    target: 'node20',
    rollupOptions: { output: { entryFileNames: 'relay.mjs' } },
  },
});
