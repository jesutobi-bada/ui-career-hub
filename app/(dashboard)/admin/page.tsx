"use client"

import * as React from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { 
  Activity,
  Flag,
  Settings
} from "lucide-react"
import { AdminStatsOverview } from "@/components/admin/admin-stats-overview"
import { AdminStatsCharts } from "@/components/admin/admin-stats-charts"
import { AdminInsights } from "@/components/admin/admin-insights"
import { AdminRecentActivity } from "@/components/admin/admin-recent-activity"

type TimePeriod = "day" | "week" | "month"

export default function AdminDashboardPage() {
  const router = useRouter()
  const { data: session, status } = useSession()
  const [period, setPeriod] = React.useState<TimePeriod>("week")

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
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <p className="text-muted-foreground">
            Platform statistics and insights
          </p>
        </div>
        <Select value={period} onValueChange={(value) => setPeriod(value as TimePeriod)}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Select period" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="day">Last 24 Hours</SelectItem>
            <SelectItem value="week">Last Week</SelectItem>
            <SelectItem value="month">Last Month</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="insights">Insights</TabsTrigger>
          <TabsTrigger value="activity">Recent Activity</TabsTrigger>
        </TabsList>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
          <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => router.push("/admin/reports")}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Flag className="h-5 w-5" />
                Reports
              </CardTitle>
              <CardDescription>Manage job reports</CardDescription>
            </CardHeader>
          </Card>
          <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => router.push("/admin/activity-logs")}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5" />
                Activity Logs
              </CardTitle>
              <CardDescription>View system activity</CardDescription>
            </CardHeader>
          </Card>
          <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => router.push("/configuration")}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Configuration
              </CardTitle>
              <CardDescription>Manage departments & skills</CardDescription>
            </CardHeader>
          </Card>
        </div>

        <TabsContent value="overview" className="space-y-6">
          <AdminStatsOverview period={period} />
          <AdminStatsCharts period={period} />
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <AdminStatsCharts period={period} />
        </TabsContent>

        <TabsContent value="insights" className="space-y-6">
          <AdminInsights period={period} />
        </TabsContent>

        <TabsContent value="activity" className="space-y-6">
          <AdminRecentActivity />
        </TabsContent>
      </Tabs>
    </div>
  )
}

