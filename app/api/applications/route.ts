import { NextRequest, NextResponse } from "next/server"
import { getAuthToken } from "@/lib/auth/get-token"
import { connectDB } from "@/lib/db/connect"
import Application from "@/lib/db/models/Application"
import Job from "@/lib/db/models/Job"
import User from "@/lib/db/models/User"
import StudentProfile from "@/lib/db/models/StudentProfile"
import { applicationSchema } from "@/lib/validations/application"
import { handleApiError } from "@/lib/api-error-handler"
import ActivityLog from "@/lib/db/models/ActivityLog"
import mongoose from "mongoose"

/**
 * GET /api/applications
 * Get all applications for the current user (student) or filter by jobId
 */
export async function GET(request: NextRequest) {
  try {
    const token = await getAuthToken(request)

    if (!token?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    await connectDB()

    // Students can only see their own applications
    // Employers/admins can filter by jobId
    const { searchParams } = new URL(request.url)
    const jobId = searchParams.get("jobId")
    const status = searchParams.get("status")
    const page = parseInt(searchParams.get("page") || "1")
    const limit = parseInt(searchParams.get("limit") || "20")

    const user = await User.findById(token.id).lean()
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    const isStudent = user.role === "student"
    const isAdmin = user.role === "admin" || user.role === "super-admin"

    const query: any = {}

    // Students can only see their own applications
    if (isStudent) {
      query.applicantId = token.id
      
      // 🔧 FIX: Students can also filter by jobId to check if they applied
      if (jobId) {
        query.jobId = jobId
      }
    } else {
      // Filter by jobId if provided (for employers/admins)
      if (jobId) {
        // Check if user owns the job or is admin
        const job = await Job.findById(jobId).lean()
        if (!job) {
          return NextResponse.json({ error: "Job not found" }, { status: 404 })
        }

        const isOwner = job.postedById.toString() === token.id
        if (!isOwner && !isAdmin) {
          return NextResponse.json(
            { error: "You don't have permission to view applications for this job" },
            { status: 403 }
          )
        }

        query.jobId = jobId
      }
    }

    // Filter by status if provided
    if (status) {
      query.status = status
    }

    const skip = (page - 1) * limit

    // Get applications with populated job and applicant data
    const [applications, total] = await Promise.all([
      Application.find(query)
        .populate("jobId", "title description jobType location salaryMin salaryMax currency deadline status createdAt postedById")
        .populate("applicantId", "firstName lastName email image")
        .sort({ submittedAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Application.countDocuments(query),
    ])

    // Get job owner info and alumni profiles
    const jobIds = applications
      .map((app: any) => app.jobId)
      .filter((job: any) => job && typeof job === "object")
      .map((job: any) => (job._id?.toString() || job.id))

    const jobs = await Job.find({ _id: { $in: jobIds } })
      .populate("postedById", "firstName lastName email image")
      .lean()

    const alumniUserIds = jobs
      .map((job: any) => {
        const postedBy = job.postedById
        return typeof postedBy === "object" && postedBy !== null
          ? (postedBy._id?.toString() || postedBy.id)
          : null
      })
      .filter((id: string | null) => id !== null)

    const AlumniProfile = (await import("@/lib/db/models/AlumniProfile")).default
    const alumniProfiles = await AlumniProfile.find({
      userId: { $in: alumniUserIds },
    }).lean()

    const alumniProfileMap = new Map(
      alumniProfiles.map((profile: any) => [profile.userId.toString(), profile])
    )

    // Get student profiles for applicants
    const applicantIds = applications
      .map((app: any) => app.applicantId)
      .filter((applicant: any) => applicant && typeof applicant === "object")
      .map((applicant: any) => (applicant._id?.toString() || applicant.id))

    const studentProfiles = await StudentProfile.find({
      userId: { $in: applicantIds },
    }).lean()

    const studentProfileMap = new Map(
      studentProfiles.map((profile: any) => [profile.userId.toString(), profile])
    )

    // Create job map with employer info
    const jobMap = new Map()
    jobs.forEach((job: any) => {
      const postedBy = job.postedById
      const userId = typeof postedBy === "object" && postedBy !== null
        ? (postedBy._id?.toString() || postedBy.id)
        : job.postedById.toString()

      const alumniProfile = alumniProfileMap.get(userId)
      const companyName = alumniProfile?.companyName || null
      const companyLogo = alumniProfile?.companyLogoUrl || null
      const profilePictureUrl = alumniProfile?.profilePictureUrl || null

      jobMap.set(job._id.toString(), {
        ...job,
        id: job._id.toString(),
        postedById: typeof postedBy === "object" && postedBy !== null
          ? {
              id: userId,
              firstName: postedBy.firstName,
              lastName: postedBy.lastName,
              email: postedBy.email,
              image: postedBy.image,
              companyName,
              companyLogo,
              profilePictureUrl,
            }
          : userId,
      })
    })

    return NextResponse.json({
      applications: applications.map((app: any) => {
        const job = jobMap.get(app.jobId._id?.toString() || app.jobId.toString()) || app.jobId
        const applicant = app.applicantId
        const applicantId = typeof applicant === "object" && applicant !== null
          ? (applicant._id?.toString() || applicant.id)
          : app.applicantId.toString()

        const studentProfile = studentProfileMap.get(applicantId)

        return {
          id: app._id.toString(),
          jobId: app.jobId._id?.toString() || app.jobId.toString(),
          job: typeof job === "object" && job !== null ? job : {
            id: app.jobId._id?.toString() || app.jobId.toString(),
            title: app.jobId.title || "Unknown Job",
          },
          applicantId,
          applicant: typeof applicant === "object" && applicant !== null
            ? {
                id: applicantId,
                firstName: applicant.firstName,
                lastName: applicant.lastName,
                email: applicant.email,
                image: applicant.image,
                department: studentProfile?.department || null,
                graduationYear: studentProfile?.graduationYear || null,
              }
            : {
                id: applicantId,
                firstName: "",
                lastName: "",
                email: "",
                image: null,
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
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    return handleApiError(error)
  }
}

/**
 * POST /api/applications
 * Create a new job application (students only)
 */
export async function POST(request: NextRequest) {
  try {
    const token = await getAuthToken(request)

    if (!token?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const validatedData = applicationSchema.parse(body)

    await connectDB()

    // Verify user is a student
    const user = await User.findById(token.id).lean()
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    if (user.role !== "student") {
      return NextResponse.json(
        { error: "Only students can apply for jobs" },
        { status: 403 }
      )
    }

    // Verify job exists and is active
    const job = await Job.findById(validatedData.jobId).lean()
    if (!job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 })
    }

    if (job.status !== "active") {
      return NextResponse.json(
        { error: "Cannot apply to a job that is not active" },
        { status: 400 }
      )
    }

    // Check if job has a deadline and if it has passed
    if (job.deadline && new Date(job.deadline) < new Date()) {
      return NextResponse.json(
        { error: "Application deadline has passed" },
        { status: 400 }
      )
    }

    // Check if user has already applied for this job
    const existingApplication = await Application.findOne({
      jobId: validatedData.jobId,
      applicantId: token.id,
    }).lean()

    if (existingApplication) {
      return NextResponse.json(
        { error: "You have already applied for this job" },
        { status: 400 }
      )
    }

    // Get student profile to check if resume exists
    const studentProfile = await StudentProfile.findOne({ userId: token.id }).lean()
    const resumeUrl = validatedData.resumeUrl || studentProfile?.resumeUrl || null

    if (!resumeUrl) {
      return NextResponse.json(
        { error: "Resume is required. Please upload your resume in your profile first." },
        { status: 400 }
      )
    }

    // Create application
    const application = await Application.create({
      jobId: validatedData.jobId,
      applicantId: token.id,
      coverLetter: validatedData.coverLetter || null,
      resumeUrl,
      documents: validatedData.documents || [],
      submittedAt: new Date(),
    })

    // Update job application count
    await Job.findByIdAndUpdate(validatedData.jobId, {
      $inc: { applicationCount: 1 },
    })

    // Get IP address and user agent
    const ipAddress = request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip") || null
    const userAgent = request.headers.get("user-agent") || null

    // Log activity
    await ActivityLog.create({
      userId: token.id,
      type: "application-submit",
      action: `Applied for job: ${job.title}`,
      details: {
        applicationId: application._id.toString(),
        jobId: validatedData.jobId,
      },
      ipAddress,
      userAgent,
    })

    // Populate job and applicant for response
    const populatedApplication = await Application.findById(application._id)
      .populate("jobId", "title")
      .populate("applicantId", "firstName lastName email")
      .lean()

    return NextResponse.json(
      {
        message: "Application submitted successfully",
        application: {
          id: application._id.toString(),
          jobId: validatedData.jobId,
          applicantId: token.id,
          status: application.status,
          offerSalary: (application as any).offerSalary || null,
          offerCurrency: (application as any).offerCurrency || null,
          coverLetter: application.coverLetter,
          resumeUrl: application.resumeUrl,
          documents: application.documents,
          submittedAt: application.submittedAt,
        },
      },
      { status: 201 }
    )
  } catch (error) {
    if (error instanceof mongoose.Error.ValidationError) {
      return NextResponse.json(
        { error: "Validation error", details: error.errors },
        { status: 400 }
      )
    }
    if (error instanceof mongoose.Error.CastError) {
      return NextResponse.json(
        { error: "Invalid job ID" },
        { status: 400 }
      )
    }
    return handleApiError(error)
  }
}