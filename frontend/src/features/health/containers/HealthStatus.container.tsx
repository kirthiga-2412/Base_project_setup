import { HEALTH } from '@/shared/constants'
import { useHealthQuery } from '../api/health.api'
import { HealthStatusCard } from '../components/HealthStatusCard.component'
import type { HealthRow } from '../types'

/** GET container: owns the query + event handlers, renders no markup of its own. */
export function HealthStatusContainer() {
  const { data, isLoading, isFetching, error, refetch } = useHealthQuery()

  const rows: HealthRow[] = data
    ? [
        { id: 'redis', service: HEALTH.services.redis, status: data.redis },
        { id: 'database', service: HEALTH.services.database, status: data.database },
      ]
    : []

  const handleRefresh = () => {
    void refetch()
  }

  return (
    <HealthStatusCard
      health={data}
      rows={rows}
      isLoading={isLoading}
      isFetching={isFetching}
      errorMessage={error ? error.message : null}
      onRefresh={handleRefresh}
    />
  )
}
