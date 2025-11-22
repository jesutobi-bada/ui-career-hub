import { NextRequest, NextResponse } from "next/server"
import { getToken } from "next-auth/jwt"
import { connectDB } from "@/lib/db/connect"
import User from "@/lib/db/models/User"
import Job from "@/lib/db/models/Job"
import Application from "@/lib/db/models/Application"
import Report from "@/lib/db/models/Report"
import { handleApiError } from "@/lib/api-error-handler"

/**
 * GET /api/admin/exports
 * Export data to CSV format (admin only)
 * Query params: type (users|jobs|applications|reports), format (csv|json)
 */
export async function GET(request: NextRequest) {
  try {
    const token = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET,
    })

    const isAdmin = token?.role === "admin" || token?.role === "super-admin"
    if (!token?.id || !isAdmin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    await connectDB()

    const { searchParams } = new URL(request.url)
    const type = searchParams.get("type") || "users"
    const format = searchParams.get("format") || "csv"
    const startDate = searchParams.get("startDate")
    const endDate = searchParams.get("endDate")

    // Build date filter - properly handle date ranges
    const buildDateFilter = () => {
      if (!startDate && !endDate) return {}
      
      const filter: any = {}
      if (startDate && endDate) {
        filter.$gte = new Date(startDate)
        filter.$lte = new Date(endDate)
      } else if (startDate) {
        filter.$gte = new Date(startDate)
      } else if (endDate) {
        filter.$lte = new Date(endDate)
      }
      return filter
    }

    let data: any[] = []
    let filename = "export"

    switch (type) {
      case "users": {
        const query: any = {}
        const dateFilter = buildDateFilter()
        if (Object.keys(dateFilter).length > 0) {
          query.createdAt = dateFilter
        }
        const users = await User.find(query)
          .select("-password")
          .sort({ createdAt: -1 })
          .lean()

        data = users.map((user: any) => ({
          id: user._id.toString(),
          email: user.email || "",
          firstName: user.firstName || "",
          lastName: user.lastName || "",
          role: user.role || "",
          isActive: user.isActive !== false ? "Yes" : "No",
          emailVerified: user.emailVerified ? "Yes" : "No",
          createdAt: user.createdAt?.toISOString() || "",
        }))
        filename = "users"
        break
      }

      case "jobs": {
        const query: any = {}
        const dateFilter = buildDateFilter()
        if (Object.keys(dateFilter).length > 0) {
          query.createdAt = dateFilter
        }
        const jobs = await Job.find(query)
          .populate("postedById", "firstName lastName email")
          .sort({ createdAt: -1 })
          .lean()

        data = jobs.map((job: any) => ({
          id: job._id.toString(),
          title: job.title,
          status: job.status,
          jobType: job.jobType,
          location: job.location,
          salaryMin: job.salaryMin || "",
          salaryMax: job.salaryMax || "",
          currency: job.currency,
          views: job.views || 0,
          applicationCount: job.applicationCount || 0,
          postedBy: job.postedById
            ? `${job.postedById.firstName || ""} ${job.postedById.lastName || ""} (${job.postedById.email || ""})`.trim()
            : "Unknown",
          createdAt: job.createdAt?.toISOString() || "",
        }))
        filename = "jobs"
        break
      }

      case "applications": {
        const query: any = {}
        const dateFilter = buildDateFilter()
        if (Object.keys(dateFilter).length > 0) {
          query.submittedAt = dateFilter
        }
        const applications = await Application.find(query)
          .populate("jobId", "title")
          .populate("applicantId", "firstName lastName email")
          .sort({ submittedAt: -1 })
          .lean()

        data = applications.map((app: any) => ({
          id: app._id.toString(),
          jobTitle: app.jobId?.title || "Unknown",
          applicantName: app.applicantId
            ? `${app.applicantId.firstName || ""} ${app.applicantId.lastName || ""}`.trim()
            : "Unknown",
          applicantEmail: app.applicantId?.email || "Unknown",
          status: app.status,
          submittedAt: app.submittedAt?.toISOString() || "",
        }))
        filename = "applications"
        break
      }

      case "reports": {
        const query: any = {}
        const dateFilter = buildDateFilter()
        if (Object.keys(dateFilter).length > 0) {
          query.createdAt = dateFilter
        }
        const reports = await Report.find(query)
          .populate("jobId", "title")
          .populate("reportedBy", "firstName lastName email")
          .populate("reviewedBy", "firstName lastName email")
          .sort({ createdAt: -1 })
          .lean()

        data = reports.map((report: any) => ({
          id: report._id.toString(),
          jobTitle: report.jobId?.title || "Unknown",
          type: report.type,
          reason: report.reason || "",
          status: report.status,
          reportedBy: report.reportedBy
            ? `${report.reportedBy.firstName || ""} ${report.reportedBy.lastName || ""} (${report.reportedBy.email || ""})`.trim()
            : "Unknown",
          reviewedBy: report.reviewedBy
            ? `${report.reviewedBy.firstName || ""} ${report.reviewedBy.lastName || ""}`.trim()
            : "",
          resolution: report.resolution || "",
          createdAt: report.createdAt?.toISOString() || "",
        }))
        filename = "reports"
        break
      }

      default:
        return NextResponse.json({ error: "Invalid export type" }, { status: 400 })
    }

    if (format === "json") {
      return NextResponse.json({ data, count: data.length })
    }

    // Generate CSV
    if (data.length === 0) {
      // Return empty CSV with headers if no data
      const emptyHeaders = type === "users" 
        ? ["id", "email", "firstName", "lastName", "role", "isActive", "emailVerified", "createdAt"]
        : type === "jobs"
        ? ["id", "title", "status", "jobType", "location", "salaryMin", "salaryMax", "currency", "views", "applicationCount", "postedBy", "createdAt"]
        : type === "applications"
        ? ["id", "jobTitle", "applicantName", "applicantEmail", "status", "submittedAt"]
        : ["id", "jobTitle", "type", "reason", "status", "reportedBy", "reviewedBy", "resolution", "createdAt"]
      
      const csv = emptyHeaders.join(",") + "\n"
      return new NextResponse(csv, {
        headers: {
          "Content-Type": "text/csv",
          "Content-Disposition": `attachment; filename="${filename}-${new Date().toISOString().split("T")[0]}.csv"`,
        },
      })
    }

    const headers = Object.keys(data[0])
    const csvRows = [
      headers.join(","),
      ...data.map((row) =>
        headers
          .map((header) => {
            const value = row[header]
            if (value === null || value === undefined) return ""
            // Escape commas and quotes in CSV
            const stringValue = String(value).replace(/"/g, '""').replace(/\n/g, " ").replace(/\r/g, "")
            return `"${stringValue}"`
          })
          .join(",")
      ),
    ]

    const csv = csvRows.join("\n")

    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="${filename}-${new Date().toISOString().split("T")[0]}.csv"`,
      },
    })
  } catch (error) {
    return handleApiError(error)
  }
}

