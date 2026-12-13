import axios, { isAxiosError } from 'axios'
import { ERRORS } from '@/shared/constants'
import { ApiError, type ApiErrorBody } from './api-error'

/**
 * Backend origin. Empty (default) = same origin, which the Vite dev server proxies to the backend.
 * Set VITE_API_BASE_URL (e.g. https://api.example.com) for other environments.
 */
export const API_BASE_URL: string = import.meta.env.VITE_API_BASE_URL ?? ''

/** The ONE Axios instance every generated API class uses. Configure Axios here, nowhere else. */
export const axiosInstance = axios.create({
  baseURL: API_BASE_URL || undefined,
  timeout: 15_000,
  headers: { Accept: 'application/json' },
})

function toApiError(error: unknown): unknown {
  if (!isAxiosError<Partial<ApiErrorBody>>(error)) return error
  if (axios.isCancel(error)) return error

  const { response } = error
  if (!response) return new ApiError(0, ERRORS.networkTitle, ERRORS.networkMessage)

  return new ApiError(
    response.status,
    response.data?.error ?? response.statusText,
    response.data?.message ?? ERRORS.requestFailed(response.status),
  )
}

// Every failure surfaces as an ApiError ({status, error, message} from the backend).
axiosInstance.interceptors.response.use(
  (response) => response,
  (error: unknown) => Promise.reject(toApiError(error)),
)
