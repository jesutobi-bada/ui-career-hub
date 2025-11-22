import { QueryClient } from "@tanstack/react-query"
import { AxiosError } from "axios"

/**
 * Create a new QueryClient instance with default options
 */
export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Stale time: data is considered fresh for 5 minutes
        staleTime: 1000 * 60 * 5,
        // Cache time: data stays in cache for 10 minutes after unused
        gcTime: 1000 * 60 * 10,
        // Retry failed requests, but not for 401, 403, or 404 errors
        retry: (failureCount, error) => {
          const axiosError = error as AxiosError | undefined
          const statusCode = axiosError?.response?.status
          
          // Don't retry authentication/authorization errors (401, 403)
          // Don't retry not found errors (404) - especially session/user not found
          if (statusCode === 401 || statusCode === 403 || statusCode === 404) {
            return false
          }
          
          // Retry other errors up to 3 times
          return failureCount < 3
        },
        // Retry delay increases exponentially
        retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
        // Refetch on window focus in production
        refetchOnWindowFocus: process.env.NODE_ENV === "production",
        // Don't refetch on mount if data is fresh
        refetchOnMount: true,
        // Don't refetch on reconnect
        refetchOnReconnect: true,
      },
      mutations: {
        // Retry failed mutations, but not for 401, 403, or 404 errors
        retry: (failureCount, error) => {
          const axiosError = error as AxiosError | undefined
          const statusCode = axiosError?.response?.status
          
          // Don't retry authentication/authorization errors (401, 403)
          // Don't retry not found errors (404)
          if (statusCode === 401 || statusCode === 403 || statusCode === 404) {
            return false
          }
          
          // Retry other errors once
          return failureCount < 1
        },
        // Retry delay
        retryDelay: 1000,
      },
    },
  })
}

