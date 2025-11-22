import { NextRequest, NextResponse } from "next/server"
import { getToken } from "next-auth/jwt"
import { connectDB } from "@/lib/db/connect"
import User from "@/lib/db/models/User"
import { handleApiError } from "@/lib/api-error-handler"

/**
 * GET /api/admin/admins
 * Get all admin users (super-admin only)
 */
export async function GET(request: NextRequest) {
  try {
    const token = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET,
    })

    // Only super-admin can view all admins
    if (!token?.id || token.role !== "super-admin") {
      return NextResponse.json(
        { error: "Unauthorized. Only super-admins can view admin users." },
        { status: 401 }
      )
    }

    await connectDB()

    const { searchParams } = new URL(request.url)
    const includeInactive = searchParams.get("includeInactive") === "true"

    // Get all admin and super-admin users
    const query: any = {
      role: { $in: ["admin", "super-admin"] },
    }

    if (!includeInactive) {
      query.$or = [
        { isActive: { $ne: false } }, // Active admins
        { isActive: { $exists: false } }, // Legacy admins without isActive field
      ]
    }

    const admins = await User.find(query)
      .select("-password") // Don't return passwords
      .sort({ createdAt: -1 })
      .lean()

    return NextResponse.json({
      admins: admins.map((admin) => ({
        id: admin._id.toString(),
        email: admin.email,
        firstName: admin.firstName,
        lastName: admin.lastName,
        role: admin.role,
        isActive: admin.isActive !== false, // Default to true if not set
        shouldChangePassword: admin.shouldChangePassword || false,
        emailVerified: admin.emailVerified,
        createdAt: admin.createdAt,
        updatedAt: admin.updatedAt,
      })),
    })
  } catch (error) {
    return handleApiError(error)
  }
}

