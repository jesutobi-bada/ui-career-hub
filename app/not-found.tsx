"use client"

import { FileQuestion, Home, ArrowLeft } from "lucide-react"
import { useRouter } from "next/navigation"
import { ThemedButton, ThemedLink } from "@/components/custom"

export default function NotFound() {
  const router = useRouter()

  const handleGoBack = () => {
    if (window.history.length > 1) {
      router.back()
    } else {
      router.push("/")
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="w-full max-w-md space-y-6 text-center">
        <div className="flex justify-center">
          <div className="rounded-full bg-muted p-4">
            <FileQuestion className="h-12 w-12 text-muted-foreground" />
          </div>
        </div>

        <div className="space-y-2">
          <h1 className="text-6xl font-bold tracking-tight">404</h1>
          <h2 className="text-2xl font-semibold">Page Not Found</h2>
          <p className="text-muted-foreground">
            The page you're looking for doesn't exist or has been moved.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
          <ThemedLink href="/" leftIcon={Home}>
            Go Home
          </ThemedLink>
          <ThemedButton variant="outline" onClick={handleGoBack} leftIcon={ArrowLeft} width="fit">
            Go Back
          </ThemedButton>
        </div>
      </div>
    </div>
  )
}

