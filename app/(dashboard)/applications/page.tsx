"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Briefcase,
  Clock,
  FileText,
  Eye,
  Trash2,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Hourglass,
  ArrowUpDown,
} from "lucide-react"
import { formatDistanceToNow } from "date-fns"
import { useApplications, useWithdrawApplication } from "@/lib/api/hooks/application"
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

export default function ApplicationsPage() {
  const router = useRouter()
  const { data: session, status: sessionStatus } = useSession()
  const [statusFilter, setStatusFilter] = React.useState<string>("all")
  const [page, setPage] = React.useState(1)
  const [withdrawDialogOpen, setWithdrawDialogOpen] = React.useState(false)
  const [applicationToWithdraw, setApplicationToWithdraw] = React.useState<string | null>(null)

  const { data: applicationsData, isLoading } = useApplications({
    status: statusFilter !== "all" ? statusFilter : undefined,
    page,
    limit: 20,
    enabled: sessionStatus === "authenticated" && session?.user?.role === "student",
  })

  const withdrawApplication = useWithdrawApplication()

  const applications = applicationsData?.applications || []
  const pagination = applicationsData?.pagination

  // Calculate status counts (must be before conditional returns)
  const statusCounts = React.useMemo(() => {
    const counts = {
      all: applicationsData?.pagination?.total || 0,
      pending: 0,
      "under-review": 0,
      shortlisted: 0,
      accepted: 0,
      rejected: 0,
    }

    applications.forEach((app) => {
      if (app.status in counts) {
        counts[app.status as keyof typeof counts]++
      }
    })

    return counts
  }, [applicationsData, applications])

  // Redirect if not a student
  React.useEffect(() => {
    if (sessionStatus === "authenticated" && session?.user?.role !== "student") {
      router.push("/dashboard")
    }
  }, [sessionStatus, session, router])

  if (sessionStatus === "loading" || isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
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

  if (session?.user?.role !== "student") {
    return null
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "accepted":
        return <CheckCircle2 className="h-4 w-4 text-green-600" />
      case "rejected":
        return <XCircle className="h-4 w-4 text-red-600" />
      case "shortlisted":
        return <CheckCircle2 className="h-4 w-4 text-blue-600" />
      case "under-review":
        return <Hourglass className="h-4 w-4 text-yellow-600" />
      default:
        return <AlertCircle className="h-4 w-4 text-gray-600" />
    }
  }

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "accepted":
        return "default"
      case "shortlisted":
        return "secondary"
      case "under-review":
        return "outline"
      case "rejected":
        return "destructive"
      default:
        return "secondary"
    }
  }

  const handleWithdraw = (applicationId: string) => {
    setApplicationToWithdraw(applicationId)
    setWithdrawDialogOpen(true)
  }

  const confirmWithdraw = () => {
    if (applicationToWithdraw) {
      withdrawApplication.mutate(applicationToWithdraw, {
        onSuccess: () => {
          setWithdrawDialogOpen(false)
          setApplicationToWithdraw(null)
        },
      })
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-3xl font-bold">My Applications</h1>
        <p className="text-muted-foreground">
          Track your job applications and their status
        </p>
      </div>

      {/* Status Overview */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-2xl font-bold">{statusCounts.all}</p>
              <p className="text-sm text-muted-foreground">Total</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-2xl font-bold text-yellow-600">{statusCounts.pending}</p>
              <p className="text-sm text-muted-foreground">Pending</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-600">{statusCounts["under-review"]}</p>
              <p className="text-sm text-muted-foreground">Under Review</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-2xl font-bold text-green-600">{statusCounts.shortlisted}</p>
              <p className="text-sm text-muted-foreground">Shortlisted</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-2xl font-bold text-red-600">{statusCounts.rejected}</p>
              <p className="text-sm text-muted-foreground">Rejected</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Applications List */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Applications</CardTitle>
              <CardDescription>
                {pagination?.total || 0} total application{pagination?.total !== 1 ? "s" : ""}
              </CardDescription>
            </div>
            <Select value={statusFilter} onValueChange={(value) => {
              setStatusFilter(value)
              setPage(1)
            }}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="under-review">Under Review</SelectItem>
                <SelectItem value="shortlisted">Shortlisted</SelectItem>
                <SelectItem value="accepted">Accepted</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          {applications.length === 0 ? (
            <div className="text-center py-12">
              <Briefcase className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-lg font-medium mb-2">No applications found</p>
              <p className="text-sm text-muted-foreground mb-4">
                {statusFilter === "all"
                  ? "You haven't applied for any jobs yet."
                  : `No ${statusFilter.replace("-", " ")} applications.`}
              </p>
              <ThemedButton onClick={() => router.push("/jobs/browse")}>
                Browse Jobs
              </ThemedButton>
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Job Title</TableHead>
                    <TableHead>Company</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Applied</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {applications.map((app: any) => {
                    const job = app.job || {}
                    const employer = typeof job.postedById === "object" && job.postedById !== null
                      ? job.postedById
                      : null

                    const companyName = employer?.companyName || 
                      (employer ? `${employer.firstName} ${employer.lastName}` : "Company")

                    return (
                      <TableRow key={app.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium">{job.title || "Unknown Job"}</p>
                            {job.jobType && (
                              <p className="text-sm text-muted-foreground">
                                {job.jobType.replace("-", " ")}
                              </p>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {employer && typeof employer === "object" && (
                              <>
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
                                <span className="text-sm">{companyName}</span>
                              </>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={getStatusBadgeVariant(app.status)}
                            className="flex items-center gap-1.5 w-fit"
                          >
                            {getStatusIcon(app.status)}
                            {app.status.replace("-", " ")}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {formatDistanceToNow(new Date(app.submittedAt), { addSuffix: true })}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <ThemedButton
                              variant="ghost"
                              size="sm"
                              onClick={() => router.push(`/applications/${app.id}`)}
                            >
                              <Eye className="h-4 w-4" />
                            </ThemedButton>
                            {app.status === "pending" && (
                              <ThemedButton
                                variant="ghost"
                                size="sm"
                                onClick={() => handleWithdraw(app.id)}
                              >
                                <Trash2 className="h-4 w-4 text-destructive" />
                              </ThemedButton>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>

              {/* Pagination */}
              {pagination && pagination.totalPages > 1 && (
                <div className="flex items-center justify-between mt-4">
                  <p className="text-sm text-muted-foreground">
                    Page {pagination.page} of {pagination.totalPages}
                  </p>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page === 1}
                    >
                      Previous
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                      disabled={page === pagination.totalPages}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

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
            <AlertDialogCancel onClick={() => setApplicationToWithdraw(null)}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmWithdraw}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Withdraw
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

