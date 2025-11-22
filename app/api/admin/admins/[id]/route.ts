import { NextRequest, NextResponse } from "next/server"
import { getToken } from "next-auth/jwt"
import { connectDB } from "@/lib/db/connect"
import User from "@/lib/db/models/User"
import { handleApiError } from "@/lib/api-error-handler"
import { z } from "zod"

const updateAdminSchema = z.object({
  isActive: z.boolean().optional(),
})

/**
 * GET /api/admin/admins/[id]
 * Get a specific admin user (super-admin only)
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  try {
    const token = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET,
    })

    // Only super-admin can view admin details
    if (!token?.id || token.role !== "super-admin") {
      return NextResponse.json(
        { error: "Unauthorized. Only super-admins can view admin details." },
        { status: 401 }
      )
    }

    await connectDB()

    const admin = await User.findOne({
      _id: id,
      role: { $in: ["admin", "super-admin"] },
    })
      .select("-password")
      .lean()

    if (!admin) {
      return NextResponse.json(
        { error: "Admin user not found" },
        { status: 404 }
      )
    }

    return NextResponse.json({
      admin: {
        id: admin._id.toString(),
        email: admin.email,
        firstName: admin.firstName,
        lastName: admin.lastName,
        role: admin.role,
        isActive: admin.isActive !== false,
        shouldChangePassword: admin.shouldChangePassword || false,
        emailVerified: admin.emailVerified,
        image: admin.image,
        createdAt: admin.createdAt,
        updatedAt: admin.updatedAt,
      },
    })
  } catch (error) {
    return handleApiError(error)
  }
}

/**
 * PATCH /api/admin/admins/[id]
 * Update an admin user (super-admin only)
 * Can deactivate/reactivate admins
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const token = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET,
    })

    // Only super-admin can update admins
    if (!token?.id || token.role !== "super-admin") {
      return NextResponse.json(
        { error: "Unauthorized. Only super-admins can update admin users." },
        { status: 401 }
      )
    }

    const body = await request.json()
    const validatedData = updateAdminSchema.parse(body)

    await connectDB()

    // Find the admin user
    const admin = await User.findOne({
      _id: id,
      role: { $in: ["admin", "super-admin"] },
    })

    if (!admin) {
      return NextResponse.json(
        { error: "Admin user not found" },
        { status: 404 }
      )
    }

    // Prevent deactivating super-admin (only regular admins can be deactivated)
    if (admin.role === "super-admin" && validatedData.isActive === false) {
      return NextResponse.json(
        { error: "Cannot deactivate super-admin accounts" },
        { status: 400 }
      )
    }

    // Prevent self-deactivation
    if (admin._id.toString() === token.id && validatedData.isActive === false) {
      return NextResponse.json(
        { error: "Cannot deactivate your own account" },
        { status: 400 }
      )
    }

    // Update the admin
    if (validatedData.isActive !== undefined) {
      admin.isActive = validatedData.isActive
      // Set deactivatedAt timestamp when deactivating, clear when reactivating
      if (validatedData.isActive === false) {
        admin.deactivatedAt = new Date()
      } else {
        admin.deactivatedAt = null
      }
    }

    await admin.save()

    return NextResponse.json({
      message: "Admin updated successfully",
      admin: {
        id: admin._id.toString(),
        email: admin.email,
        firstName: admin.firstName,
        lastName: admin.lastName,
        role: admin.role,
        isActive: admin.isActive !== false,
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

/**
 * DELETE /api/admin/admins/[id]
 * Delete an admin user (super-admin only)
 * Only regular admins can be deleted, not super-admins
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const token = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET,
    })

    // Only super-admin can delete admins
    if (!token?.id || token.role !== "super-admin") {
      return NextResponse.json(
        { error: "Unauthorized. Only super-admins can delete admin users." },
        { status: 401 }
      )
    }

    await connectDB()

    // Find the admin user
    const admin = await User.findOne({
      _id: id,
      role: { $in: ["admin", "super-admin"] },
    })

    if (!admin) {
      return NextResponse.json(
        { error: "Admin user not found" },
        { status: 404 }
      )
    }

    // Prevent deleting super-admin
    if (admin.role === "super-admin") {
      return NextResponse.json(
        { error: "Cannot delete super-admin accounts" },
        { status: 400 }
      )
    }

    // Prevent self-deletion
    if (admin._id.toString() === token.id) {
      return NextResponse.json(
        { error: "Cannot delete your own account" },
        { status: 400 }
      )
    }

    // Delete the admin
    await User.findByIdAndDelete(id)

    return NextResponse.json({
      message: "Admin deleted successfully",
    })
  } catch (error) {
    return handleApiError(error)
  }
}

