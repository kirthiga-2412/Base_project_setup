export const THEME_COLORS = [
  'blue',
  'indigo',
  'violet',
  'grape',
  'pink',
  'red',
  'orange',
  'yellow',
  'lime',
  'green',
  'teal',
  'cyan',
] as const

export type ThemeColor = (typeof THEME_COLORS)[number]

export const DEFAULT_THEME_COLOR: ThemeColor = 'blue'
export const THEME_COLOR_STORAGE_KEY = 'exam-evaluator:primary-color'

export function isThemeColor(value: unknown): value is ThemeColor {
  return THEME_COLORS.includes(value as ThemeColor)
}
