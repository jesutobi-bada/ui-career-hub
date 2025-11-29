"use client"

import * as React from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { 
  Activity, 
  CheckCircle2, 
  Clock, 
  TrendingUp,
  Briefcase,
  FileText,
  Users
} from "lucide-react"
import { useQuery } from "@tanstack/react-query"
import axios from "axios"

type TimePeriod = "day" | "week" | "month"

interface AdminInsightsProps {
  period: TimePeriod
}

interface InsightsData {
  insights: {
    activeJobs: number
    pendingApplications: number
    acceptedApplications: number
    acceptanceRate: number
    jobPostingRate: number
    averageApplicationsPerJob: number
  }
  breakdowns: {
    topDepartments: Array<{ department: string; count: number }>
  }
}

export function AdminInsights({ period }: AdminInsightsProps) {
  const { data, isLoading } = useQuery<InsightsData>({
    queryKey: ["admin-stats", period],
    queryFn: async () => {
      const response = await axios.get(`/api/admin/stats?period=${period}`)
      return response.data
    },
  })

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <Card key={i}>
            <CardHeader>
              <div className="h-5 bg-muted animate-pulse rounded w-32"></div>
            </CardHeader>
            <CardContent>
              <div className="h-8 bg-muted animate-pulse rounded w-24"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  if (!data) return null

  const insights = [
    {
      title: "Active Jobs",
      value: data.insights.activeJobs,
      icon: Briefcase,
      color: "text-purple-600",
      bgColor: "bg-purple-50",
    },
    {
      title: "Pending Applications",
      value: data.insights.pendingApplications,
      icon: Clock,
      color: "text-yellow-600",
      bgColor: "bg-yellow-50",
    },
    {
      title: "Accepted Applications",
      value: data.insights.acceptedApplications,
      icon: CheckCircle2,
      color: "text-green-600",
      bgColor: "bg-green-50",
    },
    {
      title: "Acceptance Rate",
      value: `${data.insights.acceptanceRate.toFixed(1)}%`,
      icon: TrendingUp,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
    },
    {
      title: "Avg. Applications/Job",
      value: data.insights.averageApplicationsPerJob.toFixed(1),
      icon: Activity,
      color: "text-orange-600",
      bgColor: "bg-orange-50",
    },
  ]

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {insights.map((insight) => {
          const Icon = insight.icon
          return (
            <Card key={insight.title}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs sm:text-sm font-medium">{insight.title}</CardTitle>
                <div className={`p-1.5 sm:p-2 rounded-lg ${insight.bgColor}`}>
                  <Icon className={`h-3.5 w-3.5 sm:h-4 sm:w-4 ${insight.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-xl sm:text-2xl font-bold">{insight.value}</div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Top Departments */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Top Departments
          </CardTitle>
          <CardDescription>
            Most popular departments among students
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {data.breakdowns.topDepartments.length > 0 ? (
              data.breakdowns.topDepartments.map((dept, index) => (
                <div
                  key={dept.department}
                  className="flex items-center justify-between p-3 rounded-lg border"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary font-semibold">
                      {index + 1}
                    </div>
                    <span className="font-medium">{dept.department}</span>
                  </div>
                  <Badge variant="secondary">{dept.count} students</Badge>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">No department data available</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

