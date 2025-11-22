"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { JobForm } from "@/components/forms/job/job-form"
import { useCreateJob } from "@/lib/api/hooks/job"
import type { JobInput } from "@/lib/validations/job"
import { SplashScreen } from "@/components/ui/splash-screen"
import { useSession } from "next-auth/react"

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
      <div className="space-y-1">
        <h1 className="text-3xl font-bold">Create Job Posting</h1>
        <p className="text-muted-foreground">
          Post a new job opportunity for students and alumni
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Job Details</CardTitle>
          <CardDescription>
            Fill in the details for your job posting. You can save it as a draft and publish later.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <JobForm
            onSubmit={handleSubmit}
            onCancel={handleCancel}
            isLoading={createJob.isPending}
            mode="create"
          />
        </CardContent>
      </Card>
    </div>
  )
}

