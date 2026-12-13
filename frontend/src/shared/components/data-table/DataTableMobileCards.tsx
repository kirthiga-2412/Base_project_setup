import { Card, Group, Stack, Text } from '@mantine/core'
import type { DataTableColumn } from './data-table.types'

interface Props<T> {
  columns: DataTableColumn<T>[]
  data: T[]
  getRowKey: (row: T) => string | number
}

export function DataTableMobileCards<T>({ columns, data, getRowKey }: Props<T>) {
  return (
    <Stack gap="sm">
      {data.map((row) => (
        <Card key={getRowKey(row)} withBorder padding="md">
          <Stack gap="xs">
            {columns.map((column) => (
              <Group key={column.key} justify="space-between" wrap="nowrap">
                {!column.hideLabelOnMobile && (
                  <Text size="sm" c="dimmed">
                    {column.header}
                  </Text>
                )}
                <div>{column.render(row)}</div>
              </Group>
            ))}
          </Stack>
        </Card>
      ))}
    </Stack>
  )
}
