import { NextRequest, NextResponse } from "next/server"
import { getToken } from "next-auth/jwt"
import { connectDB } from "@/lib/db/connect"
import Job from "@/lib/db/models/Job"
import AlumniProfile from "@/lib/db/models/AlumniProfile"
import JobView from "@/lib/db/models/JobView"
import { jobUpdateSchema } from "@/lib/validations/job"
import { handleApiError } from "@/lib/api-error-handler"
import mongoose from "mongoose"

/**
 * GET /api/jobs/[id]
 * Get a single job by ID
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

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid job ID" }, { status: 400 })
    }

    const job = await Job.findById(id)
      .populate("postedById", "firstName lastName email image")
      .lean()

    if (!job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 })
    }

    // Track unique views: only count if:
    // 1. User is a student
    // 2. Job is active
    // 3. User is NOT the job creator
    // 4. User hasn't viewed this job before
    const isJobCreator = job.postedById.toString() === token.id
    const shouldTrackView =
      token.role === "student" &&
      job.status === "active" &&
      !isJobCreator

    if (shouldTrackView) {
      try {
        // Try to create a new view record (will fail if user already viewed)
        await JobView.create({
          userId: token.id,
          jobId: id,
        })

        // Only increment view count if this is a new unique view
        await Job.findByIdAndUpdate(id, { $inc: { views: 1 } })
      } catch (error: any) {
        // If error is due to duplicate key (user already viewed), ignore it
        // Otherwise, log the error but don't fail the request
        if (error.code !== 11000) {
          console.error("Error tracking job view:", error)
        }
        // If it's a duplicate, the view count should not be incremented
      }
    }

    // Handle postedById - it can be populated (object) or not (ObjectId)
    const postedByIdValue = job.postedById
    let postedByIdString: string
    let postedByUser: any = null
    
    if (typeof postedByIdValue === "object" && postedByIdValue !== null) {
      // If populated, extract the _id from the populated object
      postedByIdString = (postedByIdValue as any)._id?.toString() || job.postedById.toString()
      postedByUser = postedByIdValue
    } else {
      // If not populated, it's an ObjectId - fetch user and alumni profile
      postedByIdString = job.postedById.toString()
      const User = (await import("@/lib/db/models/User")).default
      postedByUser = await User.findById(job.postedById).lean()
    }

    // Fetch alumni profile to get company name
    let alumniProfile = null
    if (postedByUser?.role === "alumni") {
      alumniProfile = await AlumniProfile.findOne({ userId: postedByIdString }).lean()
    }

    const companyName = alumniProfile?.companyName || null
    const companyLogo = alumniProfile?.companyLogoUrl || null
    const profilePictureUrl = alumniProfile?.profilePictureUrl || null
    const position = alumniProfile?.position || null
    const website = alumniProfile?.website || null
    
    // Profile data overrides account info: use profilePictureUrl/companyLogo before image
    // Avatar priority: companyLogo > profilePictureUrl > image (from User)
    const avatarImage = companyLogo || profilePictureUrl || postedByUser?.image || null

    return NextResponse.json({
      job: {
        ...job,
        id: job._id.toString(),
        postedById: postedByUser ? {
          id: (postedByUser as any)._id?.toString() || postedByIdString,
          firstName: (postedByUser as any).firstName,
          lastName: (postedByUser as any).lastName,
          email: (postedByUser as any).email,
          image: avatarImage, // Use prioritized avatar (profile data overrides account info)
          companyName,
          companyLogo,
          profilePictureUrl,
          position, // Include position from profile
          website, // Include website from profile
        } : postedByIdString,
        postedBy: postedByUser ? {
          id: (postedByUser as any)._id?.toString() || postedByIdString,
          firstName: (postedByUser as any).firstName,
          lastName: (postedByUser as any).lastName,
          email: (postedByUser as any).email,
          image: avatarImage, // Use prioritized avatar (profile data overrides account info)
          companyName,
          companyLogo,
          profilePictureUrl,
          position, // Include position from profile
          website, // Include website from profile
        } : undefined,
      },
    })
  } catch (error) {
    return handleApiError(error)
  }
}

/**
 * PUT /api/jobs/[id]
 * Update a job posting (only by owner or admin)
 */
export async function PUT(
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

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid job ID" }, { status: 400 })
    }

    const job = await Job.findById(id)

    if (!job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 })
    }

    // Check permissions: only owner or admin can update
    const isOwner = job.postedById.toString() === token.id
    const isAdmin = token.role === "admin" || token.role === "super-admin"

    if (!isOwner && !isAdmin) {
      return NextResponse.json(
        { error: "You don't have permission to update this job" },
        { status: 403 }
      )
    }

    const body = await request.json()
    const validatedData = jobUpdateSchema.parse(body)

    // Check if trying to publish (status = "active") - require complete profile
    if (validatedData.status === "active" && !isAdmin) {
      const AlumniProfile = (await import("@/lib/db/models/AlumniProfile")).default
      const User = (await import("@/lib/db/models/User")).default
      const { calculateProfileCompletion } = await import("@/lib/utils/profile-completion")

      const user = await User.findById(token.id).lean()
      const alumniProfile = await AlumniProfile.findOne({ userId: token.id }).lean()

      const completionData = calculateProfileCompletion({
        user: user as any,
        profile: alumniProfile as any,
      })

      // Only check required fields, not optional ones
      if (completionData.completion < 100) {
        const missingRequiredFields = completionData.requiredFields.filter(
          (field) => !completionData.completedFields.includes(field)
        )
        return NextResponse.json(
          {
            error: "Please complete your profile before publishing jobs",
            message: "You must complete all required profile fields to publish job postings. Optional fields can be completed later.",
            completion: completionData.completion,
            missingFields: missingRequiredFields,
          },
          { status: 400 }
        )
      }
    }

    // Update job
    Object.assign(job, validatedData)
    await job.save()

    const updatedJob = await Job.findById(id)
      .populate("postedById", "firstName lastName email image")
      .lean()

    return NextResponse.json({
      message: "Job updated successfully",
      job: {
        ...updatedJob,
        id: updatedJob!._id.toString(),
        postedById: updatedJob!.postedById.toString(),
      },
    })
  } catch (error: any) {
    if (error.name === "ZodError") {
      return NextResponse.json(
        { error: "Validation error", details: error.errors },
        { status: 400 }
      )
    }
    return handleApiError(error)
  }
}

/**
 * DELETE /api/jobs/[id]
 * Delete a job posting (only by owner or admin)
 */
export async function DELETE(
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

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid job ID" }, { status: 400 })
    }

    const job = await Job.findById(id)

    if (!job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 })
    }

    // Check permissions: only owner or admin can delete
    const isOwner = job.postedById.toString() === token.id
    const isAdmin = token.role === "admin" || token.role === "super-admin"

    if (!isOwner && !isAdmin) {
      return NextResponse.json(
        { error: "You don't have permission to delete this job" },
        { status: 403 }
      )
    }

    await Job.findByIdAndDelete(id)

    return NextResponse.json({
      message: "Job deleted successfully",
    })
  } catch (error) {
    return handleApiError(error)
  }
}

