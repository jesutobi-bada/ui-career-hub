"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { signOut, useSession } from "next-auth/react"
import { AxiosError } from "axios"

/**
 * Global handler for session-related 404 errors
 * Automatically logs out and redirects to login when session/user not found
 */
export function SessionErrorHandler() {
  const router = useRouter()
  const { data: session, status } = useSession()

  useEffect(() => {
    // Only set up handler if user is authenticated
    if (status !== "authenticated" || !session) {
      return
    }

    const handleSessionNotFound = async (event: CustomEvent) => {
      const error = event.detail?.error as AxiosError<{ error?: string; message?: string }> | undefined
      const message = event.detail?.message || ""
      
      console.warn("Session/user not found (404) - signing out and redirecting to login", {
        message,
        url: error?.config?.url,
      })

      // Sign out and redirect to login
      await signOut({ callbackUrl: "/login", redirect: true })
    }

    // Listen for session-not-found events dispatched by API client
    window.addEventListener("session-not-found", handleSessionNotFound as unknown as EventListener)

    return () => {
      window.removeEventListener("session-not-found", handleSessionNotFound as unknown as EventListener)
    }
  }, [status, session, router])

  return null
}

