"use client"

import * as React from "react"
import { useRouter, useParams } from "next/navigation"
import { useSession } from "next-auth/react"
import { useJob } from "@/lib/api/hooks/job"
import { useIsJobSaved, useSaveJob, useUnsaveJob } from "@/lib/api/hooks/saved-jobs"
import { JobDetail } from "@/components/jobs/job-detail"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { ThemedLink } from "@/components/custom"
import { ArrowLeft } from "lucide-react"
export default function JobDetailPage() {
  const router = useRouter()
  const params = useParams()
  const jobId = (params?.id as string) || ""
  const { data: session, status } = useSession()
  const { data: jobData, isLoading } = useJob(jobId)
  const { data: isSavedData } = useIsJobSaved(jobId, { enabled: session?.user?.role === "student" && !!jobId })
  const saveJob = useSaveJob()
  const unsaveJob = useUnsaveJob()
  
  const isSaved = isSavedData?.isSaved || false

  // Show splash screen while session or job is loading
  if (status === "loading" || isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-4">
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-32 w-full" />
            </div>
          </CardContent>
        </Card>
      </div>
    )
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
  const isOwner = typeof job.postedById === "string"
    ? job.postedById === session?.user?.id
    : (job.postedById as any)?._id?.toString() === session?.user?.id ||
      (job.postedById as any)?.id === session?.user?.id

  const isAdmin = session?.user?.role === "admin" || session?.user?.role === "super-admin"
  const isAlumni = session?.user?.role === "alumni"
  const isStudent = session?.user?.role === "student"

  const handleEdit = () => {
    if (isOwner || isAdmin) {
      router.push(`/jobs/${jobId}/edit`)
    }
  }

  const handleViewApplications = () => {
    if (isOwner || isAdmin) {
      router.push(`/jobs/${jobId}/applications`)
    }
  }

  const handleApply = () => {
    if (isStudent) {
      router.push(`/jobs/${jobId}/apply`)
    }
  }

  const handleBookmark = () => {
    if (isStudent && jobId) {
      if (isSaved) {
        unsaveJob.mutate(jobId)
      } else {
        saveJob.mutate({ jobId })
      }
    }
  }

  return (
    <div className="space-y-6">
      <ThemedLink variant="ghost" size="sm" width="fit" href="/jobs" leftIcon={ArrowLeft}>
        Go back
      </ThemedLink>
      <JobDetail
        job={job}
        onEdit={handleEdit}
        onViewApplications={handleViewApplications}
        onApply={handleApply}
        onBookmark={isStudent ? handleBookmark : undefined}
        isSaved={isSaved}
        showActions={isOwner || isAdmin}
        showCompanyInfo={true} // Always show company info to display organization data properly
      />
    </div>
  )
}

