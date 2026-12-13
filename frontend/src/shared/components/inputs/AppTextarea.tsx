import { Textarea } from '@mantine/core'
import type { ComponentPropsWithRef } from 'react'

export type AppTextareaProps = ComponentPropsWithRef<typeof Textarea>

export function AppTextarea(props: AppTextareaProps) {
  return <Textarea {...props} />
}
