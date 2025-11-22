import { NextRequest, NextResponse } from "next/server"
import { getToken } from "next-auth/jwt"
import { z } from "zod"
import { connectDB } from "@/lib/db/connect"
import User from "@/lib/db/models/User"
import AlumniProfile from "@/lib/db/models/AlumniProfile"
import { alumniProfileSchema } from "@/lib/validations/profile"
import { handleApiError } from "@/lib/api-error-handler"

/**
 * GET /api/users/profile/alumni
 * Get current user's alumni profile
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

    // Verify user is an alumni
    const user = await User.findById(token.id).lean()
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    if (user.role !== "alumni") {
      return NextResponse.json(
        { error: "This endpoint is only for alumni" },
        { status: 403 }
      )
    }

    // Get or create alumni profile
    let profile = await AlumniProfile.findOne({ userId: user._id }).lean()

    if (!profile) {
      // Create empty profile if it doesn't exist
      const newProfile = await AlumniProfile.create({
        userId: user._id,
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
 * PUT /api/users/profile/alumni
 * Update current user's alumni profile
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
    const validatedData = alumniProfileSchema.parse(body)

    await connectDB()

    // Verify user is an alumni
    const user = await User.findById(token.id).lean()
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    if (user.role !== "alumni") {
      return NextResponse.json(
        { error: "This endpoint is only for alumni" },
        { status: 403 }
      )
    }

    // Update or create alumni profile
    const profile = await AlumniProfile.findOneAndUpdate(
      { userId: user._id },
      validatedData,
      {
        new: true,
        upsert: true,
        runValidators: true,
      }
    ).lean()

    return NextResponse.json({
      message: "Alumni profile updated successfully",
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

