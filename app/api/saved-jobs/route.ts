import { NextRequest, NextResponse } from "next/server"
import { getToken } from "next-auth/jwt"
import { connectDB } from "@/lib/db/connect"
import SavedJob from "@/lib/db/models/SavedJob"
import Job from "@/lib/db/models/Job"
import AlumniProfile from "@/lib/db/models/AlumniProfile"
import { handleApiError } from "@/lib/api-error-handler"
import mongoose from "mongoose"

/**
 * GET /api/saved-jobs
 * Get all saved jobs for the current user (students only)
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

    // Only students can save jobs
    if (token.role !== "student") {
      return NextResponse.json(
        { error: "Only students can save jobs" },
        { status: 403 }
      )
    }

    await connectDB()

    // Get all saved jobs for the user
    const savedJobs = await SavedJob.find({ userId: token.id })
      .populate({
        path: "jobId",
        populate: {
          path: "postedById",
          select: "firstName lastName email image",
        },
      })
      .sort({ createdAt: -1 })
      .lean()

    // Fetch alumni profiles for company names
    const alumniUserIds = savedJobs
      .filter((savedJob: any) => {
        const job = savedJob.jobId
        const postedBy = job?.postedById
        return typeof postedBy === "object" && postedBy !== null && postedBy.role === "alumni"
      })
      .map((savedJob: any) => {
        const job = savedJob.jobId
        const postedBy = job?.postedById
        return typeof postedBy === "object" && postedBy !== null
          ? (postedBy._id?.toString() || postedBy.id)
          : null
      })
      .filter((id: string | null) => id !== null)

    const alumniProfiles = await AlumniProfile.find({
      userId: { $in: alumniUserIds },
    }).lean()

    const alumniProfileMap = new Map(
      alumniProfiles.map((profile: any) => [
        profile.userId.toString(),
        profile,
      ])
    )

    const jobs = savedJobs
      .map((savedJob: any) => {
        const job = savedJob.jobId
        if (!job) return null

        const postedBy = job.postedById
        const isPopulated = typeof postedBy === "object" && postedBy !== null
        const userId = isPopulated
          ? (postedBy._id?.toString() || postedBy.id)
          : job.postedById.toString()

        const alumniProfile = alumniProfileMap.get(userId)
        const companyName = alumniProfile?.companyName || null
        const companyLogo = alumniProfile?.companyLogoUrl || null

        return {
          id: job._id.toString(),
          title: job.title,
          description: job.description,
          requirements: job.requirements,
          jobType: job.jobType,
          location: job.location,
          locationDetails: job.locationDetails,
          salaryMin: job.salaryMin,
          salaryMax: job.salaryMax,
          currency: job.currency,
          deadline: job.deadline,
          status: job.status,
          skills: job.skills || [],
          department: job.department,
          views: job.views || 0,
          applicationCount: job.applicationCount || 0,
          createdAt: job.createdAt,
          updatedAt: job.updatedAt,
          postedById: isPopulated
            ? {
                id: userId,
                firstName: postedBy.firstName,
                lastName: postedBy.lastName,
                email: postedBy.email,
                image: postedBy.image,
                companyName,
                companyLogo,
              }
            : userId,
          savedAt: savedJob.createdAt,
        }
      })
      .filter(Boolean)

    return NextResponse.json({ jobs })
  } catch (error) {
    return handleApiError(error)
  }
}

/**
 * POST /api/saved-jobs
 * Save a job (students only)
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

    // Only students can save jobs
    if (token.role !== "student") {
      return NextResponse.json(
        { error: "Only students can save jobs" },
        { status: 403 }
      )
    }

    await connectDB()

    const body = await request.json()
    const { jobId } = body

    if (!jobId) {
      return NextResponse.json(
        { error: "Job ID is required" },
        { status: 400 }
      )
    }

    if (!mongoose.Types.ObjectId.isValid(jobId)) {
      return NextResponse.json({ error: "Invalid job ID" }, { status: 400 })
    }

    // Check if job exists
    const job = await Job.findById(jobId)
    if (!job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 })
    }

    // Check if already saved
    const existingSavedJob = await SavedJob.findOne({
      userId: token.id,
      jobId: jobId,
    })

    if (existingSavedJob) {
      return NextResponse.json(
        { error: "Job already saved" },
        { status: 400 }
      )
    }

    // Save the job
    const savedJob = await SavedJob.create({
      userId: token.id,
      jobId: jobId,
    })

    return NextResponse.json(
      {
        message: "Job saved successfully",
        savedJob: {
          id: savedJob._id.toString(),
          userId: savedJob.userId.toString(),
          jobId: savedJob.jobId.toString(),
          createdAt: savedJob.createdAt,
        },
      },
      { status: 201 }
    )
  } catch (error: any) {
    if (error.code === 11000) {
      // Duplicate key error
      return NextResponse.json(
        { error: "Job already saved" },
        { status: 400 }
      )
    }
    return handleApiError(error)
  }
}

