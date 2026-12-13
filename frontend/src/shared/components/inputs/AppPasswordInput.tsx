import { PasswordInput } from '@mantine/core'
import type { ComponentPropsWithRef } from 'react'

export type AppPasswordInputProps = ComponentPropsWithRef<typeof PasswordInput>

export function AppPasswordInput(props: AppPasswordInputProps) {
  return <PasswordInput {...props} />
}
