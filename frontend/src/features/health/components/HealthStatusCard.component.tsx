import { Alert, Badge, Card, Group, Title } from '@mantine/core'
import type { HealthResponse } from '@/sdk'
import { AppButton, AppDataTable, type DataTableColumn } from '@/shared/components'
import { COMMON, HEALTH } from '@/shared/constants'
import { CircleAlertIcon, RefreshCwIcon } from '@/shared/icons'
import type { HealthRow } from '../types'

interface Props {
  health: HealthResponse | undefined
  rows: HealthRow[]
  isLoading: boolean
  isFetching: boolean
  errorMessage: string | null
  onRefresh: () => void
}

const columns: DataTableColumn<HealthRow>[] = [
  { key: 'service', header: HEALTH.columns.service, render: (row) => row.service },
  {
    key: 'status',
    header: HEALTH.columns.status,
    render: (row) => (
      <Badge color={row.status === 'connected' ? 'green' : 'red'}>
        {HEALTH.status[row.status]}
      </Badge>
    ),
  },
]

export function HealthStatusCard({
  health,
  rows,
  isLoading,
  isFetching,
  errorMessage,
  onRefresh,
}: Props) {
  return (
    <Card withBorder padding="lg">
      <Group justify="space-between" mb="md">
        <Group>
          <Title order={3}>{HEALTH.title}</Title>
          {health && (
            <Badge color={health.status === 'healthy' ? 'green' : 'red'} variant="filled">
              {HEALTH.status[health.status]}
            </Badge>
          )}
        </Group>
        <AppButton
          variant="light"
          leftSection={<RefreshCwIcon size={16} />}
          loading={isFetching}
          onClick={onRefresh}
        >
          {COMMON.refresh}
        </AppButton>
      </Group>
      {errorMessage ? (
        <Alert color="red" title={HEALTH.loadErrorTitle} icon={<CircleAlertIcon size={18} />}>
          {errorMessage}
        </Alert>
      ) : (
        <AppDataTable
          columns={columns}
          data={rows}
          getRowKey={(row) => row.id}
          loading={isLoading}
        />
      )}
    </Card>
  )
}
