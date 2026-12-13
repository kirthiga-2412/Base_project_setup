import { Notifications } from '@mantine/notifications'
import { QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from '@tanstack/react-router'
import { ThemeColorProvider } from '@/shared/theme/ThemeColorProvider'
import { queryClient } from './query-client'
import { router } from './router'

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeColorProvider>
        <Notifications />
        <RouterProvider router={router} />
      </ThemeColorProvider>
    </QueryClientProvider>
  )
}
