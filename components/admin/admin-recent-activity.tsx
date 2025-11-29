"use client"

import * as React from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { 
  Briefcase, 
  FileText, 
  User,
  Clock
} from "lucide-react"
import { formatDistanceToNow } from "date-fns"
import { useQuery } from "@tanstack/react-query"
import axios from "axios"

interface RecentActivityData {
  recentJobs: Array<{
    id: string
    title: string
    status: string
    createdAt: string
  }>
  recentApplications: Array<{
    id: string
    jobTitle: string
    applicantName: string
    status: string
    submittedAt: string
  }>
  recentUsers: Array<{
    id: string
    name: string
    role: string
    email: string
    createdAt: string
  }>
}

export function AdminRecentActivity() {
  const { data, isLoading } = useQuery<RecentActivityData>({
    queryKey: ["admin-stats", "activity"],
    queryFn: async () => {
      const response = await axios.get("/api/admin/stats?period=week")
      return response.data.recentActivity
    },
  })

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {[1, 2, 3].map((i) => (
          <Card key={i}>
            <CardHeader>
              <div className="h-6 bg-muted animate-pulse rounded w-32"></div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {[1, 2, 3].map((j) => (
                  <div key={j} className="h-16 bg-muted animate-pulse rounded"></div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  if (!data) return null

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
      case "accepted":
        return "bg-green-100 text-green-800"
      case "pending":
        return "bg-yellow-100 text-yellow-800"
      case "rejected":
      case "closed":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
      {/* Recent Jobs */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Briefcase className="h-5 w-5" />
            Recent Jobs
          </CardTitle>
          <CardDescription>Latest job postings</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {data.recentJobs.length > 0 ? (
              data.recentJobs.map((job) => (
                <div key={job.id} className="space-y-2">
                  <div className="flex items-start justify-between">
                    <p className="text-sm font-medium line-clamp-2">{job.title}</p>
                    <Badge className={getStatusColor(job.status)} variant="secondary">
                      {job.status}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    {formatDistanceToNow(new Date(job.createdAt), { addSuffix: true })}
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">No recent jobs</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Recent Applications */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Recent Applications
          </CardTitle>
          <CardDescription>Latest job applications</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {data.recentApplications.length > 0 ? (
              data.recentApplications.map((app) => (
                <div key={app.id} className="space-y-2">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{app.jobTitle}</p>
                      <p className="text-xs text-muted-foreground">{app.applicantName}</p>
                    </div>
                    <Badge className={getStatusColor(app.status)} variant="secondary">
                      {app.status}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    {formatDistanceToNow(new Date(app.submittedAt), { addSuffix: true })}
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">No recent applications</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Recent Users */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            Recent Users
          </CardTitle>
          <CardDescription>Newly registered users</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {data.recentUsers.length > 0 ? (
              data.recentUsers.map((user) => (
                <div key={user.id} className="space-y-2">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">{user.name}</p>
                      <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                    </div>
                    <Badge variant="outline">{user.role}</Badge>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    {formatDistanceToNow(new Date(user.createdAt), { addSuffix: true })}
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">No recent users</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

