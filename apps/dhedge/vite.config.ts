/// <reference types="vitest" />
import { NodeGlobalsPolyfillPlugin } from '@esbuild-plugins/node-globals-polyfill';
import react from '@vitejs/plugin-react';
import rollupNodePolyFill from 'rollup-plugin-node-polyfills';
import { defineConfig } from 'vite';
import svgr from 'vite-plugin-svgr';
import viteTsConfigPaths from 'vite-tsconfig-paths';

export default defineConfig({
  cacheDir: '../../node_modules/.vite/dhedge',

  server: {
    port: 4200,
    host: 'localhost',
    fs: {
      strict: false,
    },
  },

  preview: {
    port: 4300,
    host: 'localhost',
  },

  define: {
    // Named one by one: the build env also holds secrets, such as NX_CLOUD_ACCESS_TOKEN
    'process.env': Object.fromEntries(
      [
        'NODE_ENV',
        'NX_ALCHEMY_MAIN_API_KEY',
        'NX_WALLET_CONNECT_PROJECT_ID',
      ].map((key) => [key, process.env[key]]),
    ),
  },

  optimizeDeps: {
    esbuildOptions: {
      define: {
        global: 'globalThis',
      },
      plugins: [
        NodeGlobalsPolyfillPlugin({
          process: true,
          buffer: true,
        }),
      ],
    },
  },

  build: {
    chunkSizeWarningLimit: 2500,
    rollupOptions: {
      plugins: [rollupNodePolyFill()],
    },
  },

  plugins: [
    svgr(),
    react(),
    viteTsConfigPaths({
      root: '../../',
      projects: ['tsconfig.base.json'],
    }),
  ],
});
