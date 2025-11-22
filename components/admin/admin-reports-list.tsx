"use client"

import * as React from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import axios from "axios"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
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
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { CheckCircle2, XCircle, Eye, AlertTriangle } from "lucide-react"
import { formatDistanceToNow } from "date-fns"
import { toast } from "sonner"

interface AdminReportsListProps {
  status: string
  type: string
}

export function AdminReportsList({ status, type }: AdminReportsListProps) {
  const queryClient = useQueryClient()
  const [selectedReport, setSelectedReport] = React.useState<any>(null)
  const [resolution, setResolution] = React.useState("")
  const [newStatus, setNewStatus] = React.useState<string>("pending")

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["admin-reports", status, type],
    queryFn: async () => {
      const params = new URLSearchParams()
      if (status !== "all") params.append("status", status)
      if (type !== "all") params.append("type", type)
      const response = await axios.get(`/api/reports?${params.toString()}`)
      return response.data
    },
  })

  const updateReport = useMutation({
    mutationFn: async ({ id, status, resolution }: { id: string; status: string; resolution?: string }) => {
      return axios.patch(`/api/reports/${id}`, { status, resolution: resolution || null })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-reports"] })
      setSelectedReport(null)
      setResolution("")
      toast.success("Report updated successfully")
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || "Failed to update report")
    },
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800"
      case "reviewed":
        return "bg-blue-100 text-blue-800"
      case "resolved":
        return "bg-green-100 text-green-800"
      case "dismissed":
        return "bg-gray-100 text-gray-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getTypeColor = (type: string) => {
    switch (type) {
      case "spam":
        return "bg-red-100 text-red-800"
      case "inappropriate":
        return "bg-orange-100 text-orange-800"
      case "fraudulent":
        return "bg-purple-100 text-purple-800"
      case "misleading":
        return "bg-yellow-100 text-yellow-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  if (isLoading) {
    return <div className="text-center py-8 text-muted-foreground">Loading reports...</div>
  }

  const reports = data?.reports || []

  return (
    <>
      <div className="space-y-4">
        {reports.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            No reports found
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Job</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Reason</TableHead>
                <TableHead>Reported By</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {reports.map((report: any) => (
                <TableRow key={report.id}>
                  <TableCell className="font-medium">{report.jobTitle}</TableCell>
                  <TableCell>
                    <Badge className={getTypeColor(report.type)} variant="secondary">
                      {report.type}
                    </Badge>
                  </TableCell>
                  <TableCell className="max-w-[200px] truncate">{report.reason}</TableCell>
                  <TableCell>{report.reportedBy?.name || "Unknown"}</TableCell>
                  <TableCell>
                    <Badge className={getStatusColor(report.status)} variant="secondary">
                      {report.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {formatDistanceToNow(new Date(report.createdAt), { addSuffix: true })}
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setSelectedReport(report)
                        setNewStatus(report.status)
                        setResolution(report.resolution || "")
                      }}
                    >
                      <Eye className="h-4 w-4 mr-1" />
                      Review
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      <Dialog open={!!selectedReport} onOpenChange={() => setSelectedReport(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Review Report</DialogTitle>
            <DialogDescription>
              Review the report details and take appropriate action
            </DialogDescription>
          </DialogHeader>
          {selectedReport && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Job Title</Label>
                  <p className="text-sm font-medium">{selectedReport.jobTitle}</p>
                </div>
                <div>
                  <Label>Report Type</Label>
                  <Badge className={getTypeColor(selectedReport.type)} variant="secondary">
                    {selectedReport.type}
                  </Badge>
                </div>
                <div>
                  <Label>Reason</Label>
                  <p className="text-sm">{selectedReport.reason}</p>
                </div>
                <div>
                  <Label>Reported By</Label>
                  <p className="text-sm">{selectedReport.reportedBy?.name}</p>
                </div>
                {selectedReport.description && (
                  <div className="col-span-2">
                    <Label>Description</Label>
                    <p className="text-sm">{selectedReport.description}</p>
                  </div>
                )}
              </div>
              <div>
                <Label>Status</Label>
                <Select value={newStatus} onValueChange={setNewStatus}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="reviewed">Reviewed</SelectItem>
                    <SelectItem value="resolved">Resolved</SelectItem>
                    <SelectItem value="dismissed">Dismissed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Resolution Notes</Label>
                <Textarea
                  value={resolution}
                  onChange={(e) => setResolution(e.target.value)}
                  placeholder="Add resolution notes..."
                  rows={3}
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedReport(null)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                updateReport.mutate({
                  id: selectedReport.id,
                  status: newStatus,
                  resolution,
                })
              }}
              disabled={updateReport.isPending}
            >
              {updateReport.isPending ? "Updating..." : "Update Report"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}

