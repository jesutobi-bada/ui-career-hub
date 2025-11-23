import { NextRequest, NextResponse } from "next/server"
import { getToken } from "next-auth/jwt"
import { connectDB } from "@/lib/db/connect"
import Department from "@/lib/db/models/Department"
import { handleApiError } from "@/lib/api-error-handler"
import { z } from "zod"

const departmentSchema = z.object({
  name: z.string().min(1, "Department name is required").max(100),
  code: z.string().min(1, "Department code is required").max(10).toUpperCase(),
  description: z.string().max(500).nullable().optional(),
  isActive: z.boolean().optional().default(true),
})

/**
 * GET /api/admin/departments
 * Get all departments (admin only)
 */
export async function GET(request: NextRequest) {
  try {
    if (!process.env.NEXTAUTH_SECRET) {
      console.error("NEXTAUTH_SECRET is not set in admin departments GET")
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

    // Log token info for debugging
    if (!token) {
      console.warn("Admin departments GET: No token found", {
        hasSecret: !!process.env.NEXTAUTH_SECRET,
        cookies: request.cookies.getAll().map(c => c.name),
      })
      return NextResponse.json(
        {
          error: "Unauthorized",
          message: "Authentication required - no token found",
        },
        { status: 401 }
      )
    }

    console.log("Admin departments GET: Token found", {
      hasId: !!token.id,
      role: token.role,
      roleType: typeof token.role,
      isAdmin: token.role === "admin" || token.role === "super-admin",
    })

    // Allow both admin and super-admin
    const userRole = token.role as string | undefined
    const isAdmin = userRole === "admin" || userRole === "super-admin"
    
    if (!token.id) {
      return NextResponse.json(
        {
          error: "Unauthorized",
          message: "Authentication required - token missing user ID",
        },
        { status: 401 }
      )
    }
    
    if (!isAdmin) {
      console.warn("Admin departments GET: User is not admin", {
        userId: token.id,
        role: userRole,
        expectedRoles: ["admin", "super-admin"],
      })
      return NextResponse.json(
        {
          error: "Unauthorized",
          message: "Admin access required",
          debug: process.env.NODE_ENV === "development" ? { 
            role: userRole,
            expectedRoles: ["admin", "super-admin"]
          } : undefined,
        },
        { status: 401 }
      )
    }

    await connectDB()

    const { searchParams } = new URL(request.url)
    const includeInactive = searchParams.get("includeInactive") === "true"

    const query = includeInactive ? {} : { isActive: true }

    const departments = await Department.find(query)
      .populate("createdBy", "firstName lastName email")
      .sort({ name: 1 })
      .lean()

    return NextResponse.json({
      departments: departments.map((dept) => ({
        id: dept._id.toString(),
        name: dept.name,
        code: dept.code,
        description: dept.description,
        isActive: dept.isActive,
        createdBy: dept.createdBy
          ? {
              id: (dept.createdBy as any)._id.toString(),
              name: `${(dept.createdBy as any).firstName} ${(dept.createdBy as any).lastName}`,
            }
          : null,
        createdAt: dept.createdAt,
        updatedAt: dept.updatedAt,
      })),
    })
  } catch (error) {
    return handleApiError(error)
  }
}

/**
 * POST /api/admin/departments
 * Create a new department (admin only)
 */
export async function POST(request: NextRequest) {
  try {
    if (!process.env.NEXTAUTH_SECRET) {
      console.error("NEXTAUTH_SECRET is not set in admin departments POST")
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

    // Log token info for debugging
    if (!token) {
      console.warn("Admin departments POST: No token found", {
        hasSecret: !!process.env.NEXTAUTH_SECRET,
        cookies: request.cookies.getAll().map(c => c.name),
      })
    }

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

    const body = await request.json()
    const validatedData = departmentSchema.parse(body)

    await connectDB()

    // Check if department with same name or code already exists
    const existing = await Department.findOne({
      $or: [{ name: validatedData.name }, { code: validatedData.code }],
    })

    if (existing) {
      return NextResponse.json(
        {
          error: "Department with this name or code already exists",
        },
        { status: 400 }
      )
    }

    const department = await Department.create({
      ...validatedData,
      createdBy: token.id,
    })

    return NextResponse.json(
      {
        message: "Department created successfully",
        department: {
          id: department._id.toString(),
          name: department.name,
          code: department.code,
          description: department.description,
          isActive: department.isActive,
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

