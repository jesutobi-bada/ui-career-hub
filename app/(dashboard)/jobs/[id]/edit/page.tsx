"use client"

import * as React from "react"
import { useRouter, useParams } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { JobForm } from "@/components/forms/job/job-form"
import { useJob, useUpdateJob, useDeleteJob } from "@/lib/api/hooks/job"
import type { JobInput } from "@/lib/validations/job"
import { SplashScreen } from "@/components/ui/splash-screen"
import { useSession } from "next-auth/react"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { ThemedButton } from "@/components/custom"
import { Trash2 } from "lucide-react"

export default function EditJobPage() {
  const router = useRouter()
  const params = useParams()
  const jobId = (params?.id as string) || ""
  const { data: session, status } = useSession()
  const { data: jobData, isLoading: isLoadingJob } = useJob(jobId)
  const updateJob = useUpdateJob()
  const deleteJob = useDeleteJob()

  // Show splash screen while session or job is loading
  if (status === "loading" || isLoadingJob || !jobData) {
    return <SplashScreen message={isLoadingJob ? "Loading job..." : "Loading..."} />
  }

  // Wait for session to be ready
  if (!session?.user) {
    return <SplashScreen message="Loading session..." />
  }

  // Redirect if not alumni/admin
  if (session.user.role !== "alumni" && session.user.role !== "admin" && session.user.role !== "super-admin") {
    React.useEffect(() => {
      router.push("/dashboard")
    }, [router])
    return <SplashScreen message="Redirecting..." />
  }

  if (!jobData?.job) {
    return (
      <div className="space-y-6">
        <Card>
          <CardContent className="pt-6">
            <p className="text-center text-muted-foreground">Job not found</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  const job = jobData.job

  // Check if user owns this job or is admin
  // postedById from API is always a string (ObjectId string)
  const postedById = typeof job.postedById === "string" 
    ? job.postedById 
    : (job.postedById as any)?._id?.toString() || (job.postedById as any)?.id || ""
  
  const userId = session.user.id
  const isAdmin = session.user.role === "admin" || session.user.role === "super-admin"
  
  // Compare IDs as strings to ensure they match (trim whitespace just in case)
  const isOwner = userId && postedById && String(postedById).trim() === String(userId).trim()

  // Debug logging
  React.useEffect(() => {
    if (jobData?.job && userId && postedById) {
      console.log("Edit Page - Ownership Check:", {
        postedById: String(postedById),
        userId: String(userId),
        postedByIdTrimmed: String(postedById).trim(),
        userIdTrimmed: String(userId).trim(),
        isOwner,
        isAdmin,
        userRole: session.user.role,
        jobId: job.id,
      })
    }
  }, [jobData, userId, postedById, isOwner, isAdmin, session, job])

  // Redirect if user is not the owner and not an admin
  React.useEffect(() => {
    if (jobData?.job && userId && postedById) {
      if (!isOwner && !isAdmin) {
        console.log("Access denied - redirecting to /jobs")
        router.push("/jobs")
      }
    }
  }, [jobData, userId, postedById, isOwner, isAdmin, router])

  // Show loading while checking permissions (wait for userId and postedById to be available)
  if (!userId || !postedById || (!isOwner && !isAdmin)) {
    return <SplashScreen message="Checking permissions..." />
  }

  const handleSubmit = async (data: JobInput) => {
    updateJob.mutate(
      { ...data, id: jobId },
      {
        onSuccess: () => {
          // Redirect to job listing
          router.push("/jobs")
        },
      }
    )
  }

  const handleCancel = () => {
    router.push("/jobs")
  }

  const handleDelete = () => {
    deleteJob.mutate(jobId, {
      onSuccess: () => {
        router.push("/jobs")
      },
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold">Edit Job Posting</h1>
          <p className="text-muted-foreground">
            Update your job posting details
          </p>
        </div>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <ThemedButton variant="destructive" leftIcon={Trash2}>
              Delete Job
            </ThemedButton>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete the job posting
                &quot;{job.title}&quot; and all associated applications.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleDelete}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                {deleteJob.isPending ? "Deleting..." : "Delete"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Job Details</CardTitle>
          <CardDescription>
            Update the details for your job posting. Changes will be saved immediately.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <JobForm
            initialData={{
              title: job.title,
              description: job.description,
              requirements: job.requirements,
              jobType: job.jobType,
              location: job.location,
              locationDetails: job.locationDetails,
              salaryMin: job.salaryMin,
              salaryMax: job.salaryMax,
              currency: job.currency || "NGN",
              deadline: job.deadline ? new Date(job.deadline) : null,
              status: job.status,
              skills: job.skills || [],
              department: job.department,
            }}
            onSubmit={handleSubmit}
            onCancel={handleCancel}
            isLoading={updateJob.isPending}
            mode="edit"
          />
        </CardContent>
      </Card>
    </div>
  )
}

