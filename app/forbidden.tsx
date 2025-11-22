"use client"

import { ShieldAlert, Home, ArrowLeft } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ThemedButton } from "@/components/custom"

export default function Forbidden() {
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
          <div className="rounded-full bg-warning/10 p-4">
            <ShieldAlert className="h-12 w-12 text-warning" />
          </div>
        </div>

        <div className="space-y-2">
          <h1 className="text-6xl font-bold tracking-tight">403</h1>
          <h2 className="text-2xl font-semibold">Forbidden</h2>
          <p className="text-muted-foreground">
            You don't have permission to access this resource. Please contact an administrator if
            you believe this is an error.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
          <ThemedButton asChild>
            <Link href="/">
              <Home className="mr-2 h-4 w-4" />
              Go Home
            </Link>
          </ThemedButton>
          <ThemedButton variant="outline" onClick={handleGoBack}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Go Back
          </ThemedButton>
        </div>
      </div>
    </div>
  )
}

