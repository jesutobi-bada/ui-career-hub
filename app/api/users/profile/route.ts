import { NextRequest, NextResponse } from "next/server"
import { getToken } from "next-auth/jwt"
import { authConfig } from "@/lib/auth/config"
import { connectDB } from "@/lib/db/connect"
import User from "@/lib/db/models/User"
import StudentProfile from "@/lib/db/models/StudentProfile"
import AlumniProfile from "@/lib/db/models/AlumniProfile"
import { handleApiError } from "@/lib/api-error-handler"

/**
 * GET /api/users/profile
 * Get current user's profile
 */
export async function GET(request: NextRequest) {
  try {
    const token = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET,
    })

    if (!token?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    await connectDB()

    // Get user with profile
    const user = await User.findById(token.id).lean()

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    // Get profile based on role
    let profile = null
    if (user.role === "student") {
      profile = await StudentProfile.findOne({ userId: user._id }).lean()
    } else if (user.role === "alumni") {
      profile = await AlumniProfile.findOne({ userId: user._id }).lean()
    }

    return NextResponse.json({
      user: {
        id: user._id.toString(),
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        image: user.image,
        emailVerified: user.emailVerified,
        createdAt: user.createdAt,
      },
      profile: profile
        ? {
            ...profile,
            id: profile._id.toString(),
            userId: profile.userId.toString(),
          }
        : null,
    })
  } catch (error) {
    return handleApiError(error)
  }
}

/**
 * PUT /api/users/profile
 * Update current user's basic profile information
 */
export async function PUT(request: NextRequest) {
  try {
    const token = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET,
    })

    if (!token?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { firstName, lastName, image } = body

    await connectDB()

    // Update user basic info
    const updateData: { firstName?: string; lastName?: string; image?: string | null } = {}

    if (firstName !== undefined) {
      updateData.firstName = firstName
    }
    if (lastName !== undefined) {
      updateData.lastName = lastName
    }
    if (image !== undefined) {
      updateData.image = image || null
    }

    const user = await User.findByIdAndUpdate(token.id, updateData, {
      new: true,
      runValidators: true,
    }).lean()

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    return NextResponse.json({
      message: "Profile updated successfully",
      user: {
        id: user._id.toString(),
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        image: user.image,
      },
    })
  } catch (error) {
    return handleApiError(error)
  }
}

