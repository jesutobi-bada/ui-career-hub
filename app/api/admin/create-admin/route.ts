import { NextRequest, NextResponse } from "next/server"
import { getToken } from "next-auth/jwt"
import { connectDB } from "@/lib/db/connect"
import User from "@/lib/db/models/User"
import bcrypt from "bcryptjs"
import { z } from "zod"
import { handleApiError } from "@/lib/api-error-handler"

const createAdminSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      "Password must contain at least one uppercase letter, one lowercase letter, and one number"
    ),
  firstName: z.string().min(1, "First name is required").max(50),
  lastName: z.string().min(1, "Last name is required").max(50),
})

/**
 * POST /api/admin/create-admin
 * Create a new admin user (admin only)
 * 
 * This endpoint allows existing admins to create new admin users.
 * For initial admin creation, use the script: npx tsx scripts/create-admin.ts
 */
export async function POST(request: NextRequest) {
  try {
    const token = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET,
    })

    // Only allow super-admin to create other admins
    if (!token?.id || token.role !== "super-admin") {
      return NextResponse.json(
        { error: "Unauthorized. Only super-admins can create admin users." },
        { status: 401 }
      )
    }

    const body = await request.json()
    const validatedData = createAdminSchema.parse(body)

    await connectDB()

    // Check if user already exists
    const existingUser = await User.findOne({
      email: validatedData.email.toLowerCase().trim(),
    })

    if (existingUser) {
      return NextResponse.json(
        {
          error: "User with this email already exists",
          existingRole: existingUser.role,
        },
        { status: 400 }
      )
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(validatedData.password, 10)

    // Create admin user (not super-admin - only script can create super-admin)
    const adminUser = await User.create({
      email: validatedData.email.toLowerCase().trim(),
      firstName: validatedData.firstName,
      lastName: validatedData.lastName,
      password: hashedPassword,
      role: "admin", // Regular admin, not super-admin
      emailVerified: new Date(), // Auto-verify admin emails
      isActive: true, // New admins are active by default
      shouldChangePassword: false, // Force password change on first login
    })

    return NextResponse.json(
      {
        message: "Admin user created successfully",
        user: {
          id: adminUser._id.toString(),
          email: adminUser.email,
          firstName: adminUser.firstName,
          lastName: adminUser.lastName,
          role: adminUser.role,
        },
      },
      { status: 201 }
    )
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

