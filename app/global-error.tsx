"use client"

import { useEffect } from "react"
import { BlockerPage } from "@/components/error/blocker-page"

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    // Log error to error reporting service
    console.error("Global application error:", error)
  }, [error])

  return (
    <html>
      <body>
        <BlockerPage
          title="Critical System Error"
          message="A critical system error has occurred. Please refresh the page or contact support if the problem persists."
          error={error}
          onRetry={reset}
        />
      </body>
    </html>
  )
}

