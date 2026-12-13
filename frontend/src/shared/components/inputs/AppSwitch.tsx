import { Switch } from '@mantine/core'
import type { ComponentPropsWithRef } from 'react'

export type AppSwitchProps = ComponentPropsWithRef<typeof Switch>

export function AppSwitch(props: AppSwitchProps) {
  return <Switch {...props} />
}
