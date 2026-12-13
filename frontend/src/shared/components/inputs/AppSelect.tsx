import { Select } from '@mantine/core'
import type { ComponentPropsWithRef } from 'react'

export type AppSelectProps = ComponentPropsWithRef<typeof Select>

export function AppSelect(props: AppSelectProps) {
  return <Select {...props} />
}
