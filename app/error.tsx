"use client"

import { useEffect } from "react"
import { BlockerPage } from "@/components/error/blocker-page"

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    // Log error to error reporting service
    console.error("Application error:", error)
  }, [error])

  return (
    <BlockerPage
      title="Something went wrong"
      message="An unexpected error occurred. Please try again or contact support if the problem persists."
      error={error}
      onRetry={reset}
    />
  )
}

