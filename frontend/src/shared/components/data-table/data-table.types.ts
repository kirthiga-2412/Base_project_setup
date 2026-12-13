import type { ReactNode } from 'react'

export interface DataTableColumn<T> {
  key: string
  header: string
  render: (row: T) => ReactNode
  /** Mobile cards: hide this column's label (e.g. for a title column). */
  hideLabelOnMobile?: boolean
}

export interface DataTablePagination {
  page: number
  total: number
  onChange: (page: number) => void
}

export interface AppDataTableProps<T> {
  columns: DataTableColumn<T>[]
  data: T[]
  getRowKey: (row: T) => string | number
  loading?: boolean
  emptyMessage?: string
  pagination?: DataTablePagination
}
