import { NextRequest, NextResponse } from "next/server"
import { getToken } from "next-auth/jwt"
import { connectDB } from "@/lib/db/connect"
import User from "@/lib/db/models/User"
import StudentProfile from "@/lib/db/models/StudentProfile"
import { studentProfileSchema } from "@/lib/validations/profile"
import { handleApiError } from "@/lib/api-error-handler"
import { z } from "zod"

/**
 * GET /api/users/profile/student
 * Get current user's student profile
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

    // Verify user is a student
    const user = await User.findById(token.id).lean()
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    if (user.role !== "student") {
      return NextResponse.json(
        { error: "This endpoint is only for students" },
        { status: 403 }
      )
    }

    // Get or create student profile
    let profile = await StudentProfile.findOne({ userId: user._id }).lean()

    if (!profile) {
      // Create empty profile if it doesn't exist
      const newProfile = await StudentProfile.create({
        userId: user._id,
        department: "",
        skills: [],
        portfolioLinks: [],
      })
      profile = newProfile.toObject() as any
    }

    if (!profile) {
      return NextResponse.json(
        { error: "Failed to create profile" },
        { status: 500 }
      )
    }

    return NextResponse.json({
      profile: {
        ...profile,
        id: profile._id.toString(),
        userId: profile.userId.toString(),
      },
    })
  } catch (error) {
    return handleApiError(error)
  }
}

/**
 * PUT /api/users/profile/student
 * Update current user's student profile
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
    const validatedData = studentProfileSchema.parse(body)

    await connectDB()

    // Verify user is a student
    const user = await User.findById(token.id).lean()
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    if (user.role !== "student") {
      return NextResponse.json(
        { error: "This endpoint is only for students" },
        { status: 403 }
      )
    }

    // Update or create student profile
    const profile = await StudentProfile.findOneAndUpdate(
      { userId: user._id },
      validatedData,
      {
        new: true,
        upsert: true,
        runValidators: true,
      }
    ).lean()

    return NextResponse.json({
      message: "Student profile updated successfully",
      profile: {
        ...profile,
        id: profile._id.toString(),
        userId: profile.userId.toString(),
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

