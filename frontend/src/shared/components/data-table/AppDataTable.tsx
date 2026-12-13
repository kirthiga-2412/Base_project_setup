import { Box, Group, LoadingOverlay, Stack, Text } from '@mantine/core'
import { COMMON } from '@/shared/constants'
import { AppPagination } from '../AppPagination'
import { DataTableDesktop } from './DataTableDesktop'
import { DataTableMobileCards } from './DataTableMobileCards'
import type { AppDataTableProps } from './data-table.types'

/** Table on ≥ sm screens, stacked cards below — switched with CSS, no JS. */
export function AppDataTable<T>({
  columns,
  data,
  getRowKey,
  loading = false,
  emptyMessage = COMMON.noRecords,
  pagination,
}: AppDataTableProps<T>) {
  return (
    <Stack gap="md" pos="relative">
      <LoadingOverlay visible={loading} />
      {data.length === 0 && !loading ? (
        <Text ta="center" c="dimmed" py="xl">
          {emptyMessage}
        </Text>
      ) : (
        <>
          <Box visibleFrom="sm">
            <DataTableDesktop columns={columns} data={data} getRowKey={getRowKey} />
          </Box>
          <Box hiddenFrom="sm">
            <DataTableMobileCards columns={columns} data={data} getRowKey={getRowKey} />
          </Box>
        </>
      )}
      {pagination && (
        <Group justify="center">
          <AppPagination
            total={pagination.total}
            value={pagination.page}
            onChange={pagination.onChange}
          />
        </Group>
      )}
    </Stack>
  )
}
