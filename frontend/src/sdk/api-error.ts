/** Mirrors backend `core/schema.py::ErrorResponse`. */
export interface ApiErrorBody {
  status_code: number
  error: string
  message: string
}

/** What every failed SDK call rejects with (set up in `axios-client.ts`). */
export class ApiError extends Error {
  readonly status: number
  readonly error: string

  constructor(status: number, error: string, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.error = error
  }
}
