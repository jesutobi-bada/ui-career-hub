"use client"

import * as React from "react"
import { useSession, signOut } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useProfile } from "@/lib/api/hooks/profile"
import { SplashScreen } from "@/components/ui/splash-screen"
import { AxiosError } from "axios"



interface DashboardContextValue {
  profileData: ReturnType<typeof useProfile>["data"]
  isLoadingProfile: boolean
  isDataReady: boolean
  refetchProfile?: () => void
}

const DashboardContext = React.createContext<DashboardContextValue | undefined>(undefined)

export function useDashboardContext() {
  const context = React.useContext(DashboardContext)
  if (!context) {
    throw new Error("useDashboardContext must be used within DashboardProvider")
  }
  return context
}

interface DashboardProviderProps {
  children: React.ReactNode
}

export function DashboardProvider({ children }: DashboardProviderProps) {
  const { data: session, status: sessionStatus } = useSession()
  const router = useRouter()
  
  // Determine if user is admin/super-admin (only after session is authenticated)
  const isAdminOrSuperAdmin = 
    sessionStatus === "authenticated" && 
    (session?.user?.role === "admin" || session?.user?.role === "super-admin")
  
  // Only fetch profile for non-admin users, and only when session is authenticated
  const shouldFetchProfile = 
    sessionStatus === "authenticated" && 
    !isAdminOrSuperAdmin &&
    !!session?.user
  
  const { data: profileData, isLoading: isLoadingProfile, isError: isProfileError, error: profileError, refetch: refetchProfileQuery } = useProfile({
    enabled: shouldFetchProfile,
  })

  // Handle "User not found" 404 error - redirect to login
  React.useEffect(() => {
    if (isProfileError && profileError && shouldFetchProfile && sessionStatus === "authenticated") {
      const axiosError = profileError as AxiosError<{ error?: string; message?: string }>
      const errorMessage = axiosError.response?.data?.error || axiosError.response?.data?.message || ""
      const statusCode = axiosError.response?.status

      // If user not found (404), sign out and redirect to login
      if (statusCode === 404 && errorMessage.toLowerCase().includes("user not found")) {
        // Sign out and redirect to login
        console.warn("User not found in database - signing out and redirecting to login")
        signOut({ callbackUrl: "/login", redirect: true })
      }
    }
  }, [isProfileError, profileError, shouldFetchProfile, sessionStatus])

  // Define refetchProfile callback before conditional return (Rules of Hooks)
  const refetchProfile = React.useCallback(() => {
    if (shouldFetchProfile) {
      refetchProfileQuery()
    }
  }, [shouldFetchProfile, refetchProfileQuery])

  // Normalize profileData - it can be undefined, an object with profile: null, or with profile
  // MUST be called before any conditional returns (Rules of Hooks)
  const contextProfileData = React.useMemo(() => {
    // If query failed, return undefined (will be handled by components)
    if (isProfileError) {
      return undefined
    }
    // Return profileData (which may have profile: null for new users)
    // This is fine - new users will have profile: null and can create their profile
    return profileData || undefined
  }, [profileData, isProfileError])

  // Determine if all required data is ready
  const isDataReady = React.useMemo(() => {
    // Session must be authenticated
    if (sessionStatus !== "authenticated" || !session?.user) {
      return false
    }

    // For admin/super-admin, session is enough
    if (isAdminOrSuperAdmin) {
      return true
    }

    // For non-admin users:
    // - If profile fetching is disabled (admin or not needed), we're ready
    // - If profile fetching is enabled, wait for query to complete (loading or error)
    // Profile can be null (new users) - that's fine, we still have the user data from session
    // We allow error state to proceed (so user can see error message) but not loading state
    if (!shouldFetchProfile) {
      return true // No profile fetch needed
    }
    
    // Wait for query to complete (not loading)
    return !isLoadingProfile
  }, [sessionStatus, session, isAdminOrSuperAdmin, isLoadingProfile, shouldFetchProfile])

  // Show splash screen while data is loading
  if (!isDataReady) {
    return (
      <SplashScreen
        message={
          sessionStatus === "loading"
            ? "Loading your session..."
            : sessionStatus === "authenticated" && isLoadingProfile
            ? "Loading your profile..."
            : "Loading..."
        }
      />
    )
  }

  return (
    <DashboardContext.Provider
      value={{
        profileData: contextProfileData,
        isLoadingProfile: isLoadingProfile,
        isDataReady: true,
        refetchProfile,
      }}
    >
      {children}
    </DashboardContext.Provider>
  )
}


