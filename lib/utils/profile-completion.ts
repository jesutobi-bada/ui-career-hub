/**
 * Utility functions for calculating profile completion
 */

interface ProfileData {
  user: {
    role: string
  }
  profile: {
    [key: string]: unknown
  } | null
}

export interface CompletionData {
  completion: number // Based on required fields only
  overallCompletion?: number // Includes optional fields
  requiredFields: string[]
  optionalFields?: string[]
  completedFields: string[] // Legacy - maps to completedRequiredFields for backward compatibility
  completedRequiredFields?: string[]
  completedOptionalFields?: string[]
}

/**
 * Calculate profile completion based on user role and profile data
 */
export function calculateProfileCompletion(profileData: ProfileData | null | undefined): CompletionData {
  if (!profileData) {
    return { completion: 0, requiredFields: [], completedFields: [] }
  }

  const { user, profile } = profileData

  if (user.role === "student") {
    // Student profile - separate required and optional fields
    // Required fields (must be complete to access platform features):
    // 1. Department
    // 2. Profile Picture
    // 3. Resume
    // 4. Skills (at least one)
    
    // Optional fields (enhance profile but don't block access):
    // 1. Graduation Year
    // 2. GPA
    // 3. Bio
    // 4. Portfolio Links
    
    const requiredFields: string[] = [
      "Department",
      "Profile Picture",
      "Resume",
      "Skills",
    ]
    const optionalFields: string[] = [
      "Graduation Year",
      "GPA",
      "Bio",
      "Portfolio Links",
    ]
    
    const completedRequiredFields: string[] = []
    const completedOptionalFields: string[] = []

    // Department (Required)
    if (profile?.department) {
      completedRequiredFields.push("Department")
    }

    // Profile Picture (Required)
    if (profile && "profilePictureUrl" in profile && profile.profilePictureUrl) {
      completedRequiredFields.push("Profile Picture")
    }

    // Resume (Required)
    if (profile && "resumeUrl" in profile && profile.resumeUrl) {
      completedRequiredFields.push("Resume")
    }

    // Skills (Required - at least one skill)
    if (
      profile &&
      "skills" in profile &&
      Array.isArray(profile.skills) &&
      profile.skills.length > 0
    ) {
      completedRequiredFields.push("Skills")
    }

    // Graduation Year (Optional)
    if (profile?.graduationYear) {
      completedOptionalFields.push("Graduation Year")
    }

    // GPA (Optional)
    if (profile && "gpa" in profile && profile.gpa !== null && profile.gpa !== undefined) {
      completedOptionalFields.push("GPA")
    }

    // Bio (Optional)
    if (profile?.bio) {
      completedOptionalFields.push("Bio")
    }

    // Portfolio Links (Optional - at least one link)
    if (
      profile &&
      "portfolioLinks" in profile &&
      Array.isArray(profile.portfolioLinks) &&
      profile.portfolioLinks.length > 0
    ) {
      completedOptionalFields.push("Portfolio Links")
    }

    // Calculate completion based on required fields only
    const requiredCompletion = (completedRequiredFields.length / requiredFields.length) * 100
    
    // Calculate overall completion (includes optional fields)
    const allFields = [...requiredFields, ...optionalFields]
    const allCompletedFields = [...completedRequiredFields, ...completedOptionalFields]
    const overallCompletion = (allCompletedFields.length / allFields.length) * 100

    return {
      completion: requiredCompletion,
      overallCompletion,
      requiredFields,
      optionalFields,
      completedFields: completedRequiredFields, // For backward compatibility
      completedRequiredFields,
      completedOptionalFields,
    }
  } else if (user.role === "alumni") {
    const profileType = profile?.type as "individual" | "organization" | undefined
    
    // Different requirements based on profile type
    // Required fields are those that block access - optional fields are separate
    let requiredFields: string[] = []
    const optionalFields: string[] = ["Website"] // Optional fields that enhance profile but don't block access
    const completedFields: string[] = []
    const completedOptionalFields: string[] = []

    if (profileType === "individual") {
      // Individual profile REQUIRED fields (must be complete to access features):
      // 1. Profile Type
      // 2. Position
      // 3. Bio
      requiredFields = [
        "Profile Type",
        "Position",
        "Bio",
      ]
    } else if (profileType === "organization") {
      // Organization profile REQUIRED fields (must be complete to access features):
      // 1. Profile Type
      // 2. Organization Name
      // 3. Position
      // 4. Bio
      requiredFields = [
        "Profile Type",
        "Organization Name",
        "Position",
        "Bio",
      ]
    } else {
      // No type selected yet - only Profile Type is required
      requiredFields = ["Profile Type"]
    }

    // Profile Type is required
    if (profileType) {
      completedFields.push("Profile Type")
    }

    // Position is required for both types
    if (profile?.position) {
      completedFields.push("Position")
    }

    // Organization Name is required only for organization type
    if (profileType === "organization") {
      if (profile?.companyName) {
        completedFields.push("Organization Name")
      }
    }

    // Bio is required for both types
    if (profile?.bio) {
      completedFields.push("Bio")
    }

    // Website is optional - doesn't block access but counts toward overall completion
    if (profile?.website) {
      completedOptionalFields.push("Website")
    }

    // Profile Picture (optional - tracked but not required)
    if (profile && "profilePictureUrl" in profile && profile.profilePictureUrl) {
      // Not added to completedFields as it's optional
    }

    // Company Logo (optional - tracked but not required)
    if (profile && "companyLogoUrl" in profile && profile.companyLogoUrl) {
      // Not added to completedFields as it's optional
    }

    // Calculate completion based on required fields only (for blocking access)
    const requiredCompletion = (completedFields.length / requiredFields.length) * 100
    
    // Calculate overall completion including optional fields (for display)
    const totalFields = requiredFields.length + optionalFields.length
    const totalCompleted = completedFields.length + completedOptionalFields.length
    const overallCompletion = totalFields > 0 ? (totalCompleted / totalFields) * 100 : 0

    return { 
      completion: requiredCompletion, // Use required completion for blocking logic
      overallCompletion, // Overall completion for display
      requiredFields, 
      completedFields,
      optionalFields,
      completedOptionalFields,
    }
  }

  return { completion: 0, requiredFields: [], completedFields: [] }
}

