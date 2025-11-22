import { NextRequest, NextResponse } from "next/server"
import { getToken } from "next-auth/jwt"
import { connectDB } from "@/lib/db/connect"
import Report from "@/lib/db/models/Report"
import Job from "@/lib/db/models/Job"
import { handleApiError } from "@/lib/api-error-handler"
import { z } from "zod"
import ActivityLog from "@/lib/db/models/ActivityLog"

const createReportSchema = z.object({
  jobId: z.string().min(1, "Job ID is required"),
  type: z.enum(["spam", "inappropriate", "fraudulent", "misleading", "other"]),
  reason: z.string().min(1, "Reason is required").max(200, "Reason too long"),
  description: z.string().max(1000, "Description too long").nullable().optional(),
})

/**
 * POST /api/reports
 * Create a new report for a job
 */
export async function POST(request: NextRequest) {
  try {
    const token = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET,
    })

    if (!token?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const validatedData = createReportSchema.parse(body)

    await connectDB()

    // Check if job exists
    const job = await Job.findById(validatedData.jobId)
    if (!job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 })
    }

    // Check if user already reported this job
    const existingReport = await Report.findOne({
      jobId: validatedData.jobId,
      reportedBy: token.id,
      status: "pending",
    })

    if (existingReport) {
      return NextResponse.json(
        { error: "You have already reported this job" },
        { status: 400 }
      )
    }

    // Get IP address and user agent
    const ipAddress = request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip") || null
    const userAgent = request.headers.get("user-agent") || null

    // Create report
    const report = await Report.create({
      jobId: validatedData.jobId,
      reportedBy: token.id,
      type: validatedData.type,
      reason: validatedData.reason,
      description: validatedData.description || null,
      status: "pending",
    })

    // Log activity
    await ActivityLog.create({
      userId: token.id,
      type: "report-submit",
      action: `Reported job: ${job.title}`,
      details: {
        jobId: validatedData.jobId,
        reportId: report._id.toString(),
        reportType: validatedData.type,
      },
      ipAddress,
      userAgent,
    })

    return NextResponse.json({
      message: "Report submitted successfully",
      report: {
        id: report._id.toString(),
        jobId: report.jobId.toString(),
        type: report.type,
        status: report.status,
        createdAt: report.createdAt,
      },
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.errors },
        { status: 400 }
      )
    }
    return handleApiError(error)
  }
}

/**
 * GET /api/reports
 * Get reports (admin only) or user's own reports
 */
export async function GET(request: NextRequest) {
  try {
    const token = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET,
    })

    if (!token?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    await connectDB()

    const { searchParams } = new URL(request.url)
    const status = searchParams.get("status")
    const type = searchParams.get("type")
    const jobId = searchParams.get("jobId")
    const page = parseInt(searchParams.get("page") || "1")
    const limit = parseInt(searchParams.get("limit") || "20")

    const isAdmin = token.role === "admin" || token.role === "super-admin"

    // Build query
    const query: any = {}
    
    if (!isAdmin) {
      // Non-admins can only see their own reports
      query.reportedBy = token.id
    }

    if (status) {
      query.status = status
    }
    if (type) {
      query.type = type
    }
    if (jobId) {
      query.jobId = jobId
    }

    const skip = (page - 1) * limit

    const [reports, total] = await Promise.all([
      Report.find(query)
        .populate("jobId", "title status")
        .populate("reportedBy", "firstName lastName email")
        .populate("reviewedBy", "firstName lastName email")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Report.countDocuments(query),
    ])

    return NextResponse.json({
      reports: reports.map((report: any) => ({
        id: report._id.toString(),
        jobId: report.jobId?._id?.toString() || report.jobId?.toString(),
        jobTitle: report.jobId?.title || "Unknown",
        jobStatus: report.jobId?.status || "unknown",
        reportedBy: report.reportedBy
          ? {
              id: report.reportedBy._id.toString(),
              name: `${report.reportedBy.firstName} ${report.reportedBy.lastName}`,
              email: report.reportedBy.email,
            }
          : null,
        type: report.type,
        reason: report.reason,
        description: report.description,
        status: report.status,
        reviewedBy: report.reviewedBy
          ? {
              id: report.reviewedBy._id.toString(),
              name: `${report.reviewedBy.firstName} ${report.reviewedBy.lastName}`,
            }
          : null,
        reviewedAt: report.reviewedAt,
        resolution: report.resolution,
        createdAt: report.createdAt,
      })),
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    return handleApiError(error)
  }
}

