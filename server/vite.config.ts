import { defineConfig } from 'vite';

// Builds the relay into one self-contained Node file, server/dist/relay.mjs, with 'ws' bundled in:
// the server runs it on a plain node image without installing anything.
export default defineConfig({
  build: {
    ssr: 'server/src/main.ts',
    outDir: 'server/dist',
    emptyOutDir: true,
    target: 'node20',
    rollupOptions: { output: { entryFileNames: 'relay.mjs' } },
  },
  ssr: { noExternal: true },
});
