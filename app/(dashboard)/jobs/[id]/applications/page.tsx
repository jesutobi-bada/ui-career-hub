"use client"

import * as React from "react"
import { useParams, useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import axios from "axios"
import { ArrowLeft, Download, Eye, Mail, FileText, CheckCircle2, XCircle, Clock } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { formatDistanceToNow } from "date-fns"
import { toast } from "sonner"
import { useJob } from "@/lib/api/hooks/job"
import GoBackButton from "@/components/custom/go-back"

export default function JobApplicationsPage() {
  const params = useParams()
  const router = useRouter()
  const { data: session } = useSession()
  const jobId = (params?.id as string) || ""
  const queryClient = useQueryClient()
  const [statusFilter, setStatusFilter] = React.useState<string>("all")
  const [selectedApplication, setSelectedApplication] = React.useState<any>(null)
  const [page, setPage] = React.useState(1)

  const { data: jobData } = useJob(jobId)
  const { data: applicationsData, isLoading } = useQuery({
    queryKey: ["job-applications", jobId, statusFilter, page],
    queryFn: async () => {
      const params = new URLSearchParams()
      if (statusFilter !== "all") params.append("status", statusFilter)
      params.append("page", page.toString())
      params.append("limit", "20")
      const response = await axios.get(`/api/jobs/${jobId}/applications?${params.toString()}`)
      return response.data
    },
    enabled: !!jobId,
  })

  const [offerSalary, setOfferSalary] = React.useState<string>("")
  const [offerCurrency, setOfferCurrency] = React.useState<string>("NGN")
  const [acceptDialogOpen, setAcceptDialogOpen] = React.useState(false)
  const [applicationToAccept, setApplicationToAccept] = React.useState<any>(null)

  const updateApplicationStatus = useMutation({
    mutationFn: async ({ id, status, offerSalary, offerCurrency }: { 
      id: string
      status: string
      offerSalary?: number | null
      offerCurrency?: string | null
    }) => {
      return axios.patch(`/api/applications/${id}/status`, { 
        status,
        offerSalary: offerSalary !== undefined ? (offerSalary === null || offerSalary === 0 ? null : offerSalary) : undefined,
        offerCurrency: offerCurrency || null,
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["job-applications", jobId] })
      toast.success("Application status updated")
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || "Failed to update status")
    },
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case "awaiting-acceptance":
        return "bg-green-100 text-green-800" // Offer sent, waiting for response
      case "offer-accepted":
        return "bg-emerald-100 text-emerald-800"
      case "offer-rejected":
        return "bg-orange-100 text-orange-800"
      case "shortlisted":
        return "bg-blue-100 text-blue-800"
      case "under-review":
        return "bg-yellow-100 text-yellow-800"
      case "rejected":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const handleAcceptClick = (app: any) => {
    setApplicationToAccept(app)
    setOfferSalary("")
    setOfferCurrency(jobData?.job?.currency || "NGN")
    setAcceptDialogOpen(true)
  }

  const confirmAccept = () => {
    if (!applicationToAccept) return
    
    const salary = offerSalary ? parseFloat(offerSalary) : null
    updateApplicationStatus.mutate({
      id: applicationToAccept.id,
      status: "awaiting-acceptance",
      offerSalary: salary,
      offerCurrency: salary ? offerCurrency : null,
    }, {
      onSuccess: () => {
        setAcceptDialogOpen(false)
        setApplicationToAccept(null)
        setOfferSalary("")
      },
    })
  }

  const applications = applicationsData?.applications || []
  const pagination = applicationsData?.pagination

  return (
    <div className="space-y-4 sm:space-y-6 px-2 sm:px-0">
      <GoBackButton href="/jobs" />
      <div className="space-y-1">
        <h1 className="text-xl sm:text-2xl font-bold">Applications</h1>
        <p className="text-xs sm:text-sm md:text-base text-muted-foreground">
          View the applications for your job posting.
        </p>
      </div>

      <Card>
        <CardHeader className="p-4 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <CardTitle className="text-lg sm:text-xl">Applicants</CardTitle>
              <CardDescription className="text-xs sm:text-sm">
                {pagination?.total || 0} total application{pagination?.total !== 1 ? "s" : ""}
              </CardDescription>
            </div>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-[180px]">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="under-review">Under Review</SelectItem>
                  <SelectItem value="shortlisted">Shortlisted</SelectItem>
                  <SelectItem value="awaiting-acceptance">Awaiting Acceptance</SelectItem>
                  <SelectItem value="offer-accepted">Offer Accepted</SelectItem>
                  <SelectItem value="offer-rejected">Offer Rejected</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
              <Button
                variant="outline"
                className="w-full sm:w-auto"
                onClick={async () => {
                  try {
                    const response = await axios.get(`/api/admin/exports?type=applications&format=csv&jobId=${jobId}`, {
                      responseType: "blob",
                    })
                    const url = window.URL.createObjectURL(new Blob([response.data]))
                    const link = document.createElement("a")
                    link.href = url
                    link.setAttribute("download", `applications-${jobId}-${new Date().toISOString().split("T")[0]}.csv`)
                    document.body.appendChild(link)
                    link.click()
                    link.remove()
                    toast.success("Applications exported successfully")
                  } catch (error) {
                    toast.error("Failed to export applications")
                  }
                }}
              >
                <Download className="h-4 w-4 mr-2" />
                <span className="hidden sm:inline">Export</span>
                <span className="sm:hidden">Export CSV</span>
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-4 sm:p-6 pt-0">
          {isLoading ? (
            <div className="text-center py-8 text-sm sm:text-base text-muted-foreground">Loading applications...</div>
          ) : applications.length === 0 ? (
            <div className="text-center py-8 text-sm sm:text-base text-muted-foreground">
              No applications found
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="min-w-[200px]">Applicant</TableHead>
                      <TableHead className="hidden sm:table-cell">Department</TableHead>
                      <TableHead className="min-w-[120px]">Status</TableHead>
                      <TableHead className="hidden md:table-cell min-w-[120px]">Applied</TableHead>
                      <TableHead className="min-w-[140px]">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {applications.map((app: any) => (
                      <TableRow key={app.id}>
                        <TableCell className="min-w-[200px]">
                          <div className="flex items-center gap-2 sm:gap-3">
                            <Avatar className="h-8 w-8 sm:h-10 sm:w-10 shrink-0">
                              <AvatarImage src={app.applicant.image || undefined} />
                              <AvatarFallback className="text-xs">
                                {app.applicant.name.split(" ").map((n: string) => n[0]).join("")}
                              </AvatarFallback>
                            </Avatar>
                            <div className="min-w-0 flex-1">
                              <p className="font-medium text-sm sm:text-base truncate">{app.applicant.name}</p>
                              <p className="text-xs sm:text-sm text-muted-foreground truncate">{app.applicant.email}</p>
                              <p className="text-xs sm:hidden text-muted-foreground mt-0.5">
                                {app.applicant.department || "-"}
                                {app.applicant.graduationYear && ` (${app.applicant.graduationYear})`}
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="hidden sm:table-cell">
                          {app.applicant.department || "-"}
                          {app.applicant.graduationYear && ` (${app.applicant.graduationYear})`}
                        </TableCell>
                        <TableCell className="min-w-[120px]">
                          <Badge className={`${getStatusColor(app.status)} text-xs`} variant="secondary">
                            {app.status.replace("-", " ")}
                          </Badge>
                        </TableCell>
                        <TableCell className="hidden md:table-cell text-xs sm:text-sm text-muted-foreground min-w-[120px]">
                          {formatDistanceToNow(new Date(app.submittedAt), { addSuffix: true })}
                        </TableCell>
                        <TableCell className="min-w-[140px]">
                          <div className="flex items-center gap-1.5 sm:gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 w-8 p-0"
                              onClick={() => setSelectedApplication(app)}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            {app.status === "awaiting-acceptance" || app.status === "offer-accepted" || app.status === "offer-rejected" ? (
                              <Badge className={`${getStatusColor(app.status)} text-xs whitespace-nowrap`} variant="secondary">
                                {app.status === "awaiting-acceptance" ? "Awaiting" : app.status.replace("-", " ")}
                              </Badge>
                            ) : (
                              <Select
                                value={app.status}
                                onValueChange={(value) => {
                                  if (value === "awaiting-acceptance") {
                                    handleAcceptClick(app)
                                  } else {
                                    updateApplicationStatus.mutate({ id: app.id, status: value })
                                  }
                                }}
                              >
                                <SelectTrigger className="w-[120px] sm:w-[140px] h-8 text-xs sm:text-sm">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="pending">Pending</SelectItem>
                                  <SelectItem value="under-review">Under Review</SelectItem>
                                  <SelectItem value="shortlisted">Shortlisted</SelectItem>
                                  <SelectItem value="awaiting-acceptance">Send Offer</SelectItem>
                                  <SelectItem value="rejected">Rejected</SelectItem>
                                </SelectContent>
                              </Select>
                            )}
                          </div>
                          <p className="text-xs md:hidden text-muted-foreground mt-1">
                            {formatDistanceToNow(new Date(app.submittedAt), { addSuffix: true })}
                          </p>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              {pagination && pagination.pages > 1 && (
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mt-4 pt-4 border-t">
                  <p className="text-xs sm:text-sm text-muted-foreground">
                    Page {pagination.page} of {pagination.pages}
                  </p>
                  <div className="flex gap-2 w-full sm:w-auto">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1 sm:flex-initial"
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page === 1}
                    >
                      Previous
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1 sm:flex-initial"
                      onClick={() => setPage((p) => Math.min(pagination.pages, p + 1))}
                      disabled={page === pagination.pages}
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

      {/* Application Detail Dialog */}
      <Dialog open={!!selectedApplication} onOpenChange={() => setSelectedApplication(null)}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto w-[95vw] sm:w-full">
          <DialogHeader>
            <DialogTitle className="text-lg sm:text-xl">Application Details</DialogTitle>
            <DialogDescription className="text-xs sm:text-sm">
              Review applicant information and documents
            </DialogDescription>
          </DialogHeader>
          {selectedApplication && (
            <div className="space-y-4">
              <div className="flex items-center gap-3 sm:gap-4">
                <Avatar className="h-12 w-12 sm:h-16 sm:w-16 shrink-0">
                  <AvatarImage src={selectedApplication.applicant.image || undefined} />
                  <AvatarFallback className="text-sm sm:text-base">
                    {selectedApplication.applicant.name.split(" ").map((n: string) => n[0]).join("")}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold text-base sm:text-lg truncate">{selectedApplication.applicant.name}</h3>
                  <p className="text-xs sm:text-sm text-muted-foreground truncate">{selectedApplication.applicant.email}</p>
                  {selectedApplication.applicant.department && (
                    <p className="text-xs sm:text-sm text-muted-foreground truncate">
                      {selectedApplication.applicant.department}
                      {selectedApplication.applicant.graduationYear && ` • Class of ${selectedApplication.applicant.graduationYear}`}
                    </p>
                  )}
                </div>
              </div>
              {selectedApplication.coverLetter && (
                <div>
                  <h4 className="font-semibold text-sm sm:text-base mb-2">Cover Letter</h4>
                  <p className="text-xs sm:text-sm whitespace-pre-wrap break-words">{selectedApplication.coverLetter}</p>
                </div>
              )}
              {selectedApplication.resumeUrl && (
                <div>
                  <h4 className="font-semibold text-sm sm:text-base mb-2">Resume</h4>
                  <Button
                    variant="outline"
                    className="w-full sm:w-auto"
                    onClick={() => window.open(selectedApplication.resumeUrl, "_blank")}
                  >
                    <FileText className="h-4 w-4 mr-2" />
                    View Resume
                  </Button>
                </div>
              )}
              {selectedApplication.documents && selectedApplication.documents.length > 0 && (
                <div>
                  <h4 className="font-semibold text-sm sm:text-base mb-2">Additional Documents</h4>
                  <div className="space-y-2">
                    {selectedApplication.documents.map((doc: string, index: number) => (
                      <Button
                        key={index}
                        variant="outline"
                        className="w-full sm:w-auto"
                        onClick={() => window.open(doc, "_blank")}
                      >
                        <FileText className="h-4 w-4 mr-2" />
                        Document {index + 1}
                      </Button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Send Offer Dialog */}
      <Dialog open={acceptDialogOpen} onOpenChange={setAcceptDialogOpen}>
        <DialogContent className="w-[95vw] sm:w-full">
          <DialogHeader>
            <DialogTitle className="text-lg sm:text-xl">Send Job Offer</DialogTitle>
            <DialogDescription className="text-xs sm:text-sm">
              Send an offer to this applicant. You can optionally include a salary offer.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="offerSalary" className="text-sm">Salary Offer (Optional)</Label>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <Select value={offerCurrency} onValueChange={setOfferCurrency}>
                  <SelectTrigger className="w-full sm:w-[100px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="NGN">NGN</SelectItem>
                    <SelectItem value="USD">USD</SelectItem>
                    <SelectItem value="GBP">GBP</SelectItem>
                    <SelectItem value="EUR">EUR</SelectItem>
                  </SelectContent>
                </Select>
                <Input
                  id="offerSalary"
                  type="number"
                  placeholder="Enter salary amount"
                  value={offerSalary}
                  onChange={(e) => setOfferSalary(e.target.value)}
                  min="0"
                  step="0.01"
                  className="flex-1"
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Leave empty if no specific salary is being offered
              </p>
            </div>
          </div>
          <div className="flex flex-col-reverse sm:flex-row justify-end gap-2">
            <Button variant="outline" className="w-full sm:w-auto" onClick={() => setAcceptDialogOpen(false)}>
              Cancel
            </Button>
            <Button className="w-full sm:w-auto" onClick={confirmAccept}>
              Send Offer
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

