"use client"

import * as React from "react"
import { useParams, useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Briefcase,
  MapPin,
  Clock,
  Calendar,
  Coins,
  FileText,
  Download,
  ArrowLeft,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Hourglass,
  Trash2,
  Building2,
  Eye,
} from "lucide-react"
import { formatDistanceToNow, format } from "date-fns"
import { useApplication, useWithdrawApplication, useRejectOffer, useAcceptOffer } from "@/lib/api/hooks/application"
import { ThemedButton } from "@/components/custom"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { cn } from "@/lib/utils"
import { JobCard } from "@/components/jobs/job-card"

export default function ApplicationDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { data: session } = useSession()
  const applicationId = (params?.id as string) || ""
  const [withdrawDialogOpen, setWithdrawDialogOpen] = React.useState(false)

  const { data: applicationData, isLoading } = useApplication(applicationId)
  const withdrawApplication = useWithdrawApplication()
  const rejectOffer = useRejectOffer()
  const acceptOffer = useAcceptOffer()
  const [rejectDialogOpen, setRejectDialogOpen] = React.useState(false)
  const [acceptDialogOpen, setAcceptDialogOpen] = React.useState(false)

  const handleWithdraw = () => {
    setWithdrawDialogOpen(true)
  }

  const confirmWithdraw = () => {
    withdrawApplication.mutate(applicationId, {
      onSuccess: () => {
        router.push("/applications")
      },
    })
  }

  const handleReject = () => {
    setRejectDialogOpen(true)
  }

  const confirmReject = () => {
    rejectOffer.mutate(applicationId, {
      onSuccess: () => {
        // Refresh the application data
        window.location.reload()
      },
    })
  }

  const handleAccept = () => {
    setAcceptDialogOpen(true)
  }

  const confirmAccept = () => {
    acceptOffer.mutate(applicationId, {
      onSuccess: () => {
        // Refresh the application data
        window.location.reload()
      },
    })
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-4">
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-32 w-full" />
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!applicationData?.application) {
    return (
      <div className="space-y-6">
        <Card>
          <CardContent className="pt-6">
            <p className="text-center text-muted-foreground">Application not found</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  const application = applicationData.application
  const job = application.job || {}
  const employer = job.postedById && typeof job.postedById === "object" ? job.postedById : null

  const companyName = employer?.companyName || 
    (employer ? `${employer.firstName} ${employer.lastName}` : "Company")

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "awaiting-acceptance":
        return <CheckCircle2 className="h-5 w-5 text-green-600" /> // Offer sent, waiting for response
      case "offer-accepted":
        return <CheckCircle2 className="h-5 w-5 text-emerald-600" />
      case "rejected":
      case "offer-rejected":
        return <XCircle className="h-5 w-5 text-red-600" />
      case "shortlisted":
        return <CheckCircle2 className="h-5 w-5 text-blue-600" />
      case "under-review":
        return <Hourglass className="h-5 w-5 text-yellow-600" />
      default:
        return <AlertCircle className="h-5 w-5 text-gray-600" />
    }
  }

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "awaiting-acceptance":
        return "default" // Offer sent, waiting for response
      case "offer-accepted":
        return "default"
      case "shortlisted":
        return "secondary"
      case "under-review":
        return "outline"
      case "rejected":
      case "offer-rejected":
        return "destructive"
      default:
        return "secondary"
    }
  }

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <ThemedButton variant="ghost" onClick={() => router.back()} className="mb-4" leftIcon={ArrowLeft}>
        Back
      </ThemedButton>

      {/* Application Status */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {getStatusIcon(application.status)}
              <div>
                <CardTitle>Application Status</CardTitle>
                <CardDescription>
                  Submitted {formatDistanceToNow(new Date(application.submittedAt), { addSuffix: true })}
                </CardDescription>
              </div>
            </div>
            <Badge variant={getStatusBadgeVariant(application.status)} className="text-base px-3 py-1">
              {application.status.replace("-", " ")}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          {application.status === "pending" && (
            <div className="rounded-lg bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 p-4">
              <p className="text-sm text-yellow-800 dark:text-yellow-200">
                Your application is pending review by the employer.
              </p>
            </div>
          )}
          {application.status === "under-review" && (
            <div className="rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 p-4">
              <p className="text-sm text-blue-800 dark:text-blue-200">
                Your application is currently under review.
              </p>
            </div>
          )}
          {application.status === "shortlisted" && (
            <div className="rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 p-4">
              <p className="text-sm text-green-800 dark:text-green-200">
                Congratulations! You've been shortlisted for this position.
              </p>
            </div>
          )}
          {application.status === "awaiting-acceptance" && (
            <div className="rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 p-4 space-y-3">
              <p className="text-sm text-green-800 dark:text-green-200 font-medium">
                🎉 Congratulations! You've received a job offer!
              </p>
              {(application as any).offerSalary && (
                <div className="bg-white/50 dark:bg-black/20 rounded p-3">
                  <p className="text-sm font-semibold text-green-900 dark:text-green-100 mb-1">Salary Offer:</p>
                  <p className="text-lg font-bold text-green-800 dark:text-green-200">
                    {(application as any).offerCurrency || job.currency || "NGN"} {(application as any).offerSalary.toLocaleString()}
                  </p>
                </div>
              )}
              <p className="text-xs text-green-700 dark:text-green-300">
                Please review the offer and respond below.
              </p>
            </div>
          )}
          {application.status === "offer-accepted" && (
            <div className="rounded-lg bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 p-4">
              <p className="text-sm text-emerald-800 dark:text-emerald-200 font-medium">
                ✅ You have accepted this job offer! Congratulations!
              </p>
            </div>
          )}
          {application.status === "offer-rejected" && (
            <div className="rounded-lg bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 p-4">
              <p className="text-sm text-orange-800 dark:text-orange-200">
                You have declined this job offer.
              </p>
            </div>
          )}
          {application.status === "rejected" && (
            <div className="rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-4">
              <p className="text-sm text-red-800 dark:text-red-200">
                Unfortunately, your application was not selected for this position.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Job Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Briefcase className="h-5 w-5" />
            Job Details
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <h3 className="text-xl font-semibold mb-2">{job.title || "Unknown Job"}</h3>
              {employer && (
                <div className="flex items-center gap-2 mb-3">
                  <Avatar className="h-8 w-8">
                    <AvatarImage
                      src={
                        employer.companyLogo ||
                        employer.profilePictureUrl ||
                        employer.image ||
                        undefined
                      }
                    />
                    <AvatarFallback className="text-xs">
                      {companyName.substring(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <span className="text-sm font-medium">{companyName}</span>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              {job.jobType && (
                <div className="flex items-center gap-2">
                  <Briefcase className="h-4 w-4 text-muted-foreground" />
                  <span className="capitalize">{job.jobType.replace("-", " ")}</span>
                </div>
              )}
              {job.location && (
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span className="capitalize">{job.location.replace("-", " ")}</span>
                  {job.locationDetails && ` • ${job.locationDetails}`}
                </div>
              )}
              {job.salaryMin && (
                <div className="flex items-center gap-2">
                  <Coins className="h-4 w-4 text-muted-foreground" />
                  <span>
                    {job.currency} {job.salaryMin.toLocaleString()}
                    {job.salaryMax && ` - ${job.salaryMax.toLocaleString()}`}
                  </span>
                </div>
              )}
              {job.deadline && (
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span>Deadline: {format(new Date(job.deadline), "MMM dd, yyyy")}</span>
                </div>
              )}
            </div>

            <ThemedButton
              variant="outline"
              onClick={() => router.push(`/jobs/${application.jobId}`)}
              className="mt-4"
              leftIcon={Eye}
            >
              View Job Details
            </ThemedButton>
          </div>
        </CardContent>
      </Card>

      {/* Application Details */}
      <Card>
        <CardHeader>
          <CardTitle>Application Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Cover Letter */}
          {application.coverLetter && (
            <div>
              <h4 className="font-semibold mb-2 flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Cover Letter
              </h4>
              <div className="prose prose-sm max-w-none">
                <p className="whitespace-pre-wrap text-muted-foreground">
                  {application.coverLetter}
                </p>
              </div>
            </div>
          )}

          {/* Resume */}
          {application.resumeUrl && (
            <div>
              <h4 className="font-semibold mb-2 flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Resume/CV
              </h4>
              <ThemedButton
                variant="outline"
                onClick={() => window.open(application.resumeUrl!, "_blank")}
                leftIcon={Download}
              >
                View Resume
              </ThemedButton>
            </div>
          )}

          {/* Additional Documents */}
          {application.documents && application.documents.length > 0 && (
            <div>
              <h4 className="font-semibold mb-2 flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Additional Documents
              </h4>
              <div className="space-y-2">
                {application.documents.map((doc: string, index: number) => (
                  <ThemedButton
                    key={index}
                    variant="outline"
                    onClick={() => window.open(doc, "_blank")}
                    className="w-full justify-start"
                  >
                    <FileText className="mr-2 h-4 w-4" />
                    Document {index + 1}
                  </ThemedButton>
                ))}
              </div>
            </div>
          )}

          {/* Application Info */}
          <div className="pt-4 border-t space-y-2 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              <span>Submitted: {format(new Date(application.submittedAt), "PPp")}</span>
            </div>
            {application.updatedAt && (
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                <span>Last updated: {format(new Date(application.updatedAt), "PPp")}</span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      {application.status === "pending" && (
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium mb-1">Want to withdraw this application?</p>
                <p className="text-sm text-muted-foreground">
                  You can withdraw your application while it's still pending review.
                </p>
              </div>
              <ThemedButton variant="destructive" onClick={handleWithdraw} leftIcon={Trash2}>
                Withdraw Application
              </ThemedButton>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Accept/Reject Offer Actions */}
      {application.status === "awaiting-acceptance" && (
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-4">
              <div>
                <p className="font-medium mb-1">Respond to Offer</p>
                <p className="text-sm text-muted-foreground">
                  Please review the offer details above and respond accordingly.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <ThemedButton 
                  variant="default" 
                  onClick={handleAccept} 
                  leftIcon={CheckCircle2}
                  className="flex-1"
                >
                  Accept Offer
                </ThemedButton>
                <ThemedButton 
                  variant="destructive" 
                  onClick={handleReject} 
                  leftIcon={XCircle}
                  className="flex-1"
                >
                  Reject Offer
                </ThemedButton>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Withdraw Confirmation Dialog */}
      <AlertDialog open={withdrawDialogOpen} onOpenChange={setWithdrawDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Withdraw Application?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to withdraw this application? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmWithdraw}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Withdraw
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Accept Offer Confirmation Dialog */}
      <AlertDialog open={acceptDialogOpen} onOpenChange={setAcceptDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Accept Job Offer?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to accept this job offer? This will confirm your acceptance and notify the employer. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmAccept}
              className="bg-green-600 text-white hover:bg-green-700"
            >
              Accept Offer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Reject Offer Confirmation Dialog */}
      <AlertDialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Reject Job Offer?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to reject this job offer? This will mark the application as rejected and notify the employer. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmReject}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Reject Offer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

