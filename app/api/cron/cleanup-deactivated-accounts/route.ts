import { NextRequest, NextResponse } from "next/server"
import { connectDB } from "@/lib/db/connect"
import User from "@/lib/db/models/User"
import StudentProfile from "@/lib/db/models/StudentProfile"
import AlumniProfile from "@/lib/db/models/AlumniProfile"
import { handleApiError } from "@/lib/api-error-handler"

/**
 * POST /api/cron/cleanup-deactivated-accounts
 * Cron job to delete accounts that have been deactivated for 30+ days
 * 
 * This endpoint should be called by a cron service (e.g., Vercel Cron, cron-job.org, etc.)
 * Recommended schedule: Daily at 2 AM UTC
 * 
 * Security: This endpoint should be protected by a secret token in production
 */
export async function POST(request: NextRequest) {
  try {
    // Optional: Verify cron secret token for security
    const authHeader = request.headers.get("authorization")
    const cronSecret = process.env.CRON_SECRET
    
    if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    await connectDB()

    // Calculate date 30 days ago
    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

    // Find users deactivated for 30+ days (excluding super-admins)
    const usersToDelete = await User.find({
      isActive: false,
      deactivatedAt: { $lte: thirtyDaysAgo },
      role: { $ne: "super-admin" }, // Never delete super-admins
    })

    if (usersToDelete.length === 0) {
      return NextResponse.json({
        message: "No accounts to delete",
        deletedCount: 0,
      })
    }

    let deletedCount = 0
    const errors: string[] = []

    for (const user of usersToDelete) {
      try {
        // Delete associated profiles
        if (user.role === "student") {
          await StudentProfile.deleteOne({ userId: user._id })
        } else if (user.role === "alumni") {
          await AlumniProfile.deleteOne({ userId: user._id })
        }

        // Delete the user
        await User.findByIdAndDelete(user._id)
        deletedCount++
      } catch (error: any) {
        errors.push(`Failed to delete user ${user.email}: ${error.message}`)
      }
    }

    return NextResponse.json({
      message: `Cleanup completed. Deleted ${deletedCount} account(s).`,
      deletedCount,
      errors: errors.length > 0 ? errors : undefined,
    })
  } catch (error) {
    return handleApiError(error)
  }
}

/**
 * GET /api/cron/cleanup-deactivated-accounts
 * Manual trigger for testing (should be disabled in production or protected)
 */
export async function GET(request: NextRequest) {
  // In production, you might want to disable GET or require authentication
  return POST(request)
}


