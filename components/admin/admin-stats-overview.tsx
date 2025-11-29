"use client"

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, Briefcase, FileText, UserCheck, TrendingUp, TrendingDown } from "lucide-react"
import { cn } from "@/lib/utils"
import { useQuery } from "@tanstack/react-query"
import axios from "axios"

type TimePeriod = "day" | "week" | "month"

interface AdminStatsOverviewProps {
  period: TimePeriod
}

interface StatsData {
  overview: {
    students: { current: number; previous: number; change: number; total: number }
    employers: { current: number; previous: number; change: number; total: number }
    jobs: { current: number; previous: number; change: number; total: number }
    applications: { current: number; previous: number; change: number; total: number }
  }
}

export function AdminStatsOverview({ period }: AdminStatsOverviewProps) {
  const { data, isLoading } = useQuery<StatsData>({
    queryKey: ["admin-stats", period],
    queryFn: async () => {
      const response = await axios.get(`/api/admin/stats?period=${period}`)
      return response.data
    },
  })

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i}>
            <CardHeader className="pb-2">
              <div className="h-4 bg-muted animate-pulse rounded w-24"></div>
            </CardHeader>
            <CardContent>
              <div className="h-8 bg-muted animate-pulse rounded w-32 mb-2"></div>
              <div className="h-4 bg-muted animate-pulse rounded w-20"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  if (!data) return null

  const stats = [
    {
      title: "Students",
      value: data.overview.students.current,
      total: data.overview.students.total,
      change: data.overview.students.change,
      icon: Users,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
    },
    {
      title: "Employers",
      value: data.overview.employers.current,
      total: data.overview.employers.total,
      change: data.overview.employers.change,
      icon: UserCheck,
      color: "text-green-600",
      bgColor: "bg-green-50",
    },
    {
      title: "Jobs",
      value: data.overview.jobs.current,
      total: data.overview.jobs.total,
      change: data.overview.jobs.change,
      icon: Briefcase,
      color: "text-purple-600",
      bgColor: "bg-purple-50",
    },
    {
      title: "Applications",
      value: data.overview.applications.current,
      total: data.overview.applications.total,
      change: data.overview.applications.change,
      icon: FileText,
      color: "text-orange-600",
      bgColor: "bg-orange-50",
    },
  ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
      {stats.map((stat) => {
        const Icon = stat.icon
        const isPositive = stat.change >= 0
        const ChangeIcon = isPositive ? TrendingUp : TrendingDown

        return (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs sm:text-sm font-medium">{stat.title}</CardTitle>
              <div className={cn("p-1.5 sm:p-2 rounded-lg", stat.bgColor)}>
                <Icon className={cn("h-3.5 w-3.5 sm:h-4 sm:w-4", stat.color)} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-xl sm:text-2xl font-bold">{stat.value.toLocaleString()}</div>
              <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 text-xs text-muted-foreground mt-1">
                <span>Total: {stat.total.toLocaleString()}</span>
                {stat.change !== 0 && (
                  <span
                    className={cn(
                      "flex items-center gap-1",
                      isPositive ? "text-green-600" : "text-red-600"
                    )}
                  >
                    <ChangeIcon className="h-3 w-3" />
                    {Math.abs(stat.change).toFixed(1)}%
                  </span>
                )}
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}

