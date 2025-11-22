"use client"

import * as React from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Activity, Search } from "lucide-react"
import { AdminActivityLogsList } from "@/components/admin/admin-activity-logs-list"

export default function AdminActivityLogsPage() {
  const router = useRouter()
  const { data: session, status } = useSession()
  const [activityType, setActivityType] = React.useState<string>("all")
  const [userId, setUserId] = React.useState<string>("")
  const [searchUserId, setSearchUserId] = React.useState<string>("")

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

  const handleSearch = () => {
    setUserId(searchUserId)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold">Activity Logs</h1>
          <p className="text-muted-foreground">
            Track all platform activities and user actions
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5" />
                System Activity
              </CardTitle>
              <CardDescription>
                View detailed logs of all user and system activities
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2">
                <Input
                  placeholder="User ID"
                  value={searchUserId}
                  onChange={(e) => setSearchUserId(e.target.value)}
                  className="w-[200px]"
                />
                <Button onClick={handleSearch} size="icon" variant="outline">
                  <Search className="h-4 w-4" />
                </Button>
              </div>
              <Select value={activityType} onValueChange={setActivityType}>
                <SelectTrigger className="w-[200px]">
                  <SelectValue placeholder="Filter by type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Activities</SelectItem>
                  <SelectItem value="user-login">User Login</SelectItem>
                  <SelectItem value="user-register">User Register</SelectItem>
                  <SelectItem value="profile-update">Profile Update</SelectItem>
                  <SelectItem value="job-create">Job Create</SelectItem>
                  <SelectItem value="job-update">Job Update</SelectItem>
                  <SelectItem value="job-delete">Job Delete</SelectItem>
                  <SelectItem value="application-submit">Application Submit</SelectItem>
                  <SelectItem value="admin-action">Admin Action</SelectItem>
                  <SelectItem value="report-submit">Report Submit</SelectItem>
                  <SelectItem value="report-resolve">Report Resolve</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <AdminActivityLogsList type={activityType} userId={userId || undefined} />
        </CardContent>
      </Card>
    </div>
  )
}

