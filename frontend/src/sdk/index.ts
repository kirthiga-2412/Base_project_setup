import { API_BASE_URL, axiosInstance } from './axios-client'
import { Configuration, HealthApi } from './generated'

const configuration = new Configuration({ basePath: API_BASE_URL })

/**
 * Entry point for all backend calls. One instance per generated API class (= one per OpenAPI tag);
 * method names are the backend `operation_id`s, e.g. `healthApi.getHealth()`.
 * Never edit `./generated` — run `npm run sdk` after changing the backend.
 */
export const healthApi = new HealthApi(configuration, API_BASE_URL, axiosInstance)

export { ApiError } from './api-error'
export type { ApiErrorBody } from './api-error'
export * from './generated'
