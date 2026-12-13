import { createTheme, MantineProvider } from '@mantine/core'
import { useMemo, useState, type ReactNode } from 'react'
import { ThemeColorContext } from './ThemeColorContext'
import type { ThemeColor } from './theme-colors'
import { readStoredThemeColor, writeStoredThemeColor } from './theme-storage'

/**
 * Owns the user's chosen primary colour: restores it from localStorage on load,
 * persists every change, and feeds it to Mantine so every component follows it.
 */
export function ThemeColorProvider({ children }: { children: ReactNode }) {
  const [color, setColorState] = useState<ThemeColor>(readStoredThemeColor)

  const value = useMemo(
    () => ({
      color,
      setColor: (next: ThemeColor) => {
        setColorState(next)
        writeStoredThemeColor(next)
      },
    }),
    [color],
  )

  const theme = useMemo(
    () => createTheme({ primaryColor: color, defaultRadius: 'md' }),
    [color],
  )

  return (
    <ThemeColorContext.Provider value={value}>
      <MantineProvider theme={theme} defaultColorScheme="auto">
        {children}
      </MantineProvider>
    </ThemeColorContext.Provider>
  )
}
