import { Checkbox } from '@mantine/core'
import type { ComponentPropsWithRef } from 'react'

export type AppCheckboxProps = ComponentPropsWithRef<typeof Checkbox>

export function AppCheckbox(props: AppCheckboxProps) {
  return <Checkbox {...props} />
}
