/**
 * Custom React Query hooks for API calls
 * These hooks use the api client and provide typed responses
 */

import { useQuery, useMutation, useQueryClient, UseQueryOptions, UseMutationOptions } from "@tanstack/react-query"
import { api } from "./client"
import apiClient from "./client"
import { showToast } from "@/lib/toast"

/**
 * Generic query hook
 */
export function useApiQuery<TData = unknown, TError = Error>(
  queryKey: string[],
  url: string,
  options?: Omit<UseQueryOptions<TData, TError>, "queryKey" | "queryFn">
) {
  return useQuery<TData, TError>({
    queryKey,
    queryFn: () => api.get<TData>(url),
    ...options,
  })
}

/**
 * Extended mutation options with toast configuration
 */
export interface ApiMutationOptions<TData, TError, TVariables> extends UseMutationOptions<TData, TError, TVariables> {
  /**
   * Custom success message to show in toast
   * If not provided, will use response.data.message if available
   */
  successMessage?: string | ((data: TData) => string)
  /**
   * Custom success description for toast
   */
  successDescription?: string | ((data: TData) => string)
  /**
   * Disable automatic success toast
   */
  disableSuccessToast?: boolean
  /**
   * Custom error message to show in toast
   * If not provided, will use error response message
   */
  errorMessage?: string | ((error: TError) => string)
  /**
   * Custom error description for toast
   */
  errorDescription?: string | ((error: TError) => string)
  /**
   * Disable automatic error toast
   */
  disableErrorToast?: boolean
}

/**
 * Generic mutation hook with automatic toast handling
 */
export function useApiMutation<TData = unknown, TVariables = unknown, TError = Error>(
  mutationFn: (variables: TVariables) => Promise<TData>,
  options?: ApiMutationOptions<TData, TError, TVariables>
) {
  const queryClient = useQueryClient()

  const {
    successMessage,
    successDescription,
    disableSuccessToast = false,
    errorMessage,
    errorDescription,
    disableErrorToast = false,
    onSuccess,
    onError,
    ...mutationOptions
  } = options || {}

  return useMutation<TData, TError, TVariables>({
    mutationFn,
    onSuccess: (data, variables, context, mutation) => {
      // Show success toast if enabled
      if (!disableSuccessToast) {
        const message = typeof successMessage === "function" 
          ? successMessage(data) 
          : successMessage || (data as any)?.message
        const description = typeof successDescription === "function"
          ? successDescription(data)
          : successDescription

        if (message) {
          showToast.success(message, description)
        }
      }

      // Call custom onSuccess if provided
      if (onSuccess) {
        // @ts-ignore - TanStack Query signature compatibility
        onSuccess(data, variables, context)
      }
    },
    onError: (error, variables, context, mutation) => {
      // Show error toast if enabled
      if (!disableErrorToast) {
        const errorAny = error as any
        const message = typeof errorMessage === "function"
          ? errorMessage(error)
          : errorMessage || 
            errorAny?.response?.data?.message ||
            errorAny?.response?.data?.error ||
            errorAny?.message ||
            "An error occurred"
        
        const description = typeof errorDescription === "function"
          ? errorDescription(error)
          : errorDescription ||
            (errorAny?.response?.data?.details 
              ? `Details: ${JSON.stringify(errorAny.response.data.details)}`
              : "Please try again or contact support if the problem persists")

        // Don't show toast for 401/403 (handled by middleware)
        if (errorAny?.response?.status !== 401 && errorAny?.response?.status !== 403) {
          showToast.error(message, description)
        }
      }
    },
    ...mutationOptions,
  })
}

/**
 * POST mutation hook
 */
export function useApiPost<TData = unknown, TVariables = unknown, TError = Error>(
  url: string,
  options?: ApiMutationOptions<TData, TError, TVariables> & {
    disableToast?: boolean // Legacy option - maps to disableSuccessToast
  }
) {
  const { disableToast, ...mutationOptions } = options || {}
  
  // Map legacy disableToast to disableSuccessToast
  const finalOptions: ApiMutationOptions<TData, TError, TVariables> = {
    ...mutationOptions,
    disableSuccessToast: disableToast || mutationOptions.disableSuccessToast,
  }
  
  return useApiMutation<TData, TVariables, TError>(
    async (variables) => {
      // Use apiClient directly to access headers for disabling interceptor toasts
      // Always disable interceptor toasts when using hooks (hooks handle toasts)
      return apiClient.post<TData>(url, variables, {
        headers: {
          "x-show-success-toast": "false",
          "x-disable-error-toast": "true", // Disable interceptor error toasts
        },
      }).then((res: any) => res.data)
    },
    finalOptions
  )
}

/**
 * PUT mutation hook
 */
export function useApiPut<TData = unknown, TVariables = unknown, TError = Error>(
  url: string,
  options?: ApiMutationOptions<TData, TError, TVariables>
) {
  return useApiMutation<TData, TVariables, TError>(
    async (variables) => {
      // Use apiClient directly to access headers for disabling interceptor toasts
      return apiClient.put<TData>(url, variables, {
        headers: {
          "x-show-success-toast": "false",
          "x-disable-error-toast": "true", // Disable interceptor error toasts
        },
      }).then((res: any) => res.data)
    },
    options
  )
}

/**
 * PATCH mutation hook
 */
export function useApiPatch<TData = unknown, TVariables = unknown, TError = Error>(
  url: string,
  options?: UseMutationOptions<TData, TError, TVariables>
) {
  return useApiMutation<TData, TVariables, TError>(
    (variables) => api.patch<TData>(url, variables),
    options
  )
}

/**
 * DELETE mutation hook
 */
export function useApiDelete<TData = unknown, TError = Error>(
  url: string,
  options?: ApiMutationOptions<TData, TError, void>
) {
  return useApiMutation<TData, void, TError>(
    async () => {
      // Use apiClient directly to access headers for disabling interceptor toasts
      return apiClient.delete<TData>(url, {
        headers: {
          "x-show-success-toast": "false",
          "x-disable-error-toast": "true", // Disable interceptor error toasts
        },
      }).then((res: any) => res.data)
    },
    options
  )
}

