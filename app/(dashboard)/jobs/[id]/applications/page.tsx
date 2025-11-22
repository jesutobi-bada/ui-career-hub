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
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold">Applications</h1>
          <p className="text-muted-foreground">
            {jobData?.job?.title || "Loading..."}
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Applicants</CardTitle>
              <CardDescription>
                {pagination?.total || 0} total application{pagination?.total !== 1 ? "s" : ""}
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[180px]">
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
                Export
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground">Loading applications...</div>
          ) : applications.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No applications found
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Applicant</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Applied</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {applications.map((app: any) => (
                    <TableRow key={app.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar>
                            <AvatarImage src={app.applicant.image || undefined} />
                            <AvatarFallback>
                              {app.applicant.name.split(" ").map((n: string) => n[0]).join("")}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium">{app.applicant.name}</p>
                            <p className="text-sm text-muted-foreground">{app.applicant.email}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        {app.applicant.department || "-"}
                        {app.applicant.graduationYear && ` (${app.applicant.graduationYear})`}
                      </TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(app.status)} variant="secondary">
                          {app.status.replace("-", " ")}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {formatDistanceToNow(new Date(app.submittedAt), { addSuffix: true })}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setSelectedApplication(app)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          {app.status === "awaiting-acceptance" || app.status === "offer-accepted" || app.status === "offer-rejected" ? (
                            <Badge className={getStatusColor(app.status)} variant="secondary">
                              {app.status === "awaiting-acceptance" ? "Awaiting Acceptance" : app.status.replace("-", " ")}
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
                              <SelectTrigger className="w-[140px]">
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
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {pagination && pagination.pages > 1 && (
                <div className="flex items-center justify-between mt-4">
                  <p className="text-sm text-muted-foreground">
                    Page {pagination.page} of {pagination.pages}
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
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Application Details</DialogTitle>
            <DialogDescription>
              Review applicant information and documents
            </DialogDescription>
          </DialogHeader>
          {selectedApplication && (
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <Avatar className="h-16 w-16">
                  <AvatarImage src={selectedApplication.applicant.image || undefined} />
                  <AvatarFallback>
                    {selectedApplication.applicant.name.split(" ").map((n: string) => n[0]).join("")}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="font-semibold text-lg">{selectedApplication.applicant.name}</h3>
                  <p className="text-sm text-muted-foreground">{selectedApplication.applicant.email}</p>
                  {selectedApplication.applicant.department && (
                    <p className="text-sm text-muted-foreground">
                      {selectedApplication.applicant.department}
                      {selectedApplication.applicant.graduationYear && ` • Class of ${selectedApplication.applicant.graduationYear}`}
                    </p>
                  )}
                </div>
              </div>
              {selectedApplication.coverLetter && (
                <div>
                  <h4 className="font-semibold mb-2">Cover Letter</h4>
                  <p className="text-sm whitespace-pre-wrap">{selectedApplication.coverLetter}</p>
                </div>
              )}
              {selectedApplication.resumeUrl && (
                <div>
                  <h4 className="font-semibold mb-2">Resume</h4>
                  <Button
                    variant="outline"
                    onClick={() => window.open(selectedApplication.resumeUrl, "_blank")}
                  >
                    <FileText className="h-4 w-4 mr-2" />
                    View Resume
                  </Button>
                </div>
              )}
              {selectedApplication.documents && selectedApplication.documents.length > 0 && (
                <div>
                  <h4 className="font-semibold mb-2">Additional Documents</h4>
                  <div className="space-y-2">
                    {selectedApplication.documents.map((doc: string, index: number) => (
                      <Button
                        key={index}
                        variant="outline"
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
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Send Job Offer</DialogTitle>
            <DialogDescription>
              Send an offer to this applicant. You can optionally include a salary offer.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="offerSalary">Salary Offer (Optional)</Label>
              <div className="flex items-center gap-2">
                <Select value={offerCurrency} onValueChange={setOfferCurrency}>
                  <SelectTrigger className="w-[100px]">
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
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Leave empty if no specific salary is being offered
              </p>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setAcceptDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={confirmAccept}>
              Send Offer
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

