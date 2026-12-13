import { useContext } from 'react'
import { ThemeColorContext } from './ThemeColorContext'

export function useThemeColor() {
  const context = useContext(ThemeColorContext)
  if (!context) throw new Error('useThemeColor must be used inside ThemeColorProvider')
  return context
}
