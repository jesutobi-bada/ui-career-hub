/**
 * Utility function to get the NextAuth token with correct cookie name
 * This ensures consistency across all API routes
 */

import { getToken } from "next-auth/jwt"
import type { NextRequest } from "next/server"

/**
 * Get the correct cookie name based on environment
 */
export function getAuthCookieName(): string {
  const isProduction = process.env.NODE_ENV === "production"
  return isProduction
    ? "__Secure-authjs.session-token"
    : "authjs.session-token"
}

/**
 * Get the NextAuth token from the request
 * This wrapper ensures the correct cookie name is used
 */
export async function getAuthToken(request: NextRequest) {
  if (!process.env.NEXTAUTH_SECRET) {
    throw new Error("NEXTAUTH_SECRET is not set")
  }

  const cookieName = getAuthCookieName()

  return await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
    cookieName: cookieName,
  })
}


