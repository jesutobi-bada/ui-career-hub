import { NextRequest, NextResponse } from "next/server"
import { getToken } from "next-auth/jwt"
import { connectDB } from "@/lib/db/connect"
import Job from "@/lib/db/models/Job"
import Application from "@/lib/db/models/Application"
import { handleApiError } from "@/lib/api-error-handler"

/**
 * GET /api/jobs/[id]/analytics
 * Get analytics for a specific job (owner or admin only)
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const token = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET,
    })

    if (!token?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    await connectDB()

    const job = await Job.findById(id)
    if (!job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 })
    }

    // Check permissions: only owner or admin can view analytics
    const isOwner = job.postedById.toString() === token.id
    const isAdmin = token.role === "admin" || token.role === "super-admin"

    if (!isOwner && !isAdmin) {
      return NextResponse.json(
        { error: "You don't have permission to view analytics for this job" },
        { status: 403 }
      )
    }

    // Get application status breakdown
    const applicationStatusBreakdown = await Application.aggregate([
      { $match: { jobId: job._id } },
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ])

    // Get applications over time (last 30 days)
    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

    const applicationsOverTime = await Application.aggregate([
      {
        $match: {
          jobId: job._id,
          submittedAt: { $gte: thirtyDaysAgo },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$submittedAt" },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ])

    // Get total applications
    const totalApplications = await Application.countDocuments({ jobId: job._id })

    // Get accepted applications
    const acceptedApplications = await Application.countDocuments({
      jobId: job._id,
      status: "accepted",
    })

    // Calculate conversion rate (applications per view)
    const conversionRate =
      job.views > 0 ? ((totalApplications / job.views) * 100).toFixed(2) : "0.00"

    return NextResponse.json({
      job: {
        id: job._id.toString(),
        title: job.title,
        views: job.views,
        applicationCount: job.applicationCount,
      },
      analytics: {
        totalApplications,
        acceptedApplications,
        conversionRate: parseFloat(conversionRate),
        applicationStatusBreakdown: applicationStatusBreakdown.map((item) => ({
          status: item._id,
          count: item.count,
        })),
        applicationsOverTime: applicationsOverTime.map((item) => ({
          date: item._id,
          count: item.count,
        })),
      },
    })
  } catch (error) {
    return handleApiError(error)
  }
}

