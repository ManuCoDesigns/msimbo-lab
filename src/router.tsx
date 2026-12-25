import { createHashHistory, createRootRoute, createRoute, createRouter, Navigate, Outlet } from '@tanstack/react-router'
import { lazy, Suspense, useEffect, type ReactNode } from 'react'
import { isStaff, useSession } from './lib/session'
import { progress } from './lib/progress'
import { Welcome } from './routes/Welcome'
const LearnHome = lazy(() => import('./routes/LearnHome').then((m) => ({ default: m.LearnHome })))
const CurriculumMap = lazy(() => import('./routes/CurriculumMap').then((m) => ({ default: m.CurriculumMap })))
const SubStrandPage = lazy(() => import('./routes/SubStrandPage').then((m) => ({ default: m.SubStrandPage })))
const Workspace = lazy(() => import('./routes/Workspace').then((m) => ({ default: m.Workspace })))
const ProgressPage = lazy(() => import('./routes/ProgressPage').then((m) => ({ default: m.ProgressPage })))
const TeachDashboard = lazy(() => import('./routes/TeachDashboard').then((m) => ({ default: m.TeachDashboard })))
const TeachLive = lazy(() => import('./routes/TeachLive').then((m) => ({ default: m.TeachLive })))
const TeachCats = lazy(() => import('./routes/TeachCats').then((m) => ({ default: m.TeachCats })))
const TeachCatResults = lazy(() => import('./routes/TeachCats').then((m) => ({ default: m.TeachCatResults })))
const CatPage = lazy(() => import('./routes/CatPage').then((m) => ({ default: m.CatPage })))
const TeachReport = lazy(() => import('./routes/TeachReport').then((m) => ({ default: m.TeachReport })))
import { StaffSetup } from './routes/StaffSetup'
import { NotFound } from './routes/NotFound'

function Root() {
  const { profile } = useSession()
  useEffect(() => {
    if (profile) progress.load(profile.id, profile.mode === 'connected')
    else progress.clear()
  }, [profile])
  return <Outlet />
}

function Loading() {
  return <div className="min-h-dvh grid place-items-center text-ink-3 text-sm">Loading…</div>
}

/** Pages that need someone signed in. Staff-only pages pass `staff`. */
function Guard({ children, staff }: { children: ReactNode; staff?: boolean }) {
  const { profile, loading } = useSession()
  if (loading) return <Loading />
  if (!profile) return <Navigate to="/" />
  if (profile.pendingStaff) return <StaffSetup />
  if (staff && !isStaff(profile)) return <Navigate to="/learn" />
  return <Suspense fallback={<Loading />}>{children}</Suspense>
}

function Home() {
  const { profile, loading } = useSession()
  if (loading) return <Loading />
  if (!profile) return <Welcome />
  if (profile.pendingStaff) return <StaffSetup />
  return <Navigate to={isStaff(profile) ? '/teach' : '/learn'} />
}

const rootRoute = createRootRoute({ component: Root, notFoundComponent: NotFound })

const routes = [
  createRoute({ getParentRoute: () => rootRoute, path: '/', component: Home }),
  createRoute({ getParentRoute: () => rootRoute, path: '/learn', component: () => <Guard><LearnHome /></Guard> }),
  createRoute({ getParentRoute: () => rootRoute, path: '/learn/map', component: () => <Guard><CurriculumMap /></Guard> }),
  createRoute({ getParentRoute: () => rootRoute, path: '/learn/s/$sub', component: () => <Guard><SubStrandPage /></Guard> }),
  createRoute({ getParentRoute: () => rootRoute, path: '/learn/x/$code', component: () => <Guard><Workspace /></Guard> }),
  createRoute({ getParentRoute: () => rootRoute, path: '/progress', component: () => <Guard><ProgressPage /></Guard> }),
  createRoute({ getParentRoute: () => rootRoute, path: '/teach', component: () => <Guard staff><TeachDashboard /></Guard> }),
  createRoute({ getParentRoute: () => rootRoute, path: '/teach/report', component: () => <Guard staff><TeachReport /></Guard> }),
  createRoute({ getParentRoute: () => rootRoute, path: '/teach/live', component: () => <Guard staff><TeachLive /></Guard> }),
  createRoute({ getParentRoute: () => rootRoute, path: '/teach/cats', component: () => <Guard staff><TeachCats /></Guard> }),
  createRoute({ getParentRoute: () => rootRoute, path: '/teach/cats/$id', component: () => <Guard staff><TeachCatResults /></Guard> }),
  createRoute({ getParentRoute: () => rootRoute, path: '/cat/$id', component: () => <Guard><CatPage /></Guard> }),
]

export const router = createRouter({
  routeTree: rootRoute.addChildren(routes),
  defaultPreload: 'intent',
  scrollRestoration: true,
  // Preview builds use #/routes so they work when served from a sub-path.
  history: import.meta.env.VITE_ROUTER === 'hash' ? createHashHistory() : undefined,
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
