"use client"

import * as React from "react"
import { useQuery } from "@tanstack/react-query"
import axios from "axios"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { formatDistanceToNow } from "date-fns"
import { ChevronLeft, ChevronRight } from "lucide-react"

interface AdminActivityLogsListProps {
  type: string
  userId?: string
}

export function AdminActivityLogsList({ type, userId }: AdminActivityLogsListProps) {
  const [page, setPage] = React.useState(1)

  const { data, isLoading } = useQuery({
    queryKey: ["admin-activity-logs", type, userId, page],
    queryFn: async () => {
      const params = new URLSearchParams()
      if (type !== "all") params.append("type", type)
      if (userId) params.append("userId", userId)
      params.append("page", page.toString())
      params.append("limit", "50")
      const response = await axios.get(`/api/admin/activity-logs?${params.toString()}`)
      return response.data
    },
  })

  const getTypeColor = (type: string) => {
    if (type.includes("login") || type.includes("register")) {
      return "bg-blue-100 text-blue-800"
    }
    if (type.includes("job")) {
      return "bg-purple-100 text-purple-800"
    }
    if (type.includes("application")) {
      return "bg-green-100 text-green-800"
    }
    if (type.includes("admin") || type.includes("report")) {
      return "bg-orange-100 text-orange-800"
    }
    return "bg-gray-100 text-gray-800"
  }

  if (isLoading) {
    return <div className="text-center py-8 text-muted-foreground">Loading activity logs...</div>
  }

  const logs = data?.logs || []
  const pagination = data?.pagination

  return (
    <div className="space-y-4">
      {logs.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          No activity logs found
        </div>
      ) : (
        <>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Action</TableHead>
                  <TableHead>Details</TableHead>
                  <TableHead>IP Address</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {logs.map((log: any) => (
                  <TableRow key={log.id}>
                    <TableCell>
                      {log.userId ? (
                        <div>
                          <p className="font-medium">{log.userId.name}</p>
                          <p className="text-xs text-muted-foreground">{log.userId.email}</p>
                        </div>
                      ) : (
                        <span className="text-muted-foreground">System</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge className={getTypeColor(log.type)} variant="secondary">
                        {log.type.replace("-", " ")}
                      </Badge>
                    </TableCell>
                    <TableCell className="max-w-[300px] truncate">{log.action}</TableCell>
                    <TableCell className="max-w-[200px]">
                      {log.details ? (
                        <pre className="text-xs bg-muted p-2 rounded overflow-auto max-h-20">
                          {JSON.stringify(log.details, null, 2)}
                        </pre>
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {log.ipAddress || "-"}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {formatDistanceToNow(new Date(log.createdAt), { addSuffix: true })}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          {pagination && pagination.pages > 1 && (
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                Page {pagination.page} of {pagination.pages} ({pagination.total} total)
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.min(pagination.pages, p + 1))}
                  disabled={page === pagination.pages}
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}

