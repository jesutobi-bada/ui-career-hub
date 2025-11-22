import { NextRequest, NextResponse } from "next/server"
import { getToken } from "next-auth/jwt"
import { connectDB } from "@/lib/db/connect"
import User from "@/lib/db/models/User"
import { handleApiError } from "@/lib/api-error-handler"
import { z } from "zod"

const updateUserSchema = z.object({
  isActive: z.boolean().optional(),
})

/**
 * GET /api/admin/users/[id]
 * Get a specific user by ID (admin only)
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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

    const { id } = await params
    const user = await User.findById(id)
      .select("-password")
      .lean()

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    // Only allow viewing students and alumni (not admins)
    if (user.role === "admin" || user.role === "super-admin") {
      return NextResponse.json(
        { error: "Cannot view admin users via this endpoint" },
        { status: 403 }
      )
    }

    return NextResponse.json({
      user: {
        id: user._id.toString(),
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        emailVerified: user.emailVerified,
        image: user.image,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    })
  } catch (error) {
    return handleApiError(error)
  }
}

/**
 * DELETE /api/admin/users/[id]
 * Delete a user (admin only)
 * This will also delete associated profiles (student/alumni)
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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

    const { id } = await params

    // Prevent deleting yourself
    if (id === token.id) {
      return NextResponse.json(
        { error: "You cannot delete your own account" },
        { status: 403 }
      )
    }

    const user = await User.findById(id)

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    // Prevent deleting admins via this endpoint
    if (user.role === "admin" || user.role === "super-admin") {
      return NextResponse.json(
        { error: "Cannot delete admin users via this endpoint. Use /api/admin/admins/[id] instead." },
        { status: 403 }
      )
    }

    // Delete associated profiles
    // Import models dynamically to avoid circular dependencies
    const StudentProfile = (await import("@/lib/db/models/StudentProfile")).default
    const AlumniProfile = (await import("@/lib/db/models/AlumniProfile")).default

    if (user.role === "student") {
      await StudentProfile.deleteOne({ userId: user._id })
    } else if (user.role === "alumni") {
      await AlumniProfile.deleteOne({ userId: user._id })
    }

    // Delete the user
    await User.findByIdAndDelete(id)

    return NextResponse.json({ message: "User deleted successfully" })
  } catch (error) {
    return handleApiError(error)
  }
}

/**
 * PATCH /api/admin/users/[id]
 * Update a user (admin only)
 * Can deactivate/reactivate users (students and alumni)
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const token = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET,
    })

    const isAdmin = token?.role === "admin" || token?.role === "super-admin"
    if (!token?.id || !isAdmin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params
    const body = await request.json()
    const validatedData = updateUserSchema.parse(body)

    await connectDB()

    const user = await User.findById(id)

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    // Only allow updating students and alumni (not admins)
    if (user.role === "admin" || user.role === "super-admin") {
      return NextResponse.json(
        { error: "Cannot update admin users via this endpoint. Use /api/admin/admins/[id] instead." },
        { status: 403 }
      )
    }

    // Prevent self-deactivation
    if (id === token.id && validatedData.isActive === false) {
      return NextResponse.json(
        { error: "You cannot deactivate your own account" },
        { status: 403 }
      )
    }

    // Update the user
    if (validatedData.isActive !== undefined) {
      user.isActive = validatedData.isActive
      // Set deactivatedAt timestamp when deactivating, clear when reactivating
      if (validatedData.isActive === false) {
        user.deactivatedAt = new Date()
      } else {
        user.deactivatedAt = null
      }
    }

    await user.save()

    return NextResponse.json({
      message: "User updated successfully",
      user: {
        id: user._id.toString(),
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        isActive: user.isActive !== false,
        emailVerified: user.emailVerified,
        image: user.image,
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

