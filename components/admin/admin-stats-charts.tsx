"use client"

import * as React from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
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
import { useQuery } from "@tanstack/react-query"
import axios from "axios"
import { BarChart3, TrendingUp } from "lucide-react"

type TimePeriod = "day" | "week" | "month"

interface AdminStatsChartsProps {
  period: TimePeriod
}

interface TimeSeriesData {
  period: string
  students: number
  employers: number
  jobs: number
  applications: number
}

interface ChartsData {
  timeSeries: TimeSeriesData[]
  breakdowns: {
    jobStatus: Array<{ status: string; count: number }>
    applicationStatus: Array<{ status: string; count: number }>
  }
}

export function AdminStatsCharts({ period }: AdminStatsChartsProps) {
  const { data, isLoading } = useQuery<ChartsData>({
    queryKey: ["admin-stats", period],
    queryFn: async () => {
      const response = await axios.get(`/api/admin/stats?period=${period}`)
      return response.data
    },
  })

  if (isLoading) {
    return (
      <div className="overflow-x-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 min-w-[600px] lg:min-w-0">
          {[1, 2].map((i) => (
            <Card key={i} className="min-w-[300px]">
              <CardHeader>
                <div className="h-6 bg-muted animate-pulse rounded w-32"></div>
              </CardHeader>
              <CardContent>
                <div className="h-[300px] bg-muted animate-pulse rounded"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  if (!data) return null

  return (
    <div className="overflow-x-auto">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 min-w-[600px] lg:min-w-0">
      {/* Time Series Line Chart */}
      <Card className="min-w-[300px]">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
            <TrendingUp className="h-4 w-4 sm:h-5 sm:w-5" />
            Growth Over Time
          </CardTitle>
          <CardDescription className="text-xs sm:text-sm">
            Platform activity over the selected period
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data.timeSeries}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="period" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="students"
                stroke="#3b82f6"
                strokeWidth={2}
                name="Students"
              />
              <Line
                type="monotone"
                dataKey="employers"
                stroke="#10b981"
                strokeWidth={2}
                name="Employers"
              />
              <Line
                type="monotone"
                dataKey="jobs"
                stroke="#8b5cf6"
                strokeWidth={2}
                name="Jobs"
              />
              <Line
                type="monotone"
                dataKey="applications"
                stroke="#f97316"
                strokeWidth={2}
                name="Applications"
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Job Status Breakdown */}
      <Card className="min-w-[300px]">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
            <BarChart3 className="h-4 w-4 sm:h-5 sm:w-5" />
            Job Status Breakdown
          </CardTitle>
          <CardDescription className="text-xs sm:text-sm">
            Distribution of jobs by status
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data.breakdowns.jobStatus}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="status" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="#8b5cf6" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Application Status Breakdown */}
      <Card className="lg:col-span-2 min-w-[300px]">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
            <BarChart3 className="h-4 w-4 sm:h-5 sm:w-5" />
            Application Status Breakdown
          </CardTitle>
          <CardDescription className="text-xs sm:text-sm">
            Distribution of applications by status
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data.breakdowns.applicationStatus}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="status" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="#f97316" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
      </div>
    </div>
  )
}

