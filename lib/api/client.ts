import axios, { AxiosError, AxiosInstance, AxiosRequestConfig, AxiosResponse, InternalAxiosRequestConfig } from "axios"
import { showToast } from "@/lib/toast"

/**
 * Check if a 404 error is related to session/user not found
 */
export function isSessionNotFoundError(error: AxiosError<{ error?: string; message?: string }>): boolean {
  const statusCode = error.response?.status
  if (statusCode !== 404) {
    return false
  }

  const errorMessage = (error.response?.data?.error || error.response?.data?.message || "").toLowerCase()
  const url = error.config?.url || ""
  
  // Check if this is a session/user-related 404
  const sessionRelatedErrors = [
    "user not found",
    "session not found",
    "profile not found",
    "account not found",
    "user does not exist",
  ]
  
  const sessionRelatedUrls = [
    "/users/profile",
    "/auth/session",
    "/users/me",
    "/profile",
    "/users/",
  ]
  
  // Check error message
  const hasSessionError = sessionRelatedErrors.some(msg => errorMessage.includes(msg))
  
  // Check URL pattern
  const hasSessionUrl = sessionRelatedUrls.some(urlPath => url.includes(urlPath))
  
  return hasSessionError || hasSessionUrl
}

/**
 * Handle 404 errors that indicate session/user issues
 * This will trigger a global logout handler
 */
function handleSessionNotFound(error: AxiosError<{ error?: string; message?: string }>) {
  if (isSessionNotFoundError(error) && typeof window !== "undefined") {
    const errorMessage = error.response?.data?.error || error.response?.data?.message || ""
    
    // Dispatch a custom event that can be handled by a global handler
    window.dispatchEvent(new CustomEvent("session-not-found", {
      detail: { error, message: errorMessage }
    }))
    
    console.warn("Session/user not found (404) - triggering logout")
    return true
  }
  
  return false
}

// Create axios instance
const apiClient: AxiosInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "/api",
  timeout: 60000, // 60 seconds
  headers: {
    "Content-Type": "application/json",
  },
})

// Request interceptor
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // Add auth token if available (from NextAuth session)
    // This will be handled per-request or via a token getter
    return config
  },
  (error: AxiosError) => {
    return Promise.reject(error)
  }
)

// Response interceptor
apiClient.interceptors.response.use(
  (response: AxiosResponse) => {
    // Handle success responses
    // Check if response has a success message and showToast option
    const showSuccessToast = response.config.headers?.["x-show-success-toast"] !== "false"
    
    if (response.data?.message && response.config.method !== "get" && showSuccessToast) {
      // Only show toast for non-GET requests unless explicitly disabled
      showToast.success(response.data.message)
    }
    return response
  },
  (error: AxiosError<{ error?: string; message?: string }>) => {
    // Handle error responses
    // Check if error toast should be disabled (handled by hooks)
    const disableErrorToast = error.config?.headers?.["x-disable-error-toast"] === "true"
    
    // Don't show toast for 401 (handled by middleware/redirect)
    if (error.response?.status === 401) {
      // Silent fail - will redirect to login
      return Promise.reject(error)
    }

    // Handle 404 session/user errors - auto logout
    if (error.response?.status === 404) {
      const isSessionError = handleSessionNotFound(error)
      if (isSessionError) {
        // Silent fail - session handler will sign out and redirect
        return Promise.reject(error)
      }
    }

    // Don't show toast for 403 (handled by forbidden page)
    if (error.response?.status === 403) {
      // Silent fail - will redirect to forbidden page
      return Promise.reject(error)
    }

    // Only show error toast if not disabled (hooks will handle it)
    if (!disableErrorToast) {
      const errorMessage =
        error.response?.data?.error ||
        error.response?.data?.message ||
        error.message ||
        "An error occurred"

      showToast.error(
        errorMessage,
        error.response?.status
          ? `Status: ${error.response.status}`
          : "Please try again"
      )
    }

    return Promise.reject(error)
  }
)

/**
 * Set auth token for requests
 */
export function setAuthToken(token: string | null) {
  if (token) {
    apiClient.defaults.headers.common["Authorization"] = `Bearer ${token}`
  } else {
    delete apiClient.defaults.headers.common["Authorization"]
  }
}

/**
 * API Client with typed methods
 */
export const api = {
  get: <T = unknown>(url: string, config?: AxiosRequestConfig) =>
    apiClient.get<T>(url, config).then((res) => res.data),

  post: <T = unknown>(url: string, data?: unknown, config?: AxiosRequestConfig) =>
    apiClient.post<T>(url, data, config).then((res) => res.data),

  put: <T = unknown>(url: string, data?: unknown, config?: AxiosRequestConfig) =>
    apiClient.put<T>(url, data, config).then((res) => res.data),

  patch: <T = unknown>(url: string, data?: unknown, config?: AxiosRequestConfig) =>
    apiClient.patch<T>(url, data, config).then((res) => res.data),

  delete: <T = unknown>(url: string, config?: AxiosRequestConfig) =>
    apiClient.delete<T>(url, config).then((res) => res.data),
}

export default apiClient
export { apiClient }

