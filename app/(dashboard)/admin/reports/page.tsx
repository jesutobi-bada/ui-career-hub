"use client"

import * as React from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Flag, Download, RefreshCw } from "lucide-react"
import { AdminReportsList } from "@/components/admin/admin-reports-list"
import { useQuery } from "@tanstack/react-query"
import axios from "axios"

export default function AdminReportsPage() {
  const router = useRouter()
  const { data: session, status } = useSession()
  const [reportStatus, setReportStatus] = React.useState<string>("pending")
  const [reportType, setReportType] = React.useState<string>("all")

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

  const handleExport = async (type: string) => {
    try {
      const response = await axios.get(`/api/admin/exports?type=${type}&format=csv`, {
        responseType: "blob",
        validateStatus: (status) => status >= 200 && status < 300,
      })

      // Check if the response is actually an error (JSON error responses can come as blobs)
      const contentType = response.headers["content-type"]
      if (contentType?.includes("application/json")) {
        // Error response - parse it
        const text = await response.data.text()
        const errorData = JSON.parse(text)
        alert(`Export failed: ${errorData.error || errorData.message || "Unknown error"}`)
        return
      }

      // Success - create download
      const url = window.URL.createObjectURL(new Blob([response.data], { type: "text/csv" }))
      const link = document.createElement("a")
      link.href = url
      link.setAttribute("download", `${type}-${new Date().toISOString().split("T")[0]}.csv`)
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)
    } catch (error: any) {
      console.error("Export failed:", error)
      const errorMessage = error.response?.data?.error || error.message || "Failed to export data"
      alert(`Export failed: ${errorMessage}`)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold">Reports Management</h1>
          <p className="text-muted-foreground">
            Review and manage job reports
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={() => handleExport("reports")}
            className="gap-2"
          >
            <Download className="h-4 w-4" />
            Export Reports
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Flag className="h-5 w-5" />
                Job Reports
              </CardTitle>
              <CardDescription>
                Review reported jobs and take appropriate action
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Select value={reportType} onValueChange={setReportType}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Filter by type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="spam">Spam</SelectItem>
                  <SelectItem value="inappropriate">Inappropriate</SelectItem>
                  <SelectItem value="fraudulent">Fraudulent</SelectItem>
                  <SelectItem value="misleading">Misleading</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
              <Select value={reportStatus} onValueChange={setReportStatus}>
                <SelectTrigger className="w-[180px]">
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
          <AdminReportsList status={reportStatus} type={reportType} />
        </CardContent>
      </Card>
    </div>
  )
}

