import { NextRequest, NextResponse } from "next/server"
import { getToken } from "next-auth/jwt"
import { connectDB } from "@/lib/db/connect"
import Job from "@/lib/db/models/Job"
import Application from "@/lib/db/models/Application"
import User from "@/lib/db/models/User"
import StudentProfile from "@/lib/db/models/StudentProfile"
import { handleApiError } from "@/lib/api-error-handler"

/**
 * GET /api/jobs/[id]/applications
 * Get all applications for a specific job (owner or admin only)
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

    // Check permissions: only owner or admin can view applications
    const isOwner = job.postedById.toString() === token.id
    const isAdmin = token.role === "admin" || token.role === "super-admin"

    if (!isOwner && !isAdmin) {
      return NextResponse.json(
        { error: "You don't have permission to view applications for this job" },
        { status: 403 }
      )
    }

    const { searchParams } = new URL(request.url)
    const status = searchParams.get("status")
    const page = parseInt(searchParams.get("page") || "1")
    const limit = parseInt(searchParams.get("limit") || "20")

    const query: any = { jobId: id }
    if (status) {
      query.status = status
    }

    const skip = (page - 1) * limit

    const [applications, total] = await Promise.all([
      Application.find(query)
        .populate("applicantId", "firstName lastName email image")
        .sort({ submittedAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Application.countDocuments(query),
    ])

    // Get student profiles for applicants
    const applicantIds = applications.map((app: any) => app.applicantId._id.toString())
    const studentProfiles = await StudentProfile.find({
      userId: { $in: applicantIds },
    }).lean()

    const profileMap = new Map(
      studentProfiles.map((profile: any) => [profile.userId.toString(), profile])
    )

    return NextResponse.json({
      applications: applications.map((app: any) => {
        const profile = profileMap.get(app.applicantId._id.toString())
        return {
          id: app._id.toString(),
          applicant: {
            id: app.applicantId._id.toString(),
            name: `${app.applicantId.firstName} ${app.applicantId.lastName}`,
            email: app.applicantId.email,
            image: app.applicantId.image,
            department: profile?.department || null,
            graduationYear: profile?.graduationYear || null,
          },
          status: app.status,
          coverLetter: app.coverLetter,
          resumeUrl: app.resumeUrl,
          documents: app.documents || [],
          submittedAt: app.submittedAt,
          updatedAt: app.updatedAt,
        }
      }),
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

