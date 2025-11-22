import { NextRequest, NextResponse } from "next/server"
import { getToken } from "next-auth/jwt"
import { connectDB } from "@/lib/db/connect"
import User from "@/lib/db/models/User"
import { handleApiError } from "@/lib/api-error-handler"

/**
 * POST /api/users/deactivate
 * Allow users to deactivate their own account (except super-admin)
 */
export async function POST(request: NextRequest) {
  try {
    const token = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET,
    })

    if (!token?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    await connectDB()

    const user = await User.findById(token.id)

    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      )
    }

    // Prevent super-admin from deactivating themselves
    if (user.role === "super-admin") {
      return NextResponse.json(
        { error: "Super-admins cannot deactivate their own account" },
        { status: 403 }
      )
    }

    // Deactivate the account
    user.isActive = false
    user.deactivatedAt = new Date()
    await user.save()

    return NextResponse.json({
      message: "Account deactivated successfully. It will be permanently deleted after 30 days of inactivity.",
    })
  } catch (error) {
    return handleApiError(error)
  }
}


