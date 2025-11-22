"use client"

import * as React from "react"
import { useParams, useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Building2, Globe, Briefcase, Mail, ArrowLeft } from "lucide-react"
import { apiClient } from "@/lib/api/client"
import { useQuery } from "@tanstack/react-query"
import { JobCard } from "@/components/jobs/job-card"
import { useSavedJobs, useSaveJob, useUnsaveJob } from "@/lib/api/hooks/saved-jobs"

interface EmployerProfile {
  id: string
  firstName: string
  lastName: string
  email: string
  image: string | null
  role: string
  profile: {
    type: "individual" | "organization"
    companyName: string | null
    companyLogoUrl: string | null
    position: string | null
    bio: string | null
    website: string | null
    profilePictureUrl: string | null
  } | null
  jobs?: Array<{
    id: string
    title: string
    description: string
    requirements: string
    jobType: string
    location: string
    locationDetails?: string | null
    salaryMin?: number | null
    salaryMax?: number | null
    currency?: string
    deadline?: Date | string | null
    status: string
    skills?: string[]
    department?: string | null
    views?: number
    applicationCount?: number
    createdAt: Date | string
    updatedAt?: Date | string
    postedById: {
      id: string
      firstName: string
      lastName: string
      email: string
      image: string | null
      companyName?: string | null
      companyLogo?: string | null
      profilePictureUrl?: string | null
    }
  }>
}

async function fetchEmployerProfile(userId: string): Promise<EmployerProfile> {
  const response = await apiClient.get<EmployerProfile>(`/users/${userId}/profile`, {
    headers: {
      "x-disable-error-toast": "true",
    },
  })
  return response.data
}

export default function EmployerProfilePage() {
  const params = useParams()
  const router = useRouter()
  const { data: session } = useSession()
  const employerId = (params?.id as string) || ""

  const { data: employer, isLoading, error } = useQuery({
    queryKey: ["employer-profile", employerId],
    queryFn: () => fetchEmployerProfile(employerId),
    enabled: !!employerId,
  })

  // Get saved jobs for bookmark status (only for students)
  const { data: savedJobsData } = useSavedJobs({
    enabled: session?.user?.role === "student",
  })
  const savedJobIds = React.useMemo(() => {
    return new Set((savedJobsData?.jobs || []).map((job: any) => job.id))
  }, [savedJobsData])

  const saveJob = useSaveJob()
  const unsaveJob = useUnsaveJob()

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

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Skeleton className="h-10 w-10 rounded-full" />
          <Skeleton className="h-8 w-48" />
        </div>
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-4">
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (error || !employer) {
    return (
      <div className="space-y-6">
        <Button variant="ghost" onClick={() => router.back()} className="mb-4">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>
        <Card>
          <CardContent className="pt-6">
            <p className="text-center text-muted-foreground">
              Employer profile not found or you don't have permission to view it.
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  const profile = employer.profile
  const isOrganization = profile?.type === "organization"
  const displayName = isOrganization 
    ? profile?.companyName || `${employer.firstName} ${employer.lastName}`
    : `${employer.firstName} ${employer.lastName}`
  const displayImage = isOrganization
    ? profile?.companyLogoUrl || employer.image
    : profile?.profilePictureUrl || employer.image
  const initials = isOrganization
    ? (profile?.companyName || displayName).substring(0, 2).toUpperCase()
    : `${employer.firstName[0] || ""}${employer.lastName[0] || ""}`.toUpperCase()

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <Button variant="ghost" onClick={() => router.back()} className="mb-4">
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back
      </Button>

      {/* Profile Header */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
            <Avatar className="h-24 w-24 border-2 border-primary">
              <AvatarImage src={displayImage || undefined} alt={displayName} />
              <AvatarFallback className="text-xl font-semibold">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-3xl font-bold">{displayName}</h1>
                {isOrganization && (
                  <Badge variant="secondary" className="ml-2">
                    Organization
                  </Badge>
                )}
                {!isOrganization && (
                  <Badge variant="outline" className="ml-2">
                    Individual
                  </Badge>
                )}
              </div>
              {profile?.position && (
                <p className="text-lg text-muted-foreground mb-2">{profile.position}</p>
              )}
              {profile?.bio && (
                <p className="text-muted-foreground mb-4">{profile.bio}</p>
              )}
              <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                {profile?.website && (
                  <a
                    href={profile.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 hover:text-primary transition-colors"
                  >
                    <Globe className="h-4 w-4" />
                    <span>Website</span>
                  </a>
                )}
                {employer.email && (
                  <a
                    href={`mailto:${employer.email}`}
                    className="flex items-center gap-2 hover:text-primary transition-colors"
                  >
                    <Mail className="h-4 w-4" />
                    <span>{employer.email}</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* About Section */}
      {profile?.bio && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              About
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground whitespace-pre-wrap">{profile.bio}</p>
          </CardContent>
        </Card>
      )}

      {/* Active Jobs Section */}
      {employer.jobs && employer.jobs.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Briefcase className="h-5 w-5" />
            <h2 className="text-2xl font-bold">Active Job Postings</h2>
            <Badge variant="secondary" className="ml-2">
              {employer.jobs.length}
            </Badge>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {employer.jobs.map((job) => (
              <JobCard
                key={job.id}
                job={job as any}
                onView={handleJobClick}
                onApply={session?.user?.role === "student" ? () => handleJobClick(job.id) : undefined}
                onBookmark={session?.user?.role === "student" ? () => handleBookmark(job.id) : undefined}
                isSaved={savedJobIds.has(job.id)}
                showCompanyInfo={false}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

