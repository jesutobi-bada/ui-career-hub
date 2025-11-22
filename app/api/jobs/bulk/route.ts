import { NextRequest, NextResponse } from "next/server"
import { getToken } from "next-auth/jwt"
import { connectDB } from "@/lib/db/connect"
import Job from "@/lib/db/models/Job"
import { handleApiError } from "@/lib/api-error-handler"
import { z } from "zod"

const bulkActionSchema = z.object({
  jobIds: z.array(z.string()).min(1, "At least one job ID is required"),
  action: z.enum(["delete", "activate", "close", "draft"]),
})

/**
 * POST /api/jobs/bulk
 * Perform bulk actions on multiple jobs (owner or admin only)
 */
export async function POST(request: NextRequest) {
  try {
    const token = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET,
    })

    if (!token?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const validatedData = bulkActionSchema.parse(body)

    await connectDB()

    const isAdmin = token.role === "admin" || token.role === "super-admin"

    // Build query - owners can only bulk update their own jobs
    const query: any = {
      _id: { $in: validatedData.jobIds },
    }

    if (!isAdmin) {
      query.postedById = token.id
    }

    const jobs = await Job.find(query)
    if (jobs.length === 0) {
      return NextResponse.json(
        { error: "No jobs found or you don't have permission" },
        { status: 404 }
      )
    }

    let result: any = {}

    switch (validatedData.action) {
      case "delete":
        await Job.deleteMany({ _id: { $in: jobs.map((j) => j._id) } })
        result = { deleted: jobs.length }
        break

      case "activate":
        await Job.updateMany(
          { _id: { $in: jobs.map((j) => j._id) } },
          { status: "active" }
        )
        result = { activated: jobs.length }
        break

      case "close":
        await Job.updateMany(
          { _id: { $in: jobs.map((j) => j._id) } },
          { status: "closed" }
        )
        result = { closed: jobs.length }
        break

      case "draft":
        await Job.updateMany(
          { _id: { $in: jobs.map((j) => j._id) } },
          { status: "draft" }
        )
        result = { drafted: jobs.length }
        break
    }

    return NextResponse.json({
      message: `Bulk action completed successfully`,
      ...result,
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

