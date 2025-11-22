import { NextRequest, NextResponse } from "next/server"
import { getToken } from "next-auth/jwt"
import { connectDB } from "@/lib/db/connect"
import Skill from "@/lib/db/models/Skill"
import { handleApiError } from "@/lib/api-error-handler"
import { z } from "zod"

const updateSkillSchema = z.object({
  name: z.string().min(1).max(50).toLowerCase().optional(),
  category: z.string().max(50).nullable().optional(),
  isActive: z.boolean().optional(),
})

/**
 * PUT /api/admin/skills/[id]
 * Update a skill (admin only)
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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

    const { id } = await params
    const body = await request.json()
    const validatedData = updateSkillSchema.parse(body)

    await connectDB()

    // Check if updating name would cause a duplicate
    if (validatedData.name) {
      const existing = await Skill.findOne({
        _id: { $ne: id },
        name: validatedData.name,
      })

      if (existing) {
        return NextResponse.json(
          {
            error: "Skill with this name already exists",
          },
          { status: 400 }
        )
      }
    }

    const skill = await Skill.findByIdAndUpdate(id, validatedData, {
      new: true,
      runValidators: true,
    }).lean()

    if (!skill) {
      return NextResponse.json({ error: "Skill not found" }, { status: 404 })
    }

    return NextResponse.json({
      message: "Skill updated successfully",
      skill: {
        id: skill._id.toString(),
        name: skill.name,
        category: skill.category,
        usageCount: skill.usageCount,
        isActive: skill.isActive,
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
 * DELETE /api/admin/skills/[id]
 * Delete a skill (admin only)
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

    // Allow both admin and super-admin
    const isAdmin = token?.role === "admin" || token?.role === "super-admin"
    if (!token?.id || !isAdmin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params

    await connectDB()

    const skill = await Skill.findByIdAndDelete(id)

    if (!skill) {
      return NextResponse.json({ error: "Skill not found" }, { status: 404 })
    }

    return NextResponse.json({
      message: "Skill deleted successfully",
    })
  } catch (error) {
    return handleApiError(error)
  }
}

