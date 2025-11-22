import { NextRequest, NextResponse } from "next/server"
import { getToken } from "next-auth/jwt"
import { connectDB } from "@/lib/db/connect"
import Job from "@/lib/db/models/Job"
import AlumniProfile from "@/lib/db/models/AlumniProfile"
import { jobSchema } from "@/lib/validations/job"
import { handleApiError } from "@/lib/api-error-handler"

/**
 * GET /api/jobs
 * Get all jobs (with optional filters)
 * - For alumni: Get their own jobs
 * - For students: Get all active jobs
 * - For admins: Get all jobs
 */
export async function GET(request: NextRequest) {
  try {
    const token = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET,
    })

    if (!token?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    await connectDB()

    const { searchParams } = new URL(request.url)
    const status = searchParams.get("status")
    const jobType = searchParams.get("jobType")
    const location = searchParams.get("location")
    const postedBy = searchParams.get("postedBy") // For alumni to see their own jobs
    const search = searchParams.get("search") // Full-text search
    const skills = searchParams.get("skills") // Comma-separated skills
    const department = searchParams.get("department")
    const salaryMin = searchParams.get("salaryMin")
    const salaryMax = searchParams.get("salaryMax")
    const sortBy = searchParams.get("sortBy") || "date" // date, relevance, salary-asc, salary-desc, views, applications
    const page = parseInt(searchParams.get("page") || "1")
    const limit = parseInt(searchParams.get("limit") || "20")
    const skip = (page - 1) * limit

    // Build query
    const query: any = {}
    const sortOptions: any = {}

    // Role-based filtering
    const userRole = token.role as string
    if (userRole === "alumni" && postedBy === "me") {
      // Alumni can only see their own jobs
      query.postedById = token.id
    } else if (userRole === "student" || (!postedBy && userRole !== "admin" && userRole !== "super-admin")) {
      // Students see only active jobs
      query.status = "active"
    }
    // Admins can see all jobs (no additional filter)

    // Apply filters
    if (status && userRole !== "student") {
      query.status = status
    }
    if (jobType) {
      query.jobType = jobType
    }
    if (location) {
      query.location = location
    }
    if (department) {
      query.department = department
    }
    if (skills) {
      const skillsArray = skills.split(",").map((s) => s.trim().toLowerCase())
      query.skills = { $in: skillsArray }
    }
    
    // Salary range filter - simplified: just filter by min/max if provided
    // Only filter if both are provided, otherwise show all jobs
    if (salaryMin && salaryMax) {
      const minSalary = parseInt(salaryMin)
      const maxSalary = parseInt(salaryMax)
      
      // Find jobs where salary range overlaps with filter range
      query.$or = query.$or || []
      query.$or.push(
        // Jobs with both min and max that overlap
        {
          $and: [
            { salaryMin: { $exists: true, $ne: null } },
            { salaryMax: { $exists: true, $ne: null } },
            { salaryMin: { $lte: maxSalary } },
            { salaryMax: { $gte: minSalary } },
          ],
        },
        // Jobs with only min salary
        {
          $and: [
            { salaryMin: { $exists: true, $ne: null } },
            { $or: [{ salaryMax: { $exists: false } }, { salaryMax: null }] },
            { salaryMin: { $lte: maxSalary } },
          ],
        },
        // Jobs with only max salary
        {
          $and: [
            { salaryMax: { $exists: true, $ne: null } },
            { $or: [{ salaryMin: { $exists: false } }, { salaryMin: null }] },
            { salaryMax: { $gte: minSalary } },
          ],
        },
        // Jobs with no salary info
        {
          $and: [
            { $or: [{ salaryMin: { $exists: false } }, { salaryMin: null }] },
            { $or: [{ salaryMax: { $exists: false } }, { salaryMax: null }] },
          ],
        }
      )
    }

    // Full-text search
    if (search) {
      query.$text = { $search: search }
    }

    // Sorting
    switch (sortBy) {
      case "relevance":
        if (search) {
          sortOptions.score = { $meta: "textScore" }
        } else {
          sortOptions.createdAt = -1
        }
        break
      case "date":
        sortOptions.createdAt = -1
        break
      case "date-asc":
        sortOptions.createdAt = 1
        break
      case "salary-asc":
        sortOptions.salaryMin = 1
        break
      case "salary-desc":
        sortOptions.salaryMin = -1
        break
      case "views":
        sortOptions.views = -1
        break
      case "applications":
        sortOptions.applicationCount = -1
        break
      default:
        sortOptions.createdAt = -1
    }

    // Build find query
    let findQuery = Job.find(query)

    // Add text score projection if searching
    if (search) {
      findQuery = findQuery.select({ score: { $meta: "textScore" } })
    }

    // Get jobs with pagination
    const [jobs, total] = await Promise.all([
      findQuery
        .populate("postedById", "firstName lastName email image")
        .sort(sortOptions)
        .skip(skip)
        .limit(limit)
        .lean(),
      Job.countDocuments(query),
    ])

    // Fetch alumni profiles for all alumni posters
    const alumniUserIds = jobs
      .filter((job: any) => {
        const postedBy = job.postedById
        return typeof postedBy === "object" && postedBy !== null && postedBy.role === "alumni"
      })
      .map((job: any) => {
        const postedBy = job.postedById
        return typeof postedBy === "object" && postedBy !== null
          ? (postedBy._id?.toString() || postedBy.id)
          : null
      })
      .filter((id: string | null) => id !== null)

    const alumniProfiles = await AlumniProfile.find({
      userId: { $in: alumniUserIds },
    }).lean()

    // Create a map of userId -> alumni profile for quick lookup
    const alumniProfileMap = new Map(
      alumniProfiles.map((profile: any) => [
        profile.userId.toString(),
        profile,
      ])
    )

    return NextResponse.json({
      jobs: jobs.map((job: any) => {
        const postedBy = job.postedById
        const isPopulated = typeof postedBy === "object" && postedBy !== null
        const userId = isPopulated
          ? (postedBy._id?.toString() || postedBy.id)
          : job.postedById.toString()

        const alumniProfile = alumniProfileMap.get(userId)
        const companyName = alumniProfile?.companyName || null
        const companyLogo = alumniProfile?.companyLogoUrl || null
        const profilePictureUrl = alumniProfile?.profilePictureUrl || null
        const position = alumniProfile?.position || null
        const website = alumniProfile?.website || null
        
        // Profile data overrides account info: use profilePictureUrl/companyLogo before image
        // Avatar priority: companyLogo > profilePictureUrl > image (from User)
        const avatarImage = companyLogo || profilePictureUrl || postedBy.image || null

        return {
          ...job,
          id: job._id.toString(),
          postedById: isPopulated
            ? {
                id: userId,
                firstName: postedBy.firstName,
                lastName: postedBy.lastName,
                email: postedBy.email,
                image: avatarImage, // Use prioritized avatar (profile data overrides account info)
                companyName,
                companyLogo,
                profilePictureUrl,
                position, // Include position from profile
                website, // Include website from profile
              }
            : userId,
        }
      }),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    return handleApiError(error)
  }
}

/**
 * POST /api/jobs
 * Create a new job posting (alumni only)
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

    // Only alumni can create jobs
    if (token.role !== "alumni") {
      return NextResponse.json(
        { error: "Only alumni/employers can create job postings" },
        { status: 403 }
      )
    }

    await connectDB()

    const body = await request.json()
    
    // Validate input
    const validatedData = jobSchema.parse(body)

    // Check if trying to publish (status = "active") - require complete profile
    if (validatedData.status === "active") {
      const AlumniProfile = (await import("@/lib/db/models/AlumniProfile")).default
      const User = (await import("@/lib/db/models/User")).default
      const { calculateProfileCompletion } = await import("@/lib/utils/profile-completion")

      const user = await User.findById(token.id).lean()
      const alumniProfile = await AlumniProfile.findOne({ userId: token.id }).lean()

      const completionData = calculateProfileCompletion({
        user: user as any,
        profile: alumniProfile as any,
      })

      // Only check required fields, not optional ones
      if (completionData.completion < 100) {
        const missingRequiredFields = completionData.requiredFields.filter(
          (field) => !completionData.completedFields.includes(field)
        )
        return NextResponse.json(
          {
            error: "Please complete your profile before publishing jobs",
            message: "You must complete all required profile fields to publish job postings. Optional fields can be completed later.",
            completion: completionData.completion,
            missingFields: missingRequiredFields,
          },
          { status: 400 }
        )
      }
    }

    // Create job
    const job = await Job.create({
      ...validatedData,
      postedById: token.id,
      status: validatedData.status || "draft",
      views: 0,
      applicationCount: 0,
    })

    const populatedJob = await Job.findById(job._id)
      .populate("postedById", "firstName lastName email image")
      .lean()

    return NextResponse.json(
      {
        message: "Job posting created successfully",
        job: {
          ...populatedJob,
          id: populatedJob!._id.toString(),
          postedById: populatedJob!.postedById.toString(),
        },
      },
      { status: 201 }
    )
  } catch (error: any) {
    if (error.name === "ZodError") {
      return NextResponse.json(
        { error: "Validation error", details: error.errors },
        { status: 400 }
      )
    }
    return handleApiError(error)
  }
}

