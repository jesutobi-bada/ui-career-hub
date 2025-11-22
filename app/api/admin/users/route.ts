import { NextRequest, NextResponse } from "next/server"
import { getToken } from "next-auth/jwt"
import { connectDB } from "@/lib/db/connect"
import User from "@/lib/db/models/User"
import { handleApiError } from "@/lib/api-error-handler"

/**
 * GET /api/admin/users
 * Get all users (students and alumni) - admin only
 */
export async function GET(request: NextRequest) {
  try {
    const token = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET,
    })

    // Only allow admin and super-admin
    const isAdmin = token?.role === "admin" || token?.role === "super-admin"
    if (!token?.id || !isAdmin) {
      return NextResponse.json(
        { error: "Unauthorized. Only admins can view users." },
        { status: 401 }
      )
    }

    await connectDB()

    const { searchParams } = new URL(request.url)
    const role = searchParams.get("role") // "student" | "alumni" | null (all)
    const includeInactive = searchParams.get("includeInactive") === "true"

    // Build query for students and alumni only (exclude admins)
    const query: any = {
      role: { $in: ["student", "alumni"] },
    }

    if (role && (role === "student" || role === "alumni")) {
      query.role = role
    }

    // For regular users, we can filter by emailVerified or other criteria
    // For now, we'll return all users matching the role

    const users = await User.find(query)
      .select("-password") // Don't return passwords
      .sort({ createdAt: -1 })
      .lean()

    return NextResponse.json({
      users: users.map((user) => ({
        id: user._id.toString(),
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        isActive: user.isActive !== false, // Default to true if not set
        emailVerified: user.emailVerified,
        image: user.image,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      })),
    })
  } catch (error) {
    return handleApiError(error)
  }
}

