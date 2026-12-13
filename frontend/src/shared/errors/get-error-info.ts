import { ApiError } from '@/sdk'
import { ERRORS } from '@/shared/constants'

export interface ErrorInfo {
  title: string
  message: string
}

const FALLBACK: ErrorInfo = {
  title: ERRORS.fallbackTitle,
  message: ERRORS.fallbackMessage,
}

/** Normalises anything thrown into what the user should see. */
export function getErrorInfo(error: unknown): ErrorInfo {
  if (error instanceof ApiError) {
    return { title: error.error || FALLBACK.title, message: error.message }
  }
  if (error instanceof Error && error.message) {
    return { title: FALLBACK.title, message: error.message }
  }
  return FALLBACK
}
