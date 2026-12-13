import { MultiSelect } from '@mantine/core'
import type { ComponentPropsWithRef } from 'react'

export type AppMultiSelectProps = ComponentPropsWithRef<typeof MultiSelect>

export function AppMultiSelect(props: AppMultiSelectProps) {
  return <MultiSelect {...props} />
}
