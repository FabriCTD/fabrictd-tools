import { defineConfig } from 'astro/config';
import { AstroPWAIntegration as AstroPWA } from '@vite-pwa/astro';

export default defineConfig({
  site: 'https://fabrictd.com',
  trailingSlash: 'never',
  build: { format: 'file' },
  vite: {
    // jSquash loads its .wasm relative to the module; pre-bundling breaks that.
    optimizeDeps: { exclude: ['@jsquash/avif', '@jsquash/jpeg', '@jsquash/jxl', '@jsquash/png', '@jsquash/oxipng', '@jsquash/webp', '@jsquash/resize'] },
    worker: { format: 'es' },
  },
  integrations: [
    AstroPWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg'],
      manifest: {
        name: 'FabriCTD',
        short_name: 'FabriCTD',
        description: 'Free tools that run in your browser.',
        theme_color: '#0c0c0d',
        background_color: '#0c0c0d',
        display: 'standalone',
        start_url: '/',
        icons: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      generateSW: {
        navigateFallback: null,
        globPatterns: ['**/*.{html,js,css,svg,png,woff2,webmanifest}'],
        globIgnores: ['**/heic-to*'],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        // Heavy codecs aren't precached: they're cached the first time a tool uses them.
        runtimeCaching: [{ urlPattern: /(\.wasm|heic-to[^/]*\.js)$/, handler: 'CacheFirst', options: { cacheName: 'wasm', expiration: { maxEntries: 40 } } }],
      },
    }),
  ],
});
