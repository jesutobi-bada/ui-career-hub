"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import {
  Briefcase,
  MapPin,
  Coins,
  Calendar,
  Clock,
  Eye,
  Users,
  Building2,
  FileText,
  CheckCircle2,
  Bookmark,
  BookmarkCheck,
  Globe,
  Workflow,
} from "lucide-react"
import { ReportJobButton } from "./report-job-button"
import { cn } from "@/lib/utils"
import type { IJob } from "@/types/models"
import { ThemedButton } from "../custom"

interface JobWithDetails extends Omit<IJob, "postedById"> {
  id: string
  postedById: string | {
    id: string
    firstName: string
    lastName: string
    email: string
    image: string | null
    companyName?: string | null
    companyLogo?: string | null
    profilePictureUrl?: string | null
    position?: string | null
    website?: string | null
  }
}

interface JobDetailProps {
  job: JobWithDetails
  onEdit?: () => void
  onDelete?: () => void
  onApply?: () => void
  onViewApplications?: () => void
  onBookmark?: () => void
  showActions?: boolean
  showCompanyInfo?: boolean
  isSaved?: boolean
}

export function JobDetail({
  job,
  onEdit,
  onDelete,
  onApply,
  onViewApplications,
  onBookmark,
  showActions = false,
  showCompanyInfo = true,
  isSaved = false,
}: JobDetailProps) {
  const router = useRouter()

  // Get employer user ID for profile navigation
  const employerId =
    typeof job.postedById === "string"
      ? job.postedById
      : job.postedById.id

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "active":
        return "default"
      case "draft":
        return "secondary"
      case "closed":
        return "outline"
      case "expired":
        return "destructive"
      default:
        return "secondary"
    }
  }

  const getLocationIcon = (location: string) => {
    switch (location) {
      case "remote":
        return Globe
      case "on-site":
        return Building2
      case "hybrid":
        return Workflow
      default:
        return MapPin
    }
  }

  // Get company/employer name - prioritize profile data over account data
  // For organizations: always use companyName
  // For individuals: use firstName + lastName
  const companyName =
    typeof job.postedById === "string"
      ? "Company"
      : job.postedById.companyName // Organization profile takes priority
        ? job.postedById.companyName
        : `${job.postedById.firstName} ${job.postedById.lastName}` // Fallback to personal name only if no company name
  
  // Get employer avatar with priority: companyLogo > profilePictureUrl > image > initials
  const getEmployerAvatar = () => {
    if (typeof job.postedById === "string") return null
    
    // Priority order: companyLogo > profilePictureUrl > image
    return (
      job.postedById.companyLogo ||
      job.postedById.profilePictureUrl ||
      job.postedById.image ||
      null
    )
  }

  // Get initials for fallback
  // For organizations: use company name initials
  // For individuals: use firstName + lastName initials
  const getInitials = () => {
    if (typeof job.postedById === "string") return companyName[0] || "C"
    
    // If company name exists, use company name initials (for organizations)
    if (job.postedById.companyName) {
      const companyInitials = job.postedById.companyName
        .split(" ")
        .map((word: string) => word[0])
        .join("")
        .toUpperCase()
        .slice(0, 2) // Max 2 letters
      return companyInitials || companyName[0] || "C"
    }
    
    // Fallback to person's name initials (for individuals)
    const firstName = job.postedById.firstName || ""
    const lastName = job.postedById.lastName || ""
    return `${firstName[0] || ""}${lastName[0] || ""}`.toUpperCase() || companyName[0] || "C"
  }

  const employerAvatar = getEmployerAvatar()

  // Handle employer profile navigation
  const handleEmployerClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (employerId) {
      router.push(`/employers/${employerId}`)
    }
  }

  const isDeadlineNear = job.deadline
    ? new Date(job.deadline) < new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    : false

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader className="p-4 sm:p-6">
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 mb-3">
                <CardTitle className="text-xl sm:text-2xl break-words">{job.title}</CardTitle>
                {showActions && (
                  <Badge variant={getStatusBadgeVariant(job.status)} className="self-start sm:self-center shrink-0">
                    {job.status}
                  </Badge>
                )}
              </div>
              {showCompanyInfo && (
                <div 
                  className="flex items-center gap-2 sm:gap-3 mb-3 cursor-pointer hover:opacity-80 transition-opacity"
                  onClick={handleEmployerClick}
                >
                  <Avatar className="h-8 w-8 sm:h-10 sm:w-10 border border-primary hover:border-primary transition-colors shrink-0">
                    <AvatarImage src={employerAvatar || undefined} alt={companyName} />
                    <AvatarFallback className="bg-white text-primary font-semibold text-xs sm:text-sm">{getInitials()}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium hover:text-primary transition-colors truncate text-sm sm:text-base">{companyName}</p>
                    {/* For organizations, show company info; for individuals, show email */}
                    {typeof job.postedById !== "string" && (
                      <>
                        {job.postedById.companyName ? (
                          // For organizations, show position or website instead of personal email
                          job.postedById.position && (
                            <p className="text-xs sm:text-sm text-muted-foreground truncate">{job.postedById.position}</p>
                          )
                        ) : (
                          // For individuals, show email
                          <p className="text-xs sm:text-sm text-muted-foreground truncate">{job.postedById.email}</p>
                        )}
                      </>
                    )}
                  </div>
                </div>
              )}
              <div className="flex flex-wrap items-center gap-2 sm:gap-4 text-xs sm:text-sm text-muted-foreground">
                <span className="capitalize flex items-center gap-1.5 sm:gap-2">
                  <Briefcase className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
                  <span className="break-words">{job.jobType.replace("-", " ")}</span>
                </span>
                <span className="capitalize flex items-center gap-1.5 sm:gap-2">
                  {React.createElement(getLocationIcon(job.location), { className: "h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" })}
                  <span className="break-words">
                    {job.location.replace("-", " ")}
                    {job.locationDetails && ` • ${job.locationDetails}`}
                  </span>
                </span>
                {job.salaryMin && (
                  <span className="flex items-center gap-1.5 sm:gap-2">
                    <Coins className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
                    <span className="break-words">
                      {job.currency} {job.salaryMin.toLocaleString()}
                      {job.salaryMax && ` - ${job.salaryMax.toLocaleString()}`}
                    </span>
                  </span>
                )}
                {job.deadline && (
                  <span className={cn(
                    "flex items-center gap-1.5 sm:gap-2",
                    isDeadlineNear && "text-destructive font-medium"
                  )}>
                    <Calendar className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
                    <span className="break-words">
                      Deadline: {new Date(job.deadline).toLocaleDateString()}
                      {isDeadlineNear && " (Soon!)"}
                    </span>
                  </span>
                )}
              </div>
            </div>
            <div className="flex flex-col gap-2 shrink-0 w-full lg:w-auto">
              {showActions && onViewApplications && job.applicationCount > 0 && (
                <Button variant="outline" onClick={onViewApplications} className="w-full lg:w-auto">
                  <Users className="mr-2 h-4 w-4" />
                  <span className="hidden sm:inline">View Applications </span>
                  <span>({job.applicationCount})</span>
                </Button>
              )}
              {showActions && onEdit && (
                <Button variant="outline" onClick={onEdit} className="w-full lg:w-auto">
                  Edit Job
                </Button>
              )}
              {!showActions && (onApply || onBookmark) && job.status === "active" && (
                <div className="flex items-center gap-2">
                  {onBookmark && (
                    <ThemedButton
                      variant={isSaved ? "default" : "outline"}
                      size="icon"
                      onClick={onBookmark}
                      leftIcon={isSaved ? BookmarkCheck : Bookmark}
                      className={cn("h-9.5 w-9.5 shadow-none border border-primary shrink-0", isSaved && "text-white")}
                    />
                  )}
                  {onApply && (
                    <Button onClick={onApply} size="lg" className="flex-1">
                      Apply Now
                    </Button>
                  )}
                </div>
              )}
            </div>
          </div>
          {showActions && (
            <div className="flex flex-wrap items-center gap-3 sm:gap-4 pt-3 sm:pt-4 border-t text-xs sm:text-sm text-muted-foreground mt-4">
              <span className="flex items-center gap-1.5 sm:gap-2">
                <Eye className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
                {job.views || 0} views
              </span>
              <span className="flex items-center gap-1.5 sm:gap-2">
                <Users className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
                {job.applicationCount || 0} applications
              </span>
              <span className="flex items-center gap-1.5 sm:gap-2">
                <Clock className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
                Posted {new Date(job.createdAt).toLocaleDateString()}
              </span>
            </div>
          )}
        </CardHeader>
      </Card>

      {/* Description */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Job Description
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="prose prose-sm max-w-none">
            <p className="whitespace-pre-wrap text-sm lg:text-base text-balance">{job.description}</p>
          </div>
        </CardContent>
      </Card>

      {/* Requirements */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5" />
            Requirements
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="prose prose-sm max-w-none">
            <p className="whitespace-pre-wrap text-sm lg:text-base text-balance">{job.requirements}</p>
          </div>
        </CardContent>
      </Card>

      {/* Skills & Additional Info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {job.skills && job.skills.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Required Skills</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {job.skills.map((skill, index) => (
                  <Badge key={index} variant="secondary">
                    {skill}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {job.department && (
          <Card>
            <CardHeader>
              <CardTitle>Preferred Department</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <Building2 className="h-4 w-4 text-muted-foreground" />
                <span>{job.department}</span>
              </div>  
            </CardContent>
          </Card>
        )}
      </div>

      {/* Actions Footer */}
      {!showActions && (
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              {onApply && job.status === "active" ? (
                <>
                  <div>
                    <p className="font-medium mb-1">Interested in this position?</p>
                    <p className="text-sm text-muted-foreground">
                      Apply now and get your application reviewed quickly.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <ReportJobButton jobId={job.id} jobTitle={job.title} />
                    <Button onClick={onApply} size="lg">
                      Apply Now
                    </Button>
                  </div>
                </>
              ) : (
                <div className="flex items-center gap-2">
                  <ReportJobButton jobId={job.id} jobTitle={job.title} />
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

