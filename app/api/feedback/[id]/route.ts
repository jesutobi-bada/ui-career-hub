import { NextRequest, NextResponse } from "next/server"
import { getAuthToken } from "@/lib/auth/get-token"
import { connectDB } from "@/lib/db/connect"
import Feedback from "@/lib/db/models/Feedback"
import { handleApiError, apiResponse } from "@/lib/api-error-handler"
import { z } from "zod"
import ActivityLog from "@/lib/db/models/ActivityLog"

const updateFeedbackSchema = z.object({
  status: z.enum(["pending", "reviewed", "resolved", "dismissed"]).optional(),
  response: z.string().max(2000, "Response too long").nullable().optional(),
  priority: z.enum(["low", "medium", "high", "urgent"]).optional(),
})

// Type for populated feedback
interface PopulatedUser {
  _id: any
  firstName: string
  lastName: string
  email: string
}

interface PopulatedFeedback {
  _id: any
  submittedBy?: PopulatedUser | null
  type: string
  subject: string
  message: string
  email?: string | null
  status: string
  priority: string
  reviewedBy?: PopulatedUser | null
  reviewedAt?: Date | null
  response?: string | null
  createdAt: Date
  updatedAt: Date
}

/**
 * GET /api/feedback/[id]
 * Get a specific feedback by ID
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const token = await getAuthToken(request)

    if (!token?.id) {
      return apiResponse.unauthorized("Authentication required")
    }

    const { id } = await params
    await connectDB()

    const feedback = await Feedback.findById(id)
      .populate("submittedBy", "firstName lastName email")
      .populate("reviewedBy", "firstName lastName email")
      .lean() as PopulatedFeedback | null

    if (!feedback) {
      return apiResponse.notFound("Feedback not found")
    }

    const isAdmin = token.role === "admin" || token.role === "super-admin"

    // Check if user has permission to view this feedback
    if (!isAdmin && feedback.submittedBy?._id?.toString() !== token.id) {
      return apiResponse.forbidden("You don't have permission to view this feedback")
    }

    return apiResponse.success({
      id: feedback._id.toString(),
      submittedBy: feedback.submittedBy
        ? {
            id: feedback.submittedBy._id.toString(),
            name: `${feedback.submittedBy.firstName} ${feedback.submittedBy.lastName}`,
            email: feedback.submittedBy.email,
          }
        : null,
      type: feedback.type,
      subject: feedback.subject,
      message: feedback.message,
      email: feedback.email,
      status: feedback.status,
      priority: feedback.priority,
      reviewedBy: feedback.reviewedBy
        ? {
            id: feedback.reviewedBy._id.toString(),
            name: `${feedback.reviewedBy.firstName} ${feedback.reviewedBy.lastName}`,
          }
        : null,
      reviewedAt: feedback.reviewedAt,
      response: feedback.response,
      createdAt: feedback.createdAt,
      updatedAt: feedback.updatedAt,
    })
  } catch (error) {
    return handleApiError(error)
  }
}

/**
 * PATCH /api/feedback/[id]
 * Update feedback (admin only)
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const token = await getAuthToken(request)

    if (!token?.id) {
      return apiResponse.unauthorized("Authentication required")
    }

    const isAdmin = token.role === "admin" || token.role === "super-admin"
    if (!isAdmin) {
      return apiResponse.forbidden("Only admins can update feedback")
    }

    const { id } = await params
    const body = await request.json()
    const validatedData = updateFeedbackSchema.parse(body)

    await connectDB()

    const feedback = await Feedback.findById(id)
    if (!feedback) {
      return apiResponse.notFound("Feedback not found")
    }

    // Update feedback
    const updateData: Record<string, any> = {}
    if (validatedData.status !== undefined) {
      updateData.status = validatedData.status
      if (validatedData.status !== "pending" && !feedback.reviewedAt) {
        updateData.reviewedBy = token.id
        updateData.reviewedAt = new Date()
      }
    }
    if (validatedData.response !== undefined) {
      updateData.response = validatedData.response
    }
    if (validatedData.priority !== undefined) {
      updateData.priority = validatedData.priority
    }

    const updatedFeedback = await Feedback.findByIdAndUpdate(id, updateData, { new: true })
      .populate("submittedBy", "firstName lastName email")
      .populate("reviewedBy", "firstName lastName email")
      .lean() as PopulatedFeedback

    // Log activity
    await ActivityLog.create({
      userId: token.id,
      type: "feedback-resolve",
      action: `Updated feedback: ${feedback.subject}`,
      details: {
        feedbackId: id,
        changes: updateData,
      },
      ipAddress: request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip") || null,
      userAgent: request.headers.get("user-agent") || null,
    })

    return apiResponse.success({
      message: "Feedback updated successfully",
      feedback: {
        id: updatedFeedback._id.toString(),
        status: updatedFeedback.status,
        priority: updatedFeedback.priority,
        response: updatedFeedback.response,
        reviewedBy: updatedFeedback.reviewedBy
          ? {
              id: updatedFeedback.reviewedBy._id.toString(),
              name: `${updatedFeedback.reviewedBy.firstName} ${updatedFeedback.reviewedBy.lastName}`,
            }
          : null,
        reviewedAt: updatedFeedback.reviewedAt,
      },
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return apiResponse.error("Validation error", 400, "VALIDATION_ERROR")
    }
    return handleApiError(error)
  }
}