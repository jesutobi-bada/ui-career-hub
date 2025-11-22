"use client"

import { AlertTriangle, RefreshCw, Home } from "lucide-react"
import { ThemedButton } from "@/components/custom"
import Link from "next/link"

interface BlockerPageProps {
  title?: string
  message?: string
  error?: string | Error
  onRetry?: () => void
  showHomeButton?: boolean
}

export function BlockerPage({
  title = "Critical Error",
  message = "A critical error has occurred. Please try again or contact support if the problem persists.",
  error,
  onRetry,
  showHomeButton = true,
}: BlockerPageProps) {
  const errorMessage =
    error instanceof Error ? error.message : typeof error === "string" ? error : undefined

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="w-full max-w-md space-y-6 text-center">
        <div className="flex justify-center">
          <div className="rounded-full bg-destructive/10 p-4">
            <AlertTriangle className="h-12 w-12 text-destructive" />
          </div>
        </div>

        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
          <p className="text-muted-foreground">{message}</p>
          {errorMessage && (
            <div className="mt-4 rounded-lg bg-muted p-4 text-left">
              <p className="text-sm font-medium text-destructive">Error Details:</p>
              <p className="mt-1 text-sm text-muted-foreground">{errorMessage}</p>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
          {onRetry && (
            <ThemedButton onClick={onRetry} leftIcon={RefreshCw}>
              Try Again
            </ThemedButton>
          )}
          {showHomeButton && (
            <ThemedButton asChild variant="outline">
              <Link href="/">
                <Home className="mr-2 h-4 w-4" />
                Go Home
              </Link>
            </ThemedButton>
          )}
        </div>
      </div>
    </div>
  )
}

