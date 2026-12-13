import { TextInput } from '@mantine/core'
import type { ComponentPropsWithRef } from 'react'

export type AppTextInputProps = ComponentPropsWithRef<typeof TextInput>

export function AppTextInput(props: AppTextInputProps) {
  return <TextInput {...props} />
}
