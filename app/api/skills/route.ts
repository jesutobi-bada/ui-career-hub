import { NextRequest, NextResponse } from "next/server"
import { getToken } from "next-auth/jwt"
import { connectDB } from "@/lib/db/connect"
import Skill from "@/lib/db/models/Skill"
import { handleApiError } from "@/lib/api-error-handler"

/**
 * GET /api/skills
 * Get all active skills (public endpoint for authenticated users)
 * Students and alumni can use this to search and select skills in their profiles
 */
export async function GET(request: NextRequest) {
  try {
    const token = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET,
    })

    // Require authentication (but allow all roles)
    if (!token?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    await connectDB()

    const { searchParams } = new URL(request.url)
    const search = searchParams.get("search") || ""
    const limit = parseInt(searchParams.get("limit") || "50")
    const includeInactive = searchParams.get("includeInactive") === "true"

    // For non-admin users, only return active skills
    const isAdmin = token.role === "admin" || token.role === "super-admin"
    const query: any = (includeInactive && isAdmin) ? {} : { isActive: true }

    // Add search filter if provided
    if (search) {
      query.name = { $regex: search, $options: "i" }
    }

    const skills = await Skill.find(query)
      .sort({ name: 1 })
      .limit(limit)
      .lean()

    return NextResponse.json({
      skills: skills.map((skill) => ({
        id: skill._id.toString(),
        name: skill.name,
        category: skill.category,
        usageCount: skill.usageCount || 0,
        isActive: skill.isActive,
        createdAt: skill.createdAt,
        updatedAt: skill.updatedAt,
      })),
    })
  } catch (error) {
    return handleApiError(error)
  }
}

