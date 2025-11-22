import { NextRequest, NextResponse } from "next/server"
import { getToken } from "next-auth/jwt"
import { connectDB } from "@/lib/db/connect"
import User from "@/lib/db/models/User"
import StudentProfile from "@/lib/db/models/StudentProfile"
import AlumniProfile from "@/lib/db/models/AlumniProfile"
import Job from "@/lib/db/models/Job"
import { handleApiError } from "@/lib/api-error-handler"

/**
 * GET /api/users/[id]/profile
 * Get a user's public profile by their user ID
 * Allows viewing employer profiles from job postings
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

    // Require authentication to view profiles (prevents abuse)
    if (!token?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id: userId } = await params

    if (!userId) {
      return NextResponse.json({ error: "User ID is required" }, { status: 400 })
    }

    await connectDB()

    // Get user
    const user = await User.findById(userId).lean()

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    // Get profile based on role
    let profile = null
    if (user.role === "student") {
      profile = await StudentProfile.findOne({ userId: user._id }).lean()
    } else if (user.role === "alumni") {
      profile = await AlumniProfile.findOne({ userId: user._id }).lean()
    }

    // For alumni/employers, also fetch their active job postings with full details
    let jobs = undefined
    if (user.role === "alumni") {
      const activeJobs = await Job.find({
        postedById: user._id,
        status: "active",
      })
        .sort({ createdAt: -1 })
        .limit(10)
        .lean()

      // Get alumni profile for company info
      const alumniProfile = await AlumniProfile.findOne({ userId: user._id }).lean()
      const companyName = alumniProfile?.companyName || null
      const companyLogo = alumniProfile?.companyLogoUrl || null
      const profilePictureUrl = alumniProfile?.profilePictureUrl || null

      jobs = activeJobs.map((job: any) => ({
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
        postedById: {
          id: user._id.toString(),
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          image: user.image,
          companyName,
          companyLogo,
          profilePictureUrl,
        },
      }))
    }

    return NextResponse.json({
      id: user._id.toString(),
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      image: user.image,
      role: user.role,
      profile: profile
        ? {
            ...profile,
            id: profile._id.toString(),
            userId: profile.userId.toString(),
          }
        : null,
      jobs,
    })
  } catch (error) {
    return handleApiError(error)
  }
}

