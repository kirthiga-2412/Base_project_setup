import { createContext } from 'react'
import type { ThemeColor } from './theme-colors'

export interface ThemeColorContextValue {
  color: ThemeColor
  setColor: (color: ThemeColor) => void
}

export const ThemeColorContext = createContext<ThemeColorContextValue | null>(null)
