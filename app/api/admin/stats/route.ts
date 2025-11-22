import { NextRequest, NextResponse } from "next/server"
import { getToken } from "next-auth/jwt"
import { connectDB } from "@/lib/db/connect"
import User from "@/lib/db/models/User"
import Job from "@/lib/db/models/Job"
import Application from "@/lib/db/models/Application"
import { handleApiError } from "@/lib/api-error-handler"

type TimePeriod = "day" | "week" | "month"

/**
 * GET /api/admin/stats
 * Get platform statistics for admin dashboard
 * Query params: period (day|week|month)
 */
export async function GET(request: NextRequest) {
  try {
    const token = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET,
    })

    const isAdmin = token?.role === "admin" || token?.role === "super-admin"
    if (!token?.id || !isAdmin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const period = (searchParams.get("period") || "week") as TimePeriod

    await connectDB()

    // Calculate date ranges
    const now = new Date()
    const currentPeriodStart = getPeriodStart(now, period)
    const previousPeriodStart = getPeriodStart(
      new Date(currentPeriodStart.getTime() - 1),
      period
    )
    const previousPeriodEnd = currentPeriodStart

    // Get current period stats
    const [
      currentStudents,
      currentAlumni,
      currentJobs,
      currentApplications,
    ] = await Promise.all([
      User.countDocuments({
        role: "student",
        createdAt: { $gte: currentPeriodStart },
        isActive: { $ne: false },
      }),
      User.countDocuments({
        role: "alumni",
        createdAt: { $gte: currentPeriodStart },
        isActive: { $ne: false },
      }),
      Job.countDocuments({
        createdAt: { $gte: currentPeriodStart },
      }),
      Application.countDocuments({
        submittedAt: { $gte: currentPeriodStart },
      }),
    ])

    // Get previous period stats for comparison
    const [
      previousStudents,
      previousAlumni,
      previousJobs,
      previousApplications,
    ] = await Promise.all([
      User.countDocuments({
        role: "student",
        createdAt: {
          $gte: previousPeriodStart,
          $lt: previousPeriodEnd,
        },
        isActive: { $ne: false },
      }),
      User.countDocuments({
        role: "alumni",
        createdAt: {
          $gte: previousPeriodStart,
          $lt: previousPeriodEnd,
        },
        isActive: { $ne: false },
      }),
      Job.countDocuments({
        createdAt: {
          $gte: previousPeriodStart,
          $lt: previousPeriodEnd,
        },
      }),
      Application.countDocuments({
        submittedAt: {
          $gte: previousPeriodStart,
          $lt: previousPeriodEnd,
        },
      }),
    ])

    // Calculate percentage changes
    const calculateChange = (current: number, previous: number) => {
      if (previous === 0) return current > 0 ? 100 : 0
      return ((current - previous) / previous) * 100
    }

    // Get time series data for charts (last 7 periods)
    let timeSeriesData: any[] = []
    try {
      timeSeriesData = await getTimeSeriesData(period, 7)
    } catch (error) {
      console.error("Error getting time series data:", error)
    }

    // Get total counts
    const [totalStudents, totalAlumni] = await Promise.all([
      User.countDocuments({ role: "student", isActive: { $ne: false } }),
      User.countDocuments({ role: "alumni", isActive: { $ne: false } }),
    ])

    // Get additional insights
    const [
      totalJobs,
      totalApplications,
      activeJobs,
      pendingApplications,
      acceptedApplications,
      jobStatusBreakdown,
      applicationStatusBreakdown,
      topDepartments,
      recentActivity,
    ] = await Promise.all([
      Job.countDocuments().catch(() => 0),
      Application.countDocuments().catch(() => 0),
      Job.countDocuments({ status: "active" }).catch(() => 0),
      Application.countDocuments({ status: "pending" }).catch(() => 0),
      Application.countDocuments({ status: "accepted" }).catch(() => 0),
      getJobStatusBreakdown(),
      getApplicationStatusBreakdown(),
      getTopDepartments(),
      getRecentActivity(),
    ])

    return NextResponse.json({
      overview: {
        students: {
          current: currentStudents,
          previous: previousStudents,
          change: calculateChange(currentStudents, previousStudents),
          total: totalStudents,
        },
        employers: {
          current: currentAlumni,
          previous: previousAlumni,
          change: calculateChange(currentAlumni, previousAlumni),
          total: totalAlumni,
        },
        jobs: {
          current: currentJobs,
          previous: previousJobs,
          change: calculateChange(currentJobs, previousJobs),
          total: totalJobs,
        },
        applications: {
          current: currentApplications,
          previous: previousApplications,
          change: calculateChange(currentApplications, previousApplications),
          total: totalApplications,
        },
      },
      insights: {
        activeJobs,
        pendingApplications,
        acceptedApplications,
        acceptanceRate:
          totalApplications > 0
            ? (acceptedApplications / totalApplications) * 100
            : 0,
        jobPostingRate:
          (totalStudents + totalAlumni) > 0 
            ? (totalJobs / (totalStudents + totalAlumni)) * 100 
            : 0, // Jobs per 100 users
        averageApplicationsPerJob:
          totalJobs > 0 ? totalApplications / totalJobs : 0,
      },
      breakdowns: {
        jobStatus: jobStatusBreakdown,
        applicationStatus: applicationStatusBreakdown,
        topDepartments,
      },
      timeSeries: timeSeriesData,
      recentActivity,
      period,
    })
  } catch (error) {
    return handleApiError(error)
  }
}

function getPeriodStart(date: Date, period: TimePeriod): Date {
  const start = new Date(date)
  start.setHours(0, 0, 0, 0)

  switch (period) {
    case "day":
      return start
    case "week":
      const dayOfWeek = start.getDay()
      start.setDate(start.getDate() - dayOfWeek)
      return start
    case "month":
      start.setDate(1)
      return start
    default:
      return start
  }
}

async function getTimeSeriesData(period: TimePeriod, count: number) {
  const data = []
  const now = new Date()

  for (let i = count - 1; i >= 0; i--) {
    const periodDate = new Date(now)
    
    switch (period) {
      case "day":
        periodDate.setDate(periodDate.getDate() - i)
        break
      case "week":
        periodDate.setDate(periodDate.getDate() - i * 7)
        break
      case "month":
        periodDate.setMonth(periodDate.getMonth() - i)
        break
    }

    const periodStart = getPeriodStart(periodDate, period)
    const periodEnd = new Date(periodStart)
    
    switch (period) {
      case "day":
        periodEnd.setDate(periodEnd.getDate() + 1)
        break
      case "week":
        periodEnd.setDate(periodEnd.getDate() + 7)
        break
      case "month":
        periodEnd.setMonth(periodEnd.getMonth() + 1)
        break
    }

    const [students, alumni, jobs, applications] = await Promise.all([
      User.countDocuments({
        role: "student",
        createdAt: { $gte: periodStart, $lt: periodEnd },
        isActive: { $ne: false },
      }),
      User.countDocuments({
        role: "alumni",
        createdAt: { $gte: periodStart, $lt: periodEnd },
        isActive: { $ne: false },
      }),
      Job.countDocuments({
        createdAt: { $gte: periodStart, $lt: periodEnd },
      }),
      Application.countDocuments({
        submittedAt: { $gte: periodStart, $lt: periodEnd },
      }),
    ])

    data.push({
      period: formatPeriodLabel(periodStart, period),
      students,
      employers: alumni,
      jobs,
      applications,
    })
  }

  return data
}

function formatPeriodLabel(date: Date, period: TimePeriod): string {
  switch (period) {
    case "day":
      return date.toLocaleDateString("en-US", { month: "short", day: "numeric" })
    case "week":
      return `Week ${getWeekNumber(date)}`
    case "month":
      return date.toLocaleDateString("en-US", { month: "short", year: "numeric" })
    default:
      return date.toLocaleDateString()
  }
}

function getWeekNumber(date: Date): number {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
  const dayNum = d.getUTCDay() || 7
  d.setUTCDate(d.getUTCDate() + 4 - dayNum)
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1))
  return Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7)
}

async function getJobStatusBreakdown() {
  try {
    const breakdown = await Job.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ])

    return breakdown.map((item) => ({
      status: item._id || "unknown",
      count: item.count,
    }))
  } catch (error) {
    console.error("Error in getJobStatusBreakdown:", error)
    return []
  }
}

async function getApplicationStatusBreakdown() {
  try {
    const breakdown = await Application.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ])

    return breakdown.map((item) => ({
      status: item._id || "unknown",
      count: item.count,
    }))
  } catch (error) {
    console.error("Error in getApplicationStatusBreakdown:", error)
    return []
  }
}

async function getTopDepartments() {
  try {
    const StudentProfile = (await import("@/lib/db/models/StudentProfile")).default
    
    const topDepartments = await StudentProfile.aggregate([
      {
        $match: {
          department: { $exists: true, $ne: null },
        },
      },
      {
        $group: {
          _id: "$department",
          count: { $sum: 1 },
        },
      },
      {
        $sort: { count: -1 },
      },
      {
        $limit: 5,
      },
    ])

    return topDepartments.map((item) => ({
      department: item._id || "Unknown",
      count: item.count,
    }))
  } catch (error) {
    console.error("Error in getTopDepartments:", error)
    return []
  }
}

async function getRecentActivity() {
  try {
    const [recentJobs, recentApplications, recentUsers] = await Promise.all([
      Job.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .select("title createdAt status")
        .lean(),
      Application.find()
        .sort({ submittedAt: -1 })
        .limit(5)
        .select("status submittedAt jobId applicantId")
        .lean(),
      User.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .select("firstName lastName role email createdAt")
        .lean(),
    ])

    // Get job and user details for applications
    const jobIds = recentApplications.map((app: any) => app.jobId).filter(Boolean)
    const applicantIds = recentApplications.map((app: any) => app.applicantId).filter(Boolean)

    const [jobs, applicants] = await Promise.all([
      Job.find({ _id: { $in: jobIds } })
        .select("title")
        .lean(),
      User.find({ _id: { $in: applicantIds } })
        .select("firstName lastName")
        .lean(),
    ])

    // Create lookup maps
    const jobMap = new Map(jobs.map((job: any) => [job._id.toString(), job]))
    const applicantMap = new Map(applicants.map((user: any) => [user._id.toString(), user]))

    return {
      recentJobs: recentJobs.map((job: any) => ({
        id: job._id.toString(),
        title: job.title,
        status: job.status,
        createdAt: job.createdAt,
      })),
      recentApplications: recentApplications.map((app: any) => {
        const job = jobMap.get(app.jobId?.toString() || "")
        const applicant = applicantMap.get(app.applicantId?.toString() || "")
        return {
          id: app._id.toString(),
          jobTitle: job?.title || "Unknown",
          applicantName: applicant
            ? `${applicant.firstName} ${applicant.lastName}`
            : "Unknown",
          status: app.status,
          submittedAt: app.submittedAt,
        }
      }),
      recentUsers: recentUsers.map((user: any) => ({
        id: user._id.toString(),
        name: `${user.firstName} ${user.lastName}`,
        role: user.role,
        email: user.email,
        createdAt: user.createdAt,
      })),
    }
  } catch (error) {
    console.error("Error in getRecentActivity:", error)
    // Return empty arrays on error
    return {
      recentJobs: [],
      recentApplications: [],
      recentUsers: [],
    }
  }
}

