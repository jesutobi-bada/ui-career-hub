import { NextRequest, NextResponse } from "next/server"
import { connectDB } from "@/lib/db/connect"
import Department from "@/lib/db/models/Department"
import { handleApiError } from "@/lib/api-error-handler"

/**
 * GET /api/departments
 * Get all active departments (public endpoint for students to select departments)
 */
export async function GET(request: NextRequest) {
  try {
    await connectDB()

    // Only return active departments for public access
    const departments = await Department.find({ isActive: true })
      .sort({ name: 1 })
      .lean()

    return NextResponse.json({
      departments: departments.map((dept) => ({
        id: dept._id.toString(),
        name: dept.name,
        code: dept.code,
        description: dept.description,
        isActive: dept.isActive,
      })),
    })
  } catch (error) {
    return handleApiError(error)
  }
}
