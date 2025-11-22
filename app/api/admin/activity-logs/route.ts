import { NextRequest, NextResponse } from "next/server"
import { getToken } from "next-auth/jwt"
import { connectDB } from "@/lib/db/connect"
import ActivityLog from "@/lib/db/models/ActivityLog"
import { handleApiError } from "@/lib/api-error-handler"

/**
 * GET /api/admin/activity-logs
 * Get activity logs (admin only)
 */
export async function GET(request: NextRequest) {
  try {
    const token = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET,
    })

    const isAdmin = token?.role === "admin" || token?.role === "super-admin"
    if (!token?.id || !isAdmin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    await connectDB()

    const { searchParams } = new URL(request.url)
    const type = searchParams.get("type")
    const userId = searchParams.get("userId")
    const startDate = searchParams.get("startDate")
    const endDate = searchParams.get("endDate")
    const page = parseInt(searchParams.get("page") || "1")
    const limit = parseInt(searchParams.get("limit") || "50")

    // Build query
    const query: any = {}

    if (type) {
      query.type = type
    }
    if (userId) {
      query.userId = userId
    }
    if (startDate || endDate) {
      query.createdAt = {}
      if (startDate) {
        query.createdAt.$gte = new Date(startDate)
      }
      if (endDate) {
        query.createdAt.$lte = new Date(endDate)
      }
    }

    const skip = (page - 1) * limit

    const [logs, total] = await Promise.all([
      ActivityLog.find(query)
        .populate("userId", "firstName lastName email role")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      ActivityLog.countDocuments(query),
    ])

    return NextResponse.json({
      logs: logs.map((log: any) => ({
        id: log._id.toString(),
        userId: log.userId
          ? {
              id: log.userId._id.toString(),
              name: `${log.userId.firstName} ${log.userId.lastName}`,
              email: log.userId.email,
              role: log.userId.role,
            }
          : null,
        type: log.type,
        action: log.action,
        details: log.details,
        ipAddress: log.ipAddress,
        userAgent: log.userAgent,
        createdAt: log.createdAt,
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

