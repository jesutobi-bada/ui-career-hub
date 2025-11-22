/**
 * Authentication helpers for API client
 * Integrates with NextAuth.js to automatically add auth tokens to requests
 */

import { getSession } from "next-auth/react"
import { apiClient } from "./client"

/**
 * Get auth token from NextAuth session
 * Note: This app uses JWT strategy with cookies, not bearer tokens.
 * Authentication is handled automatically via HTTP-only cookies.
 * This function returns null as there's no accessToken in the session.
 */
export async function getAuthToken(): Promise<string | null> {
  // NextAuth JWT strategy doesn't provide accessToken in session
  // Authentication is handled via HTTP-only cookies automatically
  return null
}

/**
 * Configure API client to use NextAuth session token
 * Call this in components that need authenticated requests
 */
export async function configureAuthToken() {
  const token = await getAuthToken()
  if (token) {
    apiClient.defaults.headers.common["Authorization"] = `Bearer ${token}`
  } else {
    delete apiClient.defaults.headers.common["Authorization"]
  }
}

/**
 * Make an authenticated API request
 * Automatically adds the auth token from NextAuth session
 */
export async function authenticatedRequest<T>(
  requestFn: () => Promise<T>
): Promise<T> {
  await configureAuthToken()
  return requestFn()
}

