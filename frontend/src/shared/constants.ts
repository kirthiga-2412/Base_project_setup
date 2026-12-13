/**
 * Every user-facing text lives here. Components/containers import from this file
 * instead of hardcoding strings. Dynamic texts are small functions.
 * (Group by area; if this file nears 300 lines, split into shared/constants/<area>.ts and re-export.)
 */

export const APP_NAME = 'AI Exam Evaluator'

export const NAV = {
  dashboard: 'Dashboard',
  settings: 'Settings',
} as const

export const COMMON = {
  refresh: 'Refresh',
  searchPlaceholder: 'Search...',
  noRecords: 'No records found',
} as const

export const ERRORS = {
  fallbackTitle: 'Error',
  fallbackMessage: 'Something went wrong',
  networkTitle: 'Network Error',
  networkMessage: 'Unable to reach the server',
  requestFailed: (status: number) => `Request failed (${status})`,
} as const

export const HEALTH = {
  title: 'System health',
  loadErrorTitle: 'Cannot load health',
  columns: { service: 'Service', status: 'Status' },
  services: { redis: 'Redis', database: 'PostgreSQL' },
  status: {
    healthy: 'Healthy',
    unhealthy: 'Unhealthy',
    connected: 'Connected',
    disconnected: 'Disconnected',
  },
} as const

export const THEME = {
  title: 'Theme colour',
  description:
    'Pick the colour used across the whole app. It is remembered on this device.',
  colorLabel: (color: string) => `Use ${color}`,
} as const
