import { NextRequest, NextResponse } from "next/server"
import { getToken } from "next-auth/jwt"
import { connectDB } from "@/lib/db/connect"
import Department from "@/lib/db/models/Department"
import { handleApiError } from "@/lib/api-error-handler"
import { z } from "zod"

const updateDepartmentSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  code: z.string().min(1).max(10).toUpperCase().optional(),
  description: z.string().max(500).nullable().optional(),
  isActive: z.boolean().optional(),
})

/**
 * PUT /api/admin/departments/[id]
 * Update a department (admin only)
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    if (!process.env.NEXTAUTH_SECRET) {
      console.error("NEXTAUTH_SECRET is not set in admin departments PUT")
      return NextResponse.json({ error: "Server configuration error" }, { status: 500 })
    }

    // NextAuth v5 uses different cookie names in production vs development
    const isProduction = process.env.NODE_ENV === "production"
    const cookieName = isProduction
      ? "__Secure-authjs.session-token"
      : "authjs.session-token"

    const token = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET,
      cookieName: cookieName, // Explicitly specify cookie name to match login route
    })

    // Allow both admin and super-admin
    const isAdmin = token?.role === "admin" || token?.role === "super-admin"
    if (!token?.id || !isAdmin) {
      return NextResponse.json(
        {
          error: "Unauthorized",
          message: token ? "Insufficient permissions" : "Authentication required",
        },
        { status: 401 }
      )
    }

    const { id } = await params
    const body = await request.json()
    const validatedData = updateDepartmentSchema.parse(body)

    await connectDB()

    // Check if updating name or code would cause a duplicate
    if (validatedData.name || validatedData.code) {
      const existing = await Department.findOne({
        _id: { $ne: id },
        $or: [
          validatedData.name ? { name: validatedData.name } : {},
          validatedData.code ? { code: validatedData.code } : {},
        ],
      })

      if (existing) {
        return NextResponse.json(
          {
            error: "Department with this name or code already exists",
          },
          { status: 400 }
        )
      }
    }

    const department = await Department.findByIdAndUpdate(
      id,
      validatedData,
      { new: true, runValidators: true }
    ).lean()

    if (!department) {
      return NextResponse.json({ error: "Department not found" }, { status: 404 })
    }

    return NextResponse.json({
      message: "Department updated successfully",
      department: {
        id: department._id.toString(),
        name: department.name,
        code: department.code,
        description: department.description,
        isActive: department.isActive,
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
 * DELETE /api/admin/departments/[id]
 * Delete a department (admin only)
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    if (!process.env.NEXTAUTH_SECRET) {
      console.error("NEXTAUTH_SECRET is not set in admin departments DELETE")
      return NextResponse.json({ error: "Server configuration error" }, { status: 500 })
    }

    // NextAuth v5 uses different cookie names in production vs development
    const isProduction = process.env.NODE_ENV === "production"
    const cookieName = isProduction
      ? "__Secure-authjs.session-token"
      : "authjs.session-token"

    const token = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET,
      cookieName: cookieName, // Explicitly specify cookie name to match login route
    })

    // Allow both admin and super-admin
    const isAdmin = token?.role === "admin" || token?.role === "super-admin"
    if (!token?.id || !isAdmin) {
      return NextResponse.json(
        {
          error: "Unauthorized",
          message: token ? "Insufficient permissions" : "Authentication required",
        },
        { status: 401 }
      )
    }

    const { id } = await params

    await connectDB()

    const department = await Department.findByIdAndDelete(id)

    if (!department) {
      return NextResponse.json({ error: "Department not found" }, { status: 404 })
    }

    return NextResponse.json({
      message: "Department deleted successfully",
    })
  } catch (error) {
    return handleApiError(error)
  }
}

