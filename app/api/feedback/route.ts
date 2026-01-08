import { NextRequest, NextResponse } from "next/server"
import { getAuthToken } from "@/lib/auth/get-token"
import { connectDB } from "@/lib/db/connect"
import Feedback from "@/lib/db/models/Feedback"
import { handleApiError, apiResponse } from "@/lib/api-error-handler"
import { z } from "zod"
import ActivityLog from "@/lib/db/models/ActivityLog"

const createFeedbackSchema = z.object({
  type: z.enum(["general", "sexual-assault", "harassment", "technical-issue", "suggestion", "complaint", "other"]).default("general"),
  subject: z.string().min(1, "Subject is required").max(200, "Subject too long"),
  message: z.string().min(1, "Message is required").max(5000, "Message too long"),
  email: z.string().email("Invalid email").max(100, "Email too long").nullable().optional(),
})

/**
 * POST /api/feedback
 * Submit feedback (authenticated or anonymous)
 */
export async function POST(request: NextRequest) {
  try {
    const token = await getAuthToken(request)
    const body = await request.json()
    const validatedData = createFeedbackSchema.parse(body)

    await connectDB()

    // Get IP address and user agent
    const ipAddress = request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip") || null
    const userAgent = request.headers.get("user-agent") || null

    // Determine priority based on feedback type
    let priority: "low" | "medium" | "high" | "urgent" = "medium"
    if (validatedData.type === "sexual-assault" || validatedData.type === "harassment") {
      priority = "urgent"
    } else if (validatedData.type === "complaint") {
      priority = "high"
    } else if (validatedData.type === "suggestion" || validatedData.type === "general") {
      priority = "low"
    }

    // Create feedback
    const feedback = await Feedback.create({
      submittedBy: token?.id || null,
      type: validatedData.type,
      subject: validatedData.subject,
      message: validatedData.message,
      email: validatedData.email || (token?.email || null),
      status: "pending",
      priority,
    })

    // Log activity if user is authenticated
    if (token?.id) {
      await ActivityLog.create({
        userId: token.id,
        type: "feedback-submit",
        action: `Submitted feedback: ${validatedData.subject}`,
        details: {
          feedbackId: feedback._id.toString(),
          feedbackType: validatedData.type,
          priority,
        },
        ipAddress,
        userAgent,
      })
    }

    return apiResponse.success(
      {
        message: "Feedback submitted successfully",
        feedback: {
          id: feedback._id.toString(),
          type: feedback.type,
          status: feedback.status,
          createdAt: feedback.createdAt,
        },
      },
      201
    )
  } catch (error) {
    if (error instanceof z.ZodError) {
      return apiResponse.error("Validation error", 400, "VALIDATION_ERROR")
    }
    return handleApiError(error)
  }
}

/**
 * GET /api/feedback
 * Get feedback (admin only) or user's own feedback
 */
export async function GET(request: NextRequest) {
  try {
    const token = await getAuthToken(request)

    if (!token?.id) {
      return apiResponse.unauthorized("Authentication required")
    }

    await connectDB()

    const { searchParams } = new URL(request.url)
    const status = searchParams.get("status")
    const type = searchParams.get("type")
    const priority = searchParams.get("priority")
    const page = parseInt(searchParams.get("page") || "1")
    const limit = parseInt(searchParams.get("limit") || "20")

    const isAdmin = token.role === "admin" || token.role === "super-admin"

    // Build query
    const query: any = {}

    if (!isAdmin) {
      // Non-admins can only see their own feedback
      query.submittedBy = token.id
    }

    if (status) {
      query.status = status
    }
    if (type) {
      query.type = type
    }
    if (priority) {
      query.priority = priority
    }

    const skip = (page - 1) * limit

    const [feedbacks, total] = await Promise.all([
      Feedback.find(query)
        .populate("submittedBy", "firstName lastName email")
        .populate("reviewedBy", "firstName lastName email")
        .sort({ priority: -1, createdAt: -1 }) // Sort by priority first, then date
        .skip(skip)
        .limit(limit)
        .lean(),
      Feedback.countDocuments(query),
    ])

    return apiResponse.success({
      feedbacks: feedbacks.map((feedback: any) => ({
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
      })),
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




