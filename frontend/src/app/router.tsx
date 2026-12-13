import { createRootRoute, createRoute, createRouter } from '@tanstack/react-router'
import { HealthStatusContainer } from '@/features/health/containers/HealthStatus.container'
import { ThemeColorPickerContainer } from '@/features/theme/containers/ThemeColorPicker.container'
import { AppLayout } from './layouts/AppLayout.component'

const rootRoute = createRootRoute({ component: AppLayout })

const dashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: HealthStatusContainer,
})

const settingsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/settings',
  component: ThemeColorPickerContainer,
})

const routeTree = rootRoute.addChildren([dashboardRoute, settingsRoute])

export const router = createRouter({ routeTree })

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
