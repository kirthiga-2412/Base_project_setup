import { Pagination, type PaginationProps } from '@mantine/core'

/** Renders nothing when everything fits on one page. */
export function AppPagination(props: PaginationProps) {
  if (props.total <= 1) return null
  return <Pagination withEdges {...props} />
}
