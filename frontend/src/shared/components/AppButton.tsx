import { Button, type ButtonProps } from '@mantine/core'
import type { ButtonHTMLAttributes } from 'react'

export type AppButtonProps = ButtonProps & ButtonHTMLAttributes<HTMLButtonElement>

export function AppButton(props: AppButtonProps) {
  return <Button {...props} />
}
