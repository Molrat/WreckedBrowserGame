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
  // ws loads the optional native add-ons 'bufferutil' and 'utf-8-validate' inside try/catch. Bundled, a missing
  // add-on becomes an empty module instead of an error, and the first message over 32 bytes crashes the relay.
  // These switches make ws use its own JavaScript versions.
  define: {
    'process.env.WS_NO_BUFFER_UTIL': '"1"',
    'process.env.WS_NO_UTF_8_VALIDATE': '"1"',
  },
});
