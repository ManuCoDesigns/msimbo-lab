import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from '@tanstack/react-router'
import { registerSW } from 'virtual:pwa-register'
import './index.css'

// Free Netlify projects show a "Powered by Netlify" badge in the bottom-right corner.
// Leave room for it so it never covers the bottom navigation or page content.
if (location.hostname.endsWith('.netlify.app')) document.documentElement.classList.add('host-badge')
import { SessionProvider } from './lib/session'
import { router } from './router'

if (import.meta.env.VITE_ROUTER !== 'hash') registerSW({ immediate: true })

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SessionProvider>
      <RouterProvider router={router} />
    </SessionProvider>
  </StrictMode>,
)
