"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { JobForm } from "@/components/forms/job/job-form"
import { useCreateJob } from "@/lib/api/hooks/job"
import type { JobInput } from "@/lib/validations/job"
import { SplashScreen } from "@/components/ui/splash-screen"
import { useSession } from "next-auth/react"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import { ThemedLink } from "@/components/custom"

export default function NewJobPage() {
  const router = useRouter()
  const { data: session, status } = useSession()
  const createJob = useCreateJob()

  // Show splash screen while session is loading
  if (status === "loading") {
    return <SplashScreen message="Loading..." />
  }

  // Redirect if not alumni
  if (session?.user?.role !== "alumni") {
    router.push("/dashboard")
    return null
  }

  const handleSubmit = async (data: JobInput) => {
    createJob.mutate(data, {
      onSuccess: (response) => {
        // Redirect to dashboard (where jobs are now shown for employers)
        router.push("/dashboard")
      },
    })
  }

  const handleCancel = () => {
    // Redirect to dashboard (where jobs are now shown for employers)
    router.push("/dashboard")
  }

  return (
    <div className="space-y-6">
      <ThemedLink variant="ghost" size="sm" width="fit" href="/jobs" leftIcon={ArrowLeft}>
        Go back
      </ThemedLink>
      <div className="space-y-1">
        <h1 className="text-xl sm:text-2xl font-bold">Create Job Posting</h1>
        <p className="text-xs sm:text-sm md:text-base text-muted-foreground">
        Fill in the details for your job posting. You can save it as a draft and publish later.
        </p>
      </div>

          <JobForm
            onSubmit={handleSubmit}
            onCancel={handleCancel}
            isLoading={createJob.isPending}
            mode="create"
          />

    </div>
  )
}

