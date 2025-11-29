"use client"

import * as React from "react"
import { useParams, useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area"
import { ArrowLeft, TrendingUp, Eye, Users, CheckCircle2 } from "lucide-react"
import { useQuery } from "@tanstack/react-query"
import axios from "axios"
import { useJob } from "@/lib/api/hooks/job"
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts"
import GoBackButton from "@/components/custom/go-back"

export default function JobAnalyticsPage() {
  const params = useParams()
  const router = useRouter()
  const { data: session } = useSession()
  const jobId = (params?.id as string) || ""

  const { data: jobData } = useJob(jobId)
  const { data: analyticsData, isLoading } = useQuery({
    queryKey: ["job-analytics", jobId],
    queryFn: async () => {
      const response = await axios.get(`/api/jobs/${jobId}/analytics`)
      return response.data
    },
    enabled: !!jobId,
  })

  if (isLoading) {
    return (
      <div className="space-y-4 sm:space-y-6 px-2 sm:px-0">
        <div className="h-8 bg-muted animate-pulse rounded w-48 sm:w-64"></div>
        <div className="h-48 sm:h-64 bg-muted animate-pulse rounded"></div>
      </div>
    )
  }

  if (!analyticsData) {
    return (
      <div className="space-y-4 sm:space-y-6 px-2 sm:px-0">
        <Card>
          <CardContent className="pt-6">
            <p className="text-center text-muted-foreground">No analytics data available</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  const { job, analytics } = analyticsData

  return (
    <div className="space-y-4 sm:space-y-6 px-2 sm:px-0">
      <GoBackButton href="/jobs" />
      <div className="space-y-1">
        <h1 className="text-xl sm:text-2xl font-bold">Job Analytics</h1>
        <p className="text-xs sm:text-sm md:text-base text-muted-foreground">
          View the analytics for your job posting.
        </p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <Card>
          <CardHeader className="pb-2 p-4 sm:p-6">
            <CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Eye className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
              Total Views
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 sm:p-6 pt-0">
            <div className="text-xl sm:text-2xl font-bold">{job.views}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2 p-4 sm:p-6">
            <CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Users className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
              Applications
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 sm:p-6 pt-0">
            <div className="text-xl sm:text-2xl font-bold">{analytics.totalApplications}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2 p-4 sm:p-6">
            <CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground flex items-center gap-2">
              <CheckCircle2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
              Accepted
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 sm:p-6 pt-0">
            <div className="text-xl sm:text-2xl font-bold">{analytics.acceptedApplications}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2 p-4 sm:p-6">
            <CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground flex items-center gap-2">
              <TrendingUp className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
              Conversion Rate
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 sm:p-6 pt-0">
            <div className="text-xl sm:text-2xl font-bold">{analytics.conversionRate}%</div>
            <p className="text-xs text-muted-foreground mt-1">Applications per 100 views</p>
          </CardContent>
        </Card>
      </div>

      {/* Application Status Breakdown */}
      <Card>
        <CardHeader className="p-4 sm:p-6">
          <CardTitle className="text-lg sm:text-xl">Application Status Breakdown</CardTitle>
          <CardDescription className="text-xs sm:text-sm">Distribution of applications by status</CardDescription>
        </CardHeader>
        <CardContent className="p-4 sm:p-6 pt-0">
          <ScrollArea className="w-full">
            <div className="min-w-[600px] h-[250px] sm:h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.applicationStatusBreakdown}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="status" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="#8b5cf6" />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <ScrollBar orientation="horizontal" />
          </ScrollArea>
        </CardContent>
      </Card>

      {/* Applications Over Time */}
      {analytics.applicationsOverTime.length > 0 && (
        <Card>
          <CardHeader className="p-4 sm:p-6">
            <CardTitle className="text-lg sm:text-xl">Applications Over Time</CardTitle>
            <CardDescription className="text-xs sm:text-sm">Last 30 days</CardDescription>
          </CardHeader>
          <CardContent className="p-4 sm:p-6 pt-0">
            <ScrollArea className="w-full">
              <div className="min-w-[600px] h-[250px] sm:h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={analytics.applicationsOverTime}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="count"
                      stroke="#f97316"
                      strokeWidth={2}
                      name="Applications"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <ScrollBar orientation="horizontal" />
            </ScrollArea>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

