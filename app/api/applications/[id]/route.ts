import { NextRequest, NextResponse } from "next/server"
import { getToken } from "next-auth/jwt"
import { connectDB } from "@/lib/db/connect"
import Application from "@/lib/db/models/Application"
import Job from "@/lib/db/models/Job"
import User from "@/lib/db/models/User"
import StudentProfile from "@/lib/db/models/StudentProfile"
import { handleApiError } from "@/lib/api-error-handler"
import ActivityLog from "@/lib/db/models/ActivityLog"
import mongoose from "mongoose"

/**
 * GET /api/applications/[id]
 * Get a single application by ID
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

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid application ID" }, { status: 400 })
    }

    await connectDB()

    const application = await Application.findById(id)
      .populate("jobId")
      .populate("applicantId", "firstName lastName email image")
      .lean()

    if (!application) {
      return NextResponse.json({ error: "Application not found" }, { status: 404 })
    }

    const job = application.jobId as any
    const applicant = application.applicantId as any

    // Check permissions: applicant or job owner or admin can view
    const isApplicant = applicant._id.toString() === token.id
    const isOwner = job.postedById.toString() === token.id
    const isAdmin = token.role === "admin" || token.role === "super-admin"

    if (!isApplicant && !isOwner && !isAdmin) {
      return NextResponse.json(
        { error: "You don't have permission to view this application" },
        { status: 403 }
      )
    }

    // Get student profile
    const studentProfile = await StudentProfile.findOne({
      userId: applicant._id,
    }).lean()

    // Get job owner info
    const jobOwner = await User.findById(job.postedById).lean()
    
    // Get alumni profile if owner is alumni
    let companyInfo = null
    if (jobOwner?.role === "alumni") {
      const AlumniProfile = (await import("@/lib/db/models/AlumniProfile")).default
      const alumniProfile = await AlumniProfile.findOne({
        userId: job.postedById,
      }).lean()

      if (alumniProfile) {
        companyInfo = {
          companyName: alumniProfile.companyName,
          companyLogo: alumniProfile.companyLogoUrl,
          profilePictureUrl: alumniProfile.profilePictureUrl,
        }
      }
    }

    return NextResponse.json({
      application: {
        id: application._id.toString(),
        jobId: job._id.toString(),
        job: {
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
          postedById: {
            id: job.postedById.toString(),
            firstName: jobOwner?.firstName || "",
            lastName: jobOwner?.lastName || "",
            email: jobOwner?.email || "",
            image: jobOwner?.image || null,
            ...companyInfo,
          },
        },
        applicantId: applicant._id.toString(),
        applicant: {
          id: applicant._id.toString(),
          firstName: applicant.firstName,
          lastName: applicant.lastName,
          email: applicant.email,
          image: applicant.image,
          department: studentProfile?.department || null,
          graduationYear: studentProfile?.graduationYear || null,
          gpa: studentProfile?.gpa || null,
          skills: studentProfile?.skills || [],
        },
        status: application.status,
        coverLetter: application.coverLetter,
        resumeUrl: application.resumeUrl,
        documents: application.documents || [],
        offerSalary: (application as any).offerSalary || null,
        offerCurrency: (application as any).offerCurrency || null,
        submittedAt: application.submittedAt,
        updatedAt: application.updatedAt,
      },
    })
  } catch (error) {
    return handleApiError(error)
  }
}

/**
 * DELETE /api/applications/[id]
 * Withdraw/delete an application (only by applicant)
 */
export async function DELETE(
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

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid application ID" }, { status: 400 })
    }

    await connectDB()

    const application = await Application.findById(id).populate("jobId", "title").lean()

    if (!application) {
      return NextResponse.json({ error: "Application not found" }, { status: 404 })
    }

    // Check permissions: only applicant or admin can withdraw
    const isApplicant = application.applicantId.toString() === token.id
    const isAdmin = token.role === "admin" || token.role === "super-admin"

    if (!isApplicant && !isAdmin) {
      return NextResponse.json(
        { error: "You don't have permission to withdraw this application" },
        { status: 403 }
      )
    }

    const job = application.jobId as any

    // Delete application
    await Application.deleteOne({ _id: id })

    // Update job application count
    await Job.findByIdAndUpdate(application.jobId, {
      $inc: { applicationCount: -1 },
    })

    // Get IP address and user agent
    const ipAddress = request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip") || null
    const userAgent = request.headers.get("user-agent") || null

    // Log activity
    await ActivityLog.create({
      userId: token.id,
      type: "application-update",
      action: `Withdrew application for job: ${job.title}`,
      details: {
        applicationId: id,
        jobId: application.jobId.toString(),
      },
      ipAddress,
      userAgent,
    })

    return NextResponse.json({
      message: "Application withdrawn successfully",
    })
  } catch (error) {
    return handleApiError(error)
  }
}

