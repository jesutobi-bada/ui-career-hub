import { NextRequest, NextResponse } from "next/server"
import { getAuthToken } from "@/lib/auth/get-token"
import { connectDB } from "@/lib/db/connect"
import Job from "@/lib/db/models/Job"
import { handleApiError } from "@/lib/api-error-handler"

/**
 * POST /api/jobs/expire
 * Auto-expire jobs past their deadline (admin only or cron job)
 * This can be called by a cron job or manually by admin
 */
export async function POST(request: NextRequest) {
  try {
    const token = await getAuthToken(request)

    // Allow unauthenticated requests if it's from a cron job (check for cron secret)
    const cronSecret = request.headers.get("x-cron-secret")
    const isCronJob = cronSecret === process.env.CRON_SECRET

    if (!token?.id && !isCronJob) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    if (token && token.role !== "admin" && token.role !== "super-admin" && !isCronJob) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    await connectDB()

    const now = new Date()

    // Find all active jobs with deadlines that have passed
    const expiredJobs = await Job.updateMany(
      {
        status: "active",
        deadline: { $lt: now, $ne: null },
      },
      {
        status: "expired",
      }
    )

    return NextResponse.json({
      message: "Jobs expired successfully",
      expiredCount: expiredJobs.modifiedCount,
    })
  } catch (error) {
    return handleApiError(error)
  }
}

