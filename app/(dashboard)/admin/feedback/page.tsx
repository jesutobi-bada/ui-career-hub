"use client"

import * as React from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { MessageSquare, ArrowLeft } from "lucide-react"
import { AdminFeedbackList } from "@/components/admin/admin-feedback-list"
import { ThemedLink } from "@/components/custom"

export default function AdminFeedbackPage() {
  const router = useRouter()
  const { data: session, status } = useSession()
  const [feedbackStatus, setFeedbackStatus] = React.useState<string>("pending")
  const [feedbackType, setFeedbackType] = React.useState<string>("all")
  const [priority, setPriority] = React.useState<string>("all")

  React.useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login")
      return
    }

    if (status === "authenticated") {
      const isAdmin = session?.user?.role === "admin" || session?.user?.role === "super-admin"
      if (!isAdmin) {
        router.push("/forbidden")
      }
    }
  }, [session, status, router])

  if (status === "loading") {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  const isAdmin = session?.user?.role === "admin" || session?.user?.role === "super-admin"
  if (!isAdmin) {
    return null
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col gap-3 sm:gap-4">
      <ThemedLink variant="ghost" size="sm" width="fit" href="/jobs" leftIcon={ArrowLeft}>
        Go back
      </ThemedLink>
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Feedback Management</h1>
          <p className="text-sm sm:text-base text-muted-foreground">
            Review and manage user feedback
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4">
            <div>
              <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                <MessageSquare className="h-4 w-4 sm:h-5 sm:w-5" />
                User Feedback
              </CardTitle>
              <CardDescription className="text-xs sm:text-sm">
                Review user feedback and respond appropriately. Urgent matters are prioritized.
              </CardDescription>
            </div>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <Select value={feedbackType} onValueChange={setFeedbackType}>
                <SelectTrigger className="w-full sm:w-[180px]">
                  <SelectValue placeholder="Filter by type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="general">General</SelectItem>
                  <SelectItem value="sexual-assault">Sexual Assault</SelectItem>
                  <SelectItem value="harassment">Harassment</SelectItem>
                  <SelectItem value="technical-issue">Technical Issue</SelectItem>
                  <SelectItem value="suggestion">Suggestion</SelectItem>
                  <SelectItem value="complaint">Complaint</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
              <Select value={priority} onValueChange={setPriority}>
                <SelectTrigger className="w-full sm:w-[180px]">
                  <SelectValue placeholder="Filter by priority" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Priorities</SelectItem>
                  <SelectItem value="urgent">Urgent</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                </SelectContent>
              </Select>
              <Select value={feedbackStatus} onValueChange={setFeedbackStatus}>
                <SelectTrigger className="w-full sm:w-[180px]">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="reviewed">Reviewed</SelectItem>
                  <SelectItem value="resolved">Resolved</SelectItem>
                  <SelectItem value="dismissed">Dismissed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <AdminFeedbackList status={feedbackStatus} type={feedbackType} priority={priority} />
        </CardContent>
      </Card>
    </div>
  )
}



