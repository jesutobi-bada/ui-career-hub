import { NextRequest, NextResponse } from "next/server"
import { getToken } from "next-auth/jwt"
import { connectDB } from "@/lib/db/connect"
import User from "@/lib/db/models/User"
import StudentProfile from "@/lib/db/models/StudentProfile"
import AlumniProfile from "@/lib/db/models/AlumniProfile"
import { handleApiError } from "@/lib/api-error-handler"
import { z } from "zod"

const deleteAccountSchema = z.object({
  password: z.string().min(1, "Password is required to confirm account deletion"),
})

/**
 * POST /api/users/delete
 * Allow users to permanently delete their own account (except super-admin)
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

    const body = await request.json()
    const { password } = deleteAccountSchema.parse(body)

    await connectDB()

    const user = await User.findById(token.id).select("+password")

    if (!user || !user.password) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      )
    }

    // Prevent super-admin from deleting themselves
    if (user.role === "super-admin") {
      return NextResponse.json(
        { error: "Super-admins cannot delete their own account" },
        { status: 403 }
      )
    }

    // Verify password
    const bcrypt = await import("bcryptjs")
    const isPasswordValid = await bcrypt.default.compare(password, user.password)

    if (!isPasswordValid) {
      return NextResponse.json(
        { error: "Invalid password. Please enter your current password to confirm account deletion." },
        { status: 400 }
      )
    }

    // Delete associated profiles
    if (user.role === "student") {
      await StudentProfile.deleteOne({ userId: user._id })
    } else if (user.role === "alumni") {
      await AlumniProfile.deleteOne({ userId: user._id })
    }

    // Delete the user
    await User.findByIdAndDelete(user._id)

    return NextResponse.json({
      message: "Account deleted successfully",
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


