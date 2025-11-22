import { NextRequest, NextResponse } from "next/server"
import { getToken } from "next-auth/jwt"
import { connectDB } from "@/lib/db/connect"
import Skill from "@/lib/db/models/Skill"
import { handleApiError } from "@/lib/api-error-handler"
import { z } from "zod"

const skillSchema = z.object({
  name: z.string().min(1, "Skill name is required").max(50).toLowerCase(),
  category: z.string().max(50).nullable().optional(),
  isActive: z.boolean().optional().default(true),
})

/**
 * GET /api/admin/skills
 * Get all skills (public endpoint for suggestions)
 */
export async function GET(request: NextRequest) {
  try {
    await connectDB()

    const { searchParams } = new URL(request.url)
    const search = searchParams.get("search") || ""
    const limit = parseInt(searchParams.get("limit") || "50")
    const includeInactive = searchParams.get("includeInactive") === "true"

    const query: any = {}
    if (!includeInactive) {
      query.isActive = true
    }
    if (search) {
      query.name = { $regex: search, $options: "i" }
    }

    const skills = await Skill.find(query)
      .sort({ usageCount: -1, name: 1 })
      .limit(limit)
      .lean()

    return NextResponse.json({
      skills: skills.map((skill) => ({
        id: skill._id.toString(),
        name: skill.name,
        category: skill.category,
        usageCount: skill.usageCount,
        isActive: skill.isActive,
      })),
    })
  } catch (error) {
    return handleApiError(error)
  }
}

/**
 * POST /api/admin/skills
 * Create a new skill (admin only)
 */
export async function POST(request: NextRequest) {
  try {
    const token = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET,
    })

    // Allow both admin and super-admin
    const isAdmin = token?.role === "admin" || token?.role === "super-admin"
    if (!token?.id || !isAdmin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const validatedData = skillSchema.parse(body)

    await connectDB()

    // Check if skill already exists
    const existing = await Skill.findOne({ name: validatedData.name })

    if (existing) {
      return NextResponse.json(
        {
          error: "Skill with this name already exists",
        },
        { status: 400 }
      )
    }

    const skill = await Skill.create({
      ...validatedData,
      createdBy: token.id,
    })

    return NextResponse.json(
      {
        message: "Skill created successfully",
        skill: {
          id: skill._id.toString(),
          name: skill.name,
          category: skill.category,
          usageCount: skill.usageCount,
          isActive: skill.isActive,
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

