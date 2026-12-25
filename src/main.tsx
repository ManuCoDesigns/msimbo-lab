import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from '@tanstack/react-router'
import { registerSW } from 'virtual:pwa-register'
import './index.css'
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
