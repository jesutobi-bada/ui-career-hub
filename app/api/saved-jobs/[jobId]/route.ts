import { NextRequest, NextResponse } from "next/server"
import { getToken } from "next-auth/jwt"
import { connectDB } from "@/lib/db/connect"
import SavedJob from "@/lib/db/models/SavedJob"
import { handleApiError } from "@/lib/api-error-handler"
import mongoose from "mongoose"

/**
 * DELETE /api/saved-jobs/[jobId]
 * Unsave a job (students only)
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ jobId: string }> }
) {
  try {
    const token = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET,
    })

    if (!token?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Only students can unsave jobs
    if (token.role !== "student") {
      return NextResponse.json(
        { error: "Only students can unsave jobs" },
        { status: 403 }
      )
    }

    await connectDB()

    const { jobId } = await params

    if (!mongoose.Types.ObjectId.isValid(jobId)) {
      return NextResponse.json({ error: "Invalid job ID" }, { status: 400 })
    }

    // Find and delete the saved job
    const savedJob = await SavedJob.findOneAndDelete({
      userId: token.id,
      jobId: jobId,
    })

    if (!savedJob) {
      return NextResponse.json(
        { error: "Saved job not found" },
        { status: 404 }
      )
    }

    return NextResponse.json({
      message: "Job unsaved successfully",
    })
  } catch (error) {
    return handleApiError(error)
  }
}

/**
 * GET /api/saved-jobs/[jobId]
 * Check if a job is saved by the current user
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ jobId: string }> }
) {
  try {
    const token = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET,
    })

    if (!token?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    await connectDB()

    const { jobId } = await params

    if (!mongoose.Types.ObjectId.isValid(jobId)) {
      return NextResponse.json({ error: "Invalid job ID" }, { status: 400 })
    }

    // Check if job is saved
    const savedJob = await SavedJob.findOne({
      userId: token.id,
      jobId: jobId,
    })

    return NextResponse.json({
      isSaved: !!savedJob,
    })
  } catch (error) {
    return handleApiError(error)
  }
}

