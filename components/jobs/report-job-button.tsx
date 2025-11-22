"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Flag } from "lucide-react"
import { useMutation } from "@tanstack/react-query"
import axios from "axios"
import { toast } from "sonner"

interface ReportJobButtonProps {
  jobId: string
  jobTitle: string
}

export function ReportJobButton({ jobId, jobTitle }: ReportJobButtonProps) {
  const [open, setOpen] = React.useState(false)
  const [type, setType] = React.useState<string>("")
  const [reason, setReason] = React.useState("")
  const [description, setDescription] = React.useState("")

  const reportJob = useMutation({
    mutationFn: async (data: { jobId: string; type: string; reason: string; description?: string }) => {
      return axios.post("/api/reports", data)
    },
    onSuccess: () => {
      toast.success("Report submitted successfully. Thank you for helping keep our platform safe.")
      setOpen(false)
      setType("")
      setReason("")
      setDescription("")
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || "Failed to submit report")
    },
  })

  const handleSubmit = () => {
    if (!type || !reason.trim()) {
      toast.error("Please select a report type and provide a reason")
      return
    }
    reportJob.mutate({
      jobId,
      type,
      reason: reason.trim(),
      description: description.trim() || undefined,
    })
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="gap-2">
          <Flag className="h-4 w-4" />
          Report
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Report Job</DialogTitle>
          <DialogDescription>
            Report "{jobTitle}" if you believe it violates our community guidelines
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label>Report Type</Label>
            <Select value={type} onValueChange={setType}>
              <SelectTrigger>
                <SelectValue placeholder="Select a reason" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="spam">Spam</SelectItem>
                <SelectItem value="inappropriate">Inappropriate Content</SelectItem>
                <SelectItem value="fraudulent">Fraudulent</SelectItem>
                <SelectItem value="misleading">Misleading Information</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Reason *</Label>
            <Textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Please provide a brief reason for reporting this job..."
              rows={3}
              required
            />
          </div>
          <div>
            <Label>Additional Details (Optional)</Label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Any additional information that might help us review this report..."
              rows={3}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={reportJob.isPending}>
            {reportJob.isPending ? "Submitting..." : "Submit Report"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

