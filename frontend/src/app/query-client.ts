import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query'
import '@/shared/errors/query-meta'
import { showErrorToast } from '@/shared/errors/show-error-toast'

/**
 * Global error handling: any failed query/mutation shows its message in a toast.
 * Opt out per query/mutation with `meta: { skipErrorToast: true }`.
 */
export const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error, query) => {
      if (!query.meta?.skipErrorToast) showErrorToast(error)
    },
  }),
  mutationCache: new MutationCache({
    onError: (error, _variables, _context, mutation) => {
      if (!mutation.meta?.skipErrorToast) showErrorToast(error)
    },
  }),
  defaultOptions: {
    queries: { staleTime: 15_000, retry: 1, refetchOnWindowFocus: false },
  },
})
