"use client"

import * as React from "react"
import { JobCard } from "./job-card"
import { Skeleton } from "@/components/ui/skeleton"
import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"

interface JobWithDetails {
  id: string
  title: string
  description: string
  jobType: string
  location: string
  locationDetails?: string | null
  salaryMin?: number | null
  salaryMax?: number | null
  currency?: string
  deadline?: Date | string | null
  status: string
  skills?: string[]
  views?: number
  applicationCount?: number
  createdAt: Date | string
  postedById: string | {
    id: string
    firstName: string
    lastName: string
    email: string
    image: string | null
  }
}

interface JobListProps {
  jobs: JobWithDetails[]
  isLoading?: boolean
  onJobClick?: (id: string) => void
  onJobEdit?: (id: string) => void
  onJobDelete?: (id: string) => void
  onJobApply?: (id: string) => void
  onJobBookmark?: (id: string) => void
  showActions?: boolean
  showCompanyInfo?: boolean
  layout?: "grid" | "list"
  emptyMessage?: string
  emptyAction?: React.ReactNode
  savedJobIds?: Set<string>
}

export function JobList({
  jobs,
  isLoading = false,
  onJobClick,
  onJobEdit,
  onJobDelete,
  onJobApply,
  onJobBookmark,
  showActions = false,
  // showCompanyInfo = true,
  layout = "list",
  emptyMessage = "No jobs found",
  emptyAction,
  savedJobIds = new Set(),
}: JobListProps) {
  if (isLoading) {
    return (
      <div className={cn(
        layout === "grid" ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" : "space-y-4"
      )}>
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <Card key={i}>
            <CardContent className="pt-6">
              <Skeleton className="h-6 w-3/4 mb-2" />
              <Skeleton className="h-4 w-full mb-2" />
              <Skeleton className="h-4 w-2/3 mb-4" />
              <div className="flex gap-2">
                <Skeleton className="h-6 w-20" />
                <Skeleton className="h-6 w-20" />
                <Skeleton className="h-6 w-20" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  if (jobs.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <p className="text-muted-foreground mb-4">{emptyMessage}</p>
          {emptyAction}
        </CardContent>
      </Card>
    )
  }

  return (
    <div className={cn(
      layout === "grid" ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" : "space-y-4"
    )}>
      {jobs.map((job) => (
        <JobCard
          key={job.id}
          job={job as any}
          onView={onJobClick}
          onEdit={onJobEdit}
          onDelete={onJobDelete}
          onApply={onJobApply}
          onBookmark={onJobBookmark}
          isSaved={savedJobIds.has(job.id)}
          showActions={showActions}
          // showCompanyInfo={showCompanyInfo}
        />
      ))}
    </div>
  )
}

