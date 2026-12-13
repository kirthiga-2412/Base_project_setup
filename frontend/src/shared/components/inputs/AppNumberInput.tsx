import { NumberInput } from '@mantine/core'
import type { ComponentPropsWithRef } from 'react'

export type AppNumberInputProps = ComponentPropsWithRef<typeof NumberInput>

export function AppNumberInput(props: AppNumberInputProps) {
  return <NumberInput {...props} />
}
