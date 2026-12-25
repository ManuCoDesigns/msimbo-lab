import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'
import { defineConfig } from 'vite'
import { readFileSync } from 'node:fs'

const pyodideVersion = JSON.parse(readFileSync(new URL('./node_modules/pyodide/package.json', import.meta.url), 'utf8')).version

// VITE_ROUTER=hash builds a self-contained preview (relative paths, hash routes, no service worker)
// for hosts that serve one page from a sub-path. Normal deploys use the default build.
const preview = process.env.VITE_ROUTER === 'hash'

export default defineConfig({
  base: preview ? './' : '/',
  define: { __PYODIDE_VERSION__: JSON.stringify(pyodideVersion) },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      disable: preview,
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'icons/*.png'],
      manifest: {
        name: 'Msimbo Lab',
        short_name: 'Msimbo',
        description: 'Python coding lab for Grade 10 and 11 Computer Science, mapped to the KICD curriculum.',
        theme_color: '#F6F8FC',
        background_color: '#F6F8FC',
        display: 'standalone',
        start_url: '/',
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        globIgnores: ['pyodide/**'],
        navigateFallback: '/index.html',
        // Server routes such as /api/grade must reach Netlify, not the cached app page.
        navigateFallbackDenylist: [/^\/api\//],
        runtimeCaching: [
          {
            // Python runtime: cached on first use, then works with no internet.
            urlPattern: ({ url }) => url.pathname.startsWith('/pyodide/'),
            handler: 'CacheFirst',
            options: { cacheName: 'pyodide-runtime', expiration: { maxEntries: 20 } },
          },
        ],
      },
    }),
  ],
  worker: { format: 'es' },
  build: { target: 'es2022', chunkSizeWarningLimit: 900 },
})
