import { NextRequest, NextResponse } from "next/server"
import { getToken } from "next-auth/jwt"
import { connectDB } from "@/lib/db/connect"
import Job from "@/lib/db/models/Job"
import { handleApiError } from "@/lib/api-error-handler"

/**
 * POST /api/jobs/[id]/duplicate
 * Duplicate/clone an existing job (owner or admin only)
 */
export async function POST(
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

    const originalJob = await Job.findById(id).lean()
    if (!originalJob) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 })
    }

    // Check permissions: only owner or admin can duplicate
    const isOwner = originalJob.postedById.toString() === token.id
    const isAdmin = token.role === "admin" || token.role === "super-admin"

    if (!isOwner && !isAdmin) {
      return NextResponse.json(
        { error: "You don't have permission to duplicate this job" },
        { status: 403 }
      )
    }

    // Create duplicate job with "Copy of" prefix and draft status
    const duplicatedJob = await Job.create({
      title: `Copy of ${originalJob.title}`,
      description: originalJob.description,
      requirements: originalJob.requirements,
      jobType: originalJob.jobType,
      location: originalJob.location,
      locationDetails: originalJob.locationDetails,
      salaryMin: originalJob.salaryMin,
      salaryMax: originalJob.salaryMax,
      currency: originalJob.currency,
      deadline: originalJob.deadline,
      status: "draft", // Always create as draft
      postedById: originalJob.postedById, // Keep same owner
      skills: originalJob.skills || [],
      department: originalJob.department,
      views: 0,
      applicationCount: 0,
    })

    return NextResponse.json({
      message: "Job duplicated successfully",
      job: {
        id: duplicatedJob._id.toString(),
        title: duplicatedJob.title,
        status: duplicatedJob.status,
      },
    })
  } catch (error) {
    return handleApiError(error)
  }
}

