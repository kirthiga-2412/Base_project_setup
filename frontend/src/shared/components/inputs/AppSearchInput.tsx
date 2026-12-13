import { TextInput } from '@mantine/core'
import type { ComponentPropsWithRef } from 'react'
import { COMMON } from '@/shared/constants'
import { SearchIcon } from '@/shared/icons'

export type AppSearchInputProps = ComponentPropsWithRef<typeof TextInput>

export function AppSearchInput(props: AppSearchInputProps) {
  return (
    <TextInput
      placeholder={COMMON.searchPlaceholder}
      leftSection={<SearchIcon size={16} />}
      {...props}
    />
  )
}
