import type { HealthResponse } from '@/sdk'

export type ComponentStatus = HealthResponse['redis']

export interface HealthRow {
  id: string
  service: string
  status: ComponentStatus
}
