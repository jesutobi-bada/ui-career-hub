import { NextRequest, NextResponse } from "next/server"
import { getToken } from "next-auth/jwt"
import { connectDB } from "@/lib/db/connect"
import Application from "@/lib/db/models/Application"
import Job from "@/lib/db/models/Job"
import { handleApiError } from "@/lib/api-error-handler"
import { z } from "zod"
import ActivityLog from "@/lib/db/models/ActivityLog"

const updateStatusSchema = z.object({
  status: z.enum(["pending", "under-review", "shortlisted", "rejected", "awaiting-acceptance", "offer-accepted", "offer-rejected"]),
  offerSalary: z.number().min(0).optional().nullable(),
  offerCurrency: z.string().optional().nullable(),
})

/**
 * PATCH /api/applications/[id]/status
 * Update application status (job owner or admin only)
 */
export async function PATCH(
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

    const body = await request.json()
    const validatedData = updateStatusSchema.parse(body)

    await connectDB()

    const application = await Application.findById(id).populate("jobId", "postedById")
    if (!application) {
      return NextResponse.json({ error: "Application not found" }, { status: 404 })
    }

    const job = application.jobId as any
    const isApplicant = application.applicantId.toString() === token.id
    const isOwner = job.postedById.toString() === token.id
    const isAdmin = token.role === "admin" || token.role === "super-admin"

    // Students can accept or reject their own offers (awaiting-acceptance status means offer sent)
    const isStudentRespondingToOffer = 
      isApplicant && 
      token.role === "student" && 
      application.status === "awaiting-acceptance" && 
      (validatedData.status === "offer-accepted" || validatedData.status === "offer-rejected")

    // Employers/admins can update status normally
    const canUpdate = isOwner || isAdmin || isStudentRespondingToOffer

    if (!canUpdate) {
      return NextResponse.json(
        { error: "You don't have permission to update this application" },
        { status: 403 }
      )
    }

    // Update application status
    application.status = validatedData.status
    
    // If employer is sending an offer (status = "awaiting-acceptance"), include offer salary if provided
    if (validatedData.status === "awaiting-acceptance" && (isOwner || isAdmin)) {
      if (validatedData.offerSalary !== undefined) {
        application.offerSalary = validatedData.offerSalary
      }
      if (validatedData.offerCurrency !== undefined) {
        application.offerCurrency = validatedData.offerCurrency
      }
    }
    
    await application.save()

    // Get IP address and user agent
    const ipAddress = request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip") || null
    const userAgent = request.headers.get("user-agent") || null

    // Log activity
    await ActivityLog.create({
      userId: token.id,
      type: "application-update",
      action: `Updated application status to ${validatedData.status}`,
      details: {
        applicationId: id,
        jobId: job._id.toString(),
        applicantId: application.applicantId.toString(),
        status: validatedData.status,
      },
      ipAddress,
      userAgent,
    })

    return NextResponse.json({
      message: "Application status updated successfully",
      application: {
        id: application._id.toString(),
        status: application.status,
        offerSalary: application.offerSalary,
        offerCurrency: application.offerCurrency,
      },
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.errors },
        { status: 400 }
      )
    }
    return handleApiError(error)
  }
}

