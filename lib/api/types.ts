/**
 * Common API response types
 */

export interface ApiResponse<T = unknown> {
  data?: T
  message?: string
  error?: string
  code?: string
}

export interface PaginatedResponse<T> {
  data: T[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

export interface ApiError {
  error: string
  message?: string
  code?: string
  details?: unknown
}

