"use client"

import * as React from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { ThemedButton } from "@/components/custom"
import { CheckCircle2, Circle, ArrowRight, User, Building2 } from "lucide-react"
import { useDashboardContext } from "@/providers/dashboard-provider"
import { calculateProfileCompletion } from "@/lib/utils/profile-completion"
import { StudentProfileForm } from "@/components/forms/profile/student-profile-form"
import { AlumniProfileForm } from "@/components/forms/profile/alumni-profile-form"


export default function OnboardingPage() {
  const router = useRouter()
  const { data: session, status } = useSession()
  const { profileData, refetchProfile, isLoadingProfile } = useDashboardContext()
  
  const shouldFetchProfile = session?.user?.role !== "admin" && session?.user?.role !== "super-admin"
  const [loadingTimeout, setLoadingTimeout] = React.useState(false)

  React.useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login")
    }
  }, [status, router])

  // Set a timeout to prevent infinite loading (5 seconds)
  // If profile loading takes too long, proceed anyway (profile might not exist yet)
  React.useEffect(() => {
    if (isLoadingProfile && shouldFetchProfile) {
      const timer = setTimeout(() => {
        setLoadingTimeout(true)
        console.warn("Profile loading timeout - proceeding anyway")
      }, 5000) // 5 second timeout
      
      return () => clearTimeout(timer)
    } else {
      setLoadingTimeout(false)
    }
  }, [isLoadingProfile, shouldFetchProfile])

  if (status === "loading") {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!session) {
    return null
  }

  // Wait for profile data to load (or confirm it doesn't exist)
  // Note: profileData can be null for new users - that's fine
  // If timeout occurs, proceed anyway (profile might not exist yet)
  if (isLoadingProfile && shouldFetchProfile && !loadingTimeout) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="text-muted-foreground">Loading your profile...</p>
        </div>
      </div>
    )
  }

  // Calculate completion - profileData can be null for new users
  const completionData = React.useMemo(() => {
    if (!profileData && session?.user) {
      // New user with no profile yet - return empty completion data
      // The form will handle creating the profile
      return calculateProfileCompletion({
        user: {
          role: session.user.role,
        },
        profile: null,
      })
    }
    return calculateProfileCompletion(profileData || undefined)
  }, [profileData, session?.user])

  const handleProfileComplete = async () => {
    // Refetch profile to get updated data
    if (refetchProfile) {
      await refetchProfile()
    }
    // The useEffect watching completionData will automatically redirect when completion reaches 100%
  }

  const isStudent = session.user?.role === "student"
  const isAlumni = session.user?.role === "alumni"

  // Redirect if required fields are complete (not optional fields)
  // Optional fields don't block access
  React.useEffect(() => {
    if (completionData.completion === 100 && status === "authenticated") {
      // Small delay to ensure the UI updates before redirect
      const timer = setTimeout(() => {
        router.push("/dashboard")
      }, 500)
      return () => clearTimeout(timer)
    }
  }, [completionData.completion, status, router])

  // Show loading state while redirecting
  if (completionData.completion === 100) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="text-muted-foreground">Redirecting to dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto py-8 max-w-4xl">
      <div className="space-y-6">
        <div className="space-y-2 text-center">
          <h1 className="text-3xl font-bold">Complete Your Profile</h1>
          <p className="text-muted-foreground">
            Let's get you set up! Complete your profile to start using the platform.
          </p>
        </div>

        {/* Progress Card */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Profile Completion</CardTitle>
              <div className="text-right">
                <span className="text-2xl font-bold text-primary">
                  {Math.round(completionData.completion)}%
                </span>
                {completionData.overallCompletion !== undefined && (
                  <p className="text-xs text-muted-foreground">
                    Overall: {Math.round(completionData.overallCompletion)}%
                  </p>
                )}
              </div>
            </div>
            <CardDescription>
              Complete all required fields to unlock full platform access
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Progress value={completionData.completion} className="h-2" />
            
            <div className="space-y-4">
              <div>
                <p className="text-sm font-medium mb-2">Required Fields:</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {completionData.requiredFields.map((field) => {
                    const completedFields = completionData.completedRequiredFields || completionData.completedFields
                    const isCompleted = completedFields.includes(field)
                    return (
                      <div
                        key={field}
                        className="flex items-center gap-2 text-sm"
                      >
                        {isCompleted ? (
                          <CheckCircle2 className="h-4 w-4 text-green-600" />
                        ) : (
                          <Circle className="h-4 w-4 text-muted-foreground" />
                        )}
                        <span className={isCompleted ? "text-muted-foreground line-through" : ""}>
                          {field}
                        </span>
                      </div>
                    )
                  })}
                </div>
              </div>
              
              {completionData.optionalFields && completionData.optionalFields.length > 0 && (
                <div>
                  <p className="text-sm font-medium mb-2 text-muted-foreground">Optional Fields (recommended):</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {completionData.optionalFields.map((field) => {
                      const isCompleted = completionData.completedOptionalFields?.includes(field) || false
                      return (
                        <div
                          key={field}
                          className="flex items-center gap-2 text-sm text-muted-foreground"
                        >
                          {isCompleted ? (
                            <CheckCircle2 className="h-4 w-4 text-green-600" />
                          ) : (
                            <Circle className="h-4 w-4 text-muted-foreground" />
                          )}
                          <span className={isCompleted ? "line-through" : ""}>
                            {field}
                          </span>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>

            {completionData.completion < 100 && (
              <div className="rounded-lg bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 p-4">
                <p className="text-sm text-yellow-800 dark:text-yellow-200">
                  <strong>Note:</strong>{" "}
                  {isAlumni
                    ? "You must complete all required fields before you can publish job postings. Optional fields can be completed later."
                    : "Complete all required fields to apply for jobs and get matched with opportunities."}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Profile Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {isStudent ? (
                <>
                  <User className="h-5 w-5" />
                  Student Profile
                </>
              ) : (
                <>
                  <Building2 className="h-5 w-5" />
                  Employer Profile
                </>
              )}
            </CardTitle>
            <CardDescription>
              {isStudent
                ? "Tell us about your academic background and skills"
                : "Tell us about your company and professional background"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isStudent ? (
              <StudentProfileForm
                initialData={profileData?.profile as any}
                onSuccess={handleProfileComplete}
              />
            ) : isAlumni ? (
              <AlumniProfileForm
                initialData={profileData?.profile as any}
                onSuccess={handleProfileComplete}
              />
            ) : (
              <p className="text-center text-muted-foreground">
                Profile form not available for your role.
              </p>
            )}
          </CardContent>
        </Card>

        {/* Skip for now (optional) */}
        {completionData.completion > 0 && (
          <div className="text-center">
            <ThemedButton
              variant="outline"
              onClick={() => router.push("/dashboard")}
              rightIcon={ArrowRight}
            >
              Continue to Dashboard
            </ThemedButton>
            <p className="text-xs text-muted-foreground mt-2">
              You can complete your profile later, but some features may be limited.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

