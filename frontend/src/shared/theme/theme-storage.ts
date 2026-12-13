import {
  DEFAULT_THEME_COLOR,
  THEME_COLOR_STORAGE_KEY,
  isThemeColor,
  type ThemeColor,
} from './theme-colors'

export function readStoredThemeColor(): ThemeColor {
  try {
    const stored = window.localStorage.getItem(THEME_COLOR_STORAGE_KEY)
    return isThemeColor(stored) ? stored : DEFAULT_THEME_COLOR
  } catch {
    return DEFAULT_THEME_COLOR
  }
}

export function writeStoredThemeColor(color: ThemeColor): void {
  try {
    window.localStorage.setItem(THEME_COLOR_STORAGE_KEY, color)
  } catch {
    // Storage unavailable (private mode / quota): colour still applies for this session.
  }
}
