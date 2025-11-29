"use client"

import * as React from "react"
import { useSession } from "next-auth/react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { ThemedLink } from "@/components/custom"
import { Briefcase, FileText, ArrowRight, Clock, BarChart3, CheckCircle2 } from "lucide-react"
import { useDashboardContext } from "@/providers/dashboard-provider"
import { calculateProfileCompletion } from "@/lib/utils/profile-completion"
import { DashboardProfileCompletion } from "@/components/forms/profile/dashboard-profile-completion"
import { useJobs } from "@/lib/api/hooks/job"
import { JobList } from "@/components/jobs/job-list"
import { useSavedJobs, useSaveJob, useUnsaveJob } from "@/lib/api/hooks/saved-jobs"
import { useApplications } from "@/lib/api/hooks/application"
import { useRouter } from "next/navigation"
import JobsPage from "../jobs/page"
import { formatDistanceToNow } from "date-fns"
import { Badge } from "@/components/ui/badge"

export default function DashboardPage() {
  const router = useRouter()
  const { data: session } = useSession()
  const { profileData } = useDashboardContext()

  // Redirect admins to admin dashboard
  React.useEffect(() => {
    if (session?.user?.role === "admin" || session?.user?.role === "super-admin") {
      router.push("/admin")
    }
  }, [session, router])

  // Show loading or nothing while redirecting
  if (session?.user?.role === "admin" || session?.user?.role === "super-admin") {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  // For employers (alumni), show the jobs page content directly
  // Note: JobsPage component will handle its own redirects if accessed via /jobs route
  if (session?.user?.role === "alumni") {
    return <JobsPage />
  }

  // Get recommended jobs for students (latest active jobs)
  const { data: jobsData } = useJobs({
    status: "active",
    sortBy: "date",
    page: 1,
    limit: 6,
    enabled: session?.user?.role === "student",
  })

  // Get saved jobs for bookmark status
  const { data: savedJobsData } = useSavedJobs({
    enabled: session?.user?.role === "student",
  })
  const savedJobIds = React.useMemo(() => {
    return new Set((savedJobsData?.jobs || []).map((job: any) => job.id))
  }, [savedJobsData])

  // Get applications for statistics
  const { data: applicationsData } = useApplications({
    enabled: session?.user?.role === "student",
    limit: 100, // Get more to calculate stats
  })

  const saveJob = useSaveJob()
  const unsaveJob = useUnsaveJob()

  const jobs = jobsData?.jobs || []
  const applications = applicationsData?.applications || []

  // Calculate application statistics
  const applicationStats = React.useMemo(() => {
    const stats = {
      total: applications.length,
      pending: 0,
      underReview: 0,
      shortlisted: 0,
      awaitingAcceptance: 0, // Offer sent, waiting for response
      offerAccepted: 0,
      offerRejected: 0,
      rejected: 0,
    }

    applications.forEach((app: any) => {
      // Map database status values to stats keys
      switch (app.status) {
        case "pending":
          stats.pending++
          break
        case "under-review":
          stats.underReview++
          break
        case "shortlisted":
          stats.shortlisted++
          break
        case "awaiting-acceptance":
          stats.awaitingAcceptance++ // Offer sent by employer, waiting for response
          break
        case "offer-accepted":
          stats.offerAccepted++
          break
        case "offer-rejected":
          stats.offerRejected++
          break
        case "rejected":
          stats.rejected++
          break
      }
    })

    return stats
  }, [applications])

  // Get recent applications (last 5)
  const recentApplications = React.useMemo(() => {
    return applications.slice(0, 5)
  }, [applications])

  // Get applications with upcoming deadlines (within 7 days)
  const upcomingDeadlines = React.useMemo(() => {
    const now = new Date()
    const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)

    return applications
      .filter((app: any) => {
        const deadline = app.job?.deadline
        if (!deadline) return false
        const deadlineDate = new Date(deadline)
        return deadlineDate >= now && deadlineDate <= sevenDaysFromNow
      })
      .slice(0, 3)
  }, [applications])

  const completionData = React.useMemo(() => {
    return calculateProfileCompletion(profileData || undefined)
  }, [profileData])

  // Check if user is a newly created alumni (created in past 7 days)
  const isNewAlumni = React.useMemo(() => {
    if (session?.user?.role !== "alumni" || !profileData?.user?.createdAt) {
      return false
    }
    
    const createdAt = new Date(profileData.user.createdAt)
    const sevenDaysAgo = new Date()
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
    
    return createdAt >= sevenDaysAgo
  }, [session?.user?.role, profileData?.user?.createdAt])

  // Show profile completion for students or newly created alumni
  const shouldShowCompletion = 
    (session?.user?.role === "student" || isNewAlumni) && 
    completionData.completion < 100

  const handleJobClick = (id: string) => {
    router.push(`/jobs/${id}`)
  }

  const handleBookmark = (id: string) => {
    if (savedJobIds.has(id)) {
      unsaveJob.mutate(id)
    } else {
      saveJob.mutate({ jobId: id })
    }
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-bold">Dashboard</h1>
        <p className="text-sm sm:text-base text-muted-foreground">
          Welcome back, {profileData?.user?.firstName || session?.user?.name?.split(" ")[0] || "there"}!
        </p>
      </div>

      {/* Profile Completion Indicator - For students or newly created alumni (past 7 days) */}
      {shouldShowCompletion && (
        <DashboardProfileCompletion
          completion={completionData.completion}
          requiredFields={completionData.requiredFields}
          completedFields={completionData.completedFields}
        />
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">

        {/* Jobs Card - Only for Alumni */}
        {session?.user?.role === "alumni" && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Briefcase className="h-5 w-5" />
                Jobs
              </CardTitle>
              <CardDescription>
                Post and manage job listings
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ThemedLink href="/jobs" variant="default" className="w-full" rightIcon={ArrowRight}>
                Manage Jobs
              </ThemedLink>
            </CardContent>
          </Card>
        )}

        {/* Applications Card - Only for Students */}
        {session?.user?.role === "student" && (
          <>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Applications
                </CardTitle>
                <CardDescription>
                  Track your job applications
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-bold">{applicationStats.total}</span>

                  </div>

                  {applicationStats.total > 0 && (
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Pending</span>
                        <Badge variant="secondary">{applicationStats.pending}</Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Under Review</span>
                        <Badge variant="secondary">{applicationStats.underReview}</Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Shortlisted</span>
                        <Badge variant="secondary" className="bg-blue-100 text-blue-800">{applicationStats.shortlisted}</Badge>
                      </div>
                      {applicationStats.awaitingAcceptance > 0 && (
                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground">Awaiting Acceptance</span>
                          <Badge variant="default" className="bg-green-600">{applicationStats.awaitingAcceptance}</Badge>
                        </div>
                      )}
                      {applicationStats.offerAccepted > 0 && (
                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground">Offer Accepted</span>
                          <Badge variant="default" className="bg-emerald-600">{applicationStats.offerAccepted}</Badge>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </CardContent>
              <CardFooter>
              <ThemedLink href="/applications" variant="default" width="full" className="text-sm" rightIcon={ArrowRight}>
                      View All
                    </ThemedLink>
              </CardFooter>
            </Card>

            {/* Application Statistics Card */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Statistics
                </CardTitle>
                <CardDescription>
                  Your application overview
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Total Applications</span>
                    <span className="text-lg font-semibold">{applicationStats.total}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Success Rate</span>
                    <span className="text-lg font-semibold">
                      {applicationStats.total > 0
                        ? Math.round((applicationStats.shortlisted / applicationStats.total) * 100)
                        : 0}%
                    </span>
                  </div>
                  {applicationStats.offerAccepted > 0 && (
                    <div className="pt-2 border-t">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-green-600" />
                        <span className="text-sm font-medium text-green-600">
                          {applicationStats.offerAccepted} {applicationStats.offerAccepted === 1 ? 'offer' : 'offers'} accepted!
                        </span>
                      </div>
                    </div>
                  )}
                  {applicationStats.awaitingAcceptance > 0 && (
                    <div className="pt-2 border-t">
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-yellow-600" />
                        <span className="text-sm font-medium text-yellow-600">
                          {applicationStats.awaitingAcceptance} {applicationStats.awaitingAcceptance === 1 ? 'offer' : 'offers'} awaiting your response
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Browse Jobs Card */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Briefcase className="h-5 w-5" />
                  Browse Jobs
                </CardTitle>
                <CardDescription>
                  Discover new opportunities
                </CardDescription>
              </CardHeader>
              <CardFooter className="mt-auto">
                <ThemedLink href="/jobs/browse" variant="default" width="full" className="text-sm" rightIcon={ArrowRight}>
                  Explore Jobs
                </ThemedLink>
              </CardFooter>
            </Card>

            {/* Upcoming Deadlines Card */}
            {upcomingDeadlines.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="h-5 w-5" />
                    Upcoming Deadlines
                  </CardTitle>
                  <CardDescription>
                    Applications closing soon
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {upcomingDeadlines.map((app: any) => {
                      const deadline = new Date(app.job?.deadline)
                      return (
                        <div key={app.id} className="flex items-start justify-between p-2 rounded-md bg-muted/50">
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">{app.job?.title || 'Unknown Job'}</p>
                            <p className="text-xs text-muted-foreground">
                              {formatDistanceToNow(deadline, { addSuffix: true })}
                            </p>
                          </div>
                          <Badge variant="outline" className="ml-2 shrink-0">
                            {app.status}
                          </Badge>
                        </div>
                      )
                    })}
                    <ThemedLink href="/applications" variant="outline" className="w-full text-sm mt-2" rightIcon={ArrowRight}>
                      View All Applications
                    </ThemedLink>
                  </div>
                </CardContent>
              </Card>
            )}
          </>
        )}
      </div>

      {/* Recommended Jobs - Only for Students */}
      {session?.user?.role === "student" && (
        <div className="space-y-4 sm:space-y-6 pt-4 sm:pt-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
            <div>
              <h2 className="text-lg sm:text-xl font-semibold">Recommended Jobs</h2>
              <p className="text-xs sm:text-sm text-muted-foreground">Latest job opportunities for you</p>
            </div>
            <ThemedLink href="/jobs/browse" variant="outline" rightIcon={ArrowRight} className="w-full sm:w-auto">
              View All
            </ThemedLink>
          </div>
                      <JobList
              jobs={jobs as any}
              isLoading={!jobsData}
              onJobClick={handleJobClick}
              onJobBookmark={handleBookmark}
              savedJobIds={savedJobIds}
              layout="grid"
              showCompanyInfo={true}
              emptyMessage="No jobs available at the moment"
            />
        </div>
      )}
    </div>
  )
}

