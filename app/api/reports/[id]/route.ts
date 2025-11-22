import { NextRequest, NextResponse } from "next/server"
import { getToken } from "next-auth/jwt"
import { connectDB } from "@/lib/db/connect"
import Report from "@/lib/db/models/Report"
import Job from "@/lib/db/models/Job"
import User from "@/lib/db/models/User"
import { handleApiError } from "@/lib/api-error-handler"
import { z } from "zod"
import ActivityLog from "@/lib/db/models/ActivityLog"

const updateReportSchema = z.object({
  status: z.enum(["pending", "reviewed", "resolved", "dismissed"]).optional(),
  resolution: z.string().max(500, "Resolution too long").nullable().optional(),
})

/**
 * PATCH /api/reports/[id]
 * Update report status (admin only)
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const token = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET,
    })

    const isAdmin = token?.role === "admin" || token?.role === "super-admin"
    if (!token?.id || !isAdmin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params
    const body = await request.json()
    const validatedData = updateReportSchema.parse(body)

    await connectDB()

    const report = await Report.findById(id).populate("jobId", "postedById")
    if (!report) {
      return NextResponse.json({ error: "Report not found" }, { status: 404 })
    }

    // Update report
    if (validatedData.status) {
      report.status = validatedData.status
      if (validatedData.status !== "pending" && !report.reviewedBy) {
        const mongoose = await import("mongoose")
        report.reviewedBy = new mongoose.default.Types.ObjectId(token.id)
        report.reviewedAt = new Date()
      }
    }
    if (validatedData.resolution !== undefined) {
      report.resolution = validatedData.resolution
    }

    await report.save()

    // If report is resolved and job exists, check if we need to take action
    if (validatedData.status === "resolved" && report.jobId) {
      const job = report.jobId as any
      
      // Check total reports for this job
      const totalReports = await Report.countDocuments({
        jobId: job._id,
        status: "resolved",
      })

      // If job has 3+ resolved reports, close the job
      if (totalReports >= 3) {
        await Job.findByIdAndUpdate(job._id, { status: "closed" })
        
        // Log activity
        await ActivityLog.create({
          userId: token.id,
          type: "admin-action",
          action: `Auto-closed job due to multiple reports`,
          details: {
            jobId: job._id.toString(),
            reportCount: totalReports,
          },
        })
      }

      // Check reports for the job creator
      const creatorReports = await Report.countDocuments({
        jobId: { $in: await Job.find({ postedById: job.postedById }).distinct("_id") },
        status: "resolved",
      })

      // If creator has 5+ resolved reports across all their jobs, deactivate them
      if (creatorReports >= 5) {
        const creator = await User.findById(job.postedById)
        if (creator && creator.role === "alumni" && creator.isActive !== false) {
          creator.isActive = false
          creator.deactivatedAt = new Date()
          await creator.save()

          // Close all their active jobs
          await Job.updateMany(
            { postedById: job.postedById, status: "active" },
            { status: "closed" }
          )

          // Log activity
          await ActivityLog.create({
            userId: token.id,
            type: "user-deactivate",
            action: `Auto-deactivated user due to multiple job reports`,
            details: {
              userId: job.postedById.toString(),
              reportCount: creatorReports,
            },
          })
        }
      }
    }

    // Get IP address and user agent
    const ipAddress = request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip") || null
    const userAgent = request.headers.get("user-agent") || null

    // Log activity
    await ActivityLog.create({
      userId: token.id,
      type: "report-resolve",
      action: `Updated report status to ${validatedData.status}`,
      details: {
        reportId: id,
        status: validatedData.status,
      },
      ipAddress,
      userAgent,
    })

    return NextResponse.json({
      message: "Report updated successfully",
      report: {
        id: report._id.toString(),
        status: report.status,
        resolution: report.resolution,
        reviewedBy: report.reviewedBy?.toString(),
        reviewedAt: report.reviewedAt,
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
 * GET /api/reports/[id]
 * Get a specific report
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const token = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET,
    })

    if (!token?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params
    await connectDB()

    const report = await Report.findById(id)
      .populate("jobId", "title description status postedById")
      .populate("reportedBy", "firstName lastName email")
      .populate("reviewedBy", "firstName lastName email")
      .lean()

    if (!report) {
      return NextResponse.json({ error: "Report not found" }, { status: 404 })
    }

    const isAdmin = token.role === "admin" || token.role === "super-admin"
    const reportObj = report as any

    // Non-admins can only see their own reports
    if (!isAdmin && reportObj.reportedBy._id.toString() !== token.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    return NextResponse.json({
      report: {
        id: reportObj._id.toString(),
        jobId: reportObj.jobId._id.toString(),
        jobTitle: reportObj.jobId.title,
        jobDescription: reportObj.jobId.description,
        jobStatus: reportObj.jobId.status,
        reportedBy: {
          id: reportObj.reportedBy._id.toString(),
          name: `${reportObj.reportedBy.firstName} ${reportObj.reportedBy.lastName}`,
          email: reportObj.reportedBy.email,
        },
        type: reportObj.type,
        reason: reportObj.reason,
        description: reportObj.description,
        status: reportObj.status,
        reviewedBy: reportObj.reviewedBy
          ? {
              id: reportObj.reviewedBy._id.toString(),
              name: `${reportObj.reviewedBy.firstName} ${reportObj.reviewedBy.lastName}`,
            }
          : null,
        reviewedAt: reportObj.reviewedAt,
        resolution: reportObj.resolution,
        createdAt: reportObj.createdAt,
      },
    })
  } catch (error) {
    return handleApiError(error)
  }
}

