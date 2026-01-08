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
import { Eye, AlertCircle, MessageSquare } from "lucide-react"
import { formatDistanceToNow } from "date-fns"
import { toast } from "sonner"

interface AdminFeedbackListProps {
  status: string
  type: string
  priority: string
}

export function AdminFeedbackList({ status, type, priority }: AdminFeedbackListProps) {
  const queryClient = useQueryClient()
  const [selectedFeedback, setSelectedFeedback] = React.useState<any>(null)
  const [response, setResponse] = React.useState("")
  const [newStatus, setNewStatus] = React.useState<string>("pending")
  const [newPriority, setNewPriority] = React.useState<string>("medium")

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["admin-feedback", status, type, priority],
    queryFn: async () => {
      const params = new URLSearchParams()
      if (status !== "all") params.append("status", status)
      if (type !== "all") params.append("type", type)
      if (priority !== "all") params.append("priority", priority)
      const response = await axios.get(`/api/feedback?${params.toString()}`)
      return response.data
    },
  })

  const updateFeedback = useMutation({
    mutationFn: async ({ id, status, response, priority }: { id: string; status: string; response?: string; priority?: string }) => {
      return axios.patch(`/api/feedback/${id}`, { status, response: response || null, priority })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-feedback"] })
      setSelectedFeedback(null)
      setResponse("")
      toast.success("Feedback updated successfully")
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || "Failed to update feedback")
    },
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400"
      case "reviewed":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400"
      case "resolved":
        return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
      case "dismissed":
        return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-400"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-400"
    }
  }

  const getTypeColor = (type: string) => {
    switch (type) {
      case "sexual-assault":
        return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
      case "harassment":
        return "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400"
      case "complaint":
        return "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400"
      case "technical-issue":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400"
      case "suggestion":
        return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-400"
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "urgent":
        return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
      case "high":
        return "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400"
      case "medium":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400"
      case "low":
        return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-400"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-400"
    }
  }

  const getTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      general: "General",
      "sexual-assault": "Sexual Assault",
      harassment: "Harassment",
      "technical-issue": "Technical Issue",
      suggestion: "Suggestion",
      complaint: "Complaint",
      other: "Other",
    }
    return labels[type] || type
  }

  if (isLoading) {
    return <div className="text-center py-8 text-muted-foreground">Loading feedback...</div>
  }

  const feedbacks = data?.feedbacks || []

  return (
    <>
      <div className="space-y-4">
        {feedbacks.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            No feedback found
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Type</TableHead>
                  <TableHead>Subject</TableHead>
                  <TableHead>Submitted By</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {feedbacks.map((feedback: any) => (
                  <TableRow key={feedback.id}>
                    <TableCell>
                      <Badge className={getTypeColor(feedback.type)} variant="secondary">
                        {getTypeLabel(feedback.type)}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-medium max-w-[200px] truncate">
                      {feedback.subject}
                    </TableCell>
                    <TableCell>
                      {feedback.submittedBy ? (
                        <div className="text-sm">
                          <p className="font-medium">{feedback.submittedBy.name}</p>
                          <p className="text-muted-foreground text-xs">{feedback.submittedBy.email}</p>
                        </div>
                      ) : (
                        <div className="text-sm">
                          <p className="text-muted-foreground">Anonymous</p>
                          {feedback.email && (
                            <p className="text-muted-foreground text-xs">{feedback.email}</p>
                          )}
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge className={getPriorityColor(feedback.priority)} variant="secondary">
                        {feedback.priority}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(feedback.status)} variant="secondary">
                        {feedback.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {formatDistanceToNow(new Date(feedback.createdAt), { addSuffix: true })}
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setSelectedFeedback(feedback)
                          setNewStatus(feedback.status)
                          setNewPriority(feedback.priority)
                          setResponse(feedback.response || "")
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
          </div>
        )}
      </div>

      <Dialog open={!!selectedFeedback} onOpenChange={() => setSelectedFeedback(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5" />
              Review Feedback
            </DialogTitle>
            <DialogDescription>
              Review the feedback details and respond appropriately
            </DialogDescription>
          </DialogHeader>
          {selectedFeedback && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label>Feedback Type</Label>
                  <div className="mt-1">
                    <Badge className={getTypeColor(selectedFeedback.type)} variant="secondary">
                      {getTypeLabel(selectedFeedback.type)}
                    </Badge>
                  </div>
                </div>
                <div>
                  <Label>Priority</Label>
                  <Select value={newPriority} onValueChange={setNewPriority}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="urgent">Urgent</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Subject</Label>
                  <p className="text-sm font-medium mt-1">{selectedFeedback.subject}</p>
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
                  <Label>Submitted By</Label>
                  {selectedFeedback.submittedBy ? (
                    <div className="text-sm mt-1">
                      <p className="font-medium">{selectedFeedback.submittedBy.name}</p>
                      <p className="text-muted-foreground">{selectedFeedback.submittedBy.email}</p>
                    </div>
                  ) : (
                    <div className="text-sm mt-1">
                      <p className="text-muted-foreground">Anonymous</p>
                      {selectedFeedback.email && (
                        <p className="text-muted-foreground">{selectedFeedback.email}</p>
                      )}
                    </div>
                  )}
                </div>
                <div>
                  <Label>Submitted</Label>
                  <p className="text-sm text-muted-foreground mt-1">
                    {formatDistanceToNow(new Date(selectedFeedback.createdAt), { addSuffix: true })}
                  </p>
                </div>
              </div>
              <div>
                <Label>Message</Label>
                <div className="mt-1 p-3 bg-muted rounded-lg">
                  <p className="text-sm whitespace-pre-wrap">{selectedFeedback.message}</p>
                </div>
              </div>
              {selectedFeedback.response && (
                <div>
                  <Label>Previous Response</Label>
                  <div className="mt-1 p-3 bg-muted rounded-lg">
                    <p className="text-sm whitespace-pre-wrap">{selectedFeedback.response}</p>
                  </div>
                </div>
              )}
              <div>
                <Label>Admin Response</Label>
                <Textarea
                  value={response}
                  onChange={(e) => setResponse(e.target.value)}
                  placeholder="Add your response to the feedback..."
                  rows={4}
                  className="mt-1"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  This response will be visible to the user if they check their feedback status.
                </p>
              </div>
              {(selectedFeedback.type === "sexual-assault" || selectedFeedback.type === "harassment") && (
                <div className="flex items-start gap-2 p-3 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-lg">
                  <AlertCircle className="h-4 w-4 text-amber-600 dark:text-amber-400 mt-0.5 flex-shrink-0" />
                  <div className="text-xs sm:text-sm text-amber-800 dark:text-amber-200">
                    <p className="font-semibold mb-1">High Priority Feedback</p>
                    <p>
                      This feedback requires immediate attention. Ensure appropriate action is taken.
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedFeedback(null)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                updateFeedback.mutate({
                  id: selectedFeedback.id,
                  status: newStatus,
                  response,
                  priority: newPriority,
                })
              }}
              disabled={updateFeedback.isPending}
            >
              {updateFeedback.isPending ? "Updating..." : "Update Feedback"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}




