import { useQuery } from '@tanstack/react-query'
import { healthApi } from '@/sdk'

export const healthKeys = {
  all: ['health'] as const,
  status: () => [...healthKeys.all, 'status'] as const,
}

// The backend answers 503 *with* a body saying which dependency is down, so treat it as data.
const acceptUnhealthy = (status: number) => status < 400 || status === 503

/** Calls the backend and hands the response to the container. Failures are toasted by the global handler. */
export const useHealthQuery = () =>
  useQuery({
    queryKey: healthKeys.status(),
    queryFn: async ({ signal }) =>
      (await healthApi.getHealth({ signal, validateStatus: acceptUnhealthy })).data,
    refetchInterval: 30_000,
  })
