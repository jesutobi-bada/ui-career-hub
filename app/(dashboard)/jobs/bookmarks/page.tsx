"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import { JobList } from "@/components/jobs/job-list"
import { useSavedJobs, useUnsaveJob } from "@/lib/api/hooks/saved-jobs"
import { SplashScreen } from "@/components/ui/splash-screen"
import { Bookmark } from "lucide-react"

export default function BookmarksPage() {
  const router = useRouter()
  const { data: session, status } = useSession()
  const { data: savedJobsData, isLoading } = useSavedJobs({
    enabled: status === "authenticated" && session?.user?.role === "student",
  })
  const unsaveJob = useUnsaveJob()

  // Show splash screen while session is loading
  if (status === "loading") {
    return <SplashScreen message="Loading..." />
  }

  // Redirect if not student
  if (session?.user?.role !== "student") {
    router.push("/dashboard")
    return null
  }

  const jobs = savedJobsData?.jobs || []

  const handleJobClick = (id: string) => {
    router.push(`/jobs/${id}`)
  }

  const handleBookmark = (id: string) => {
    unsaveJob.mutate(id)
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Bookmark className="h-8 w-8" />
          Saved Jobs
        </h1>
        <p className="text-muted-foreground">
          Your bookmarked job opportunities
        </p>
      </div>

      <JobList
            jobs={jobs as any}
            isLoading={isLoading}
            onJobClick={handleJobClick}
            onJobBookmark={handleBookmark}
            savedJobIds={new Set(jobs.map((job: any) => job.id))}
            layout="grid"
            showCompanyInfo={true}
            emptyMessage="No saved jobs yet. Browse jobs and click the bookmark icon to save them for later."
          />
    </div>
  )
}

