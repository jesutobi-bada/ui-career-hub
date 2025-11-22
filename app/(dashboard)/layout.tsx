"use client"

import * as React from "react"
import { useSession } from "next-auth/react"
import { useRouter, usePathname } from "next/navigation"
import Link from "next/link"
import { ThemedButton } from "@/components/custom"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { User,Settings, LogOut, LayoutDashboard } from "lucide-react"
import { signOut } from "next-auth/react"
import { showToast } from "@/lib/toast"
import { DashboardProvider, useDashboardContext } from "@/providers/dashboard-provider"
import { calculateProfileCompletion } from "@/lib/utils/profile-completion"

function DashboardLayoutContent({
  children,
}: {
  children: React.ReactNode
}) {
  const { data: session } = useSession()
  const router = useRouter()
  const pathname = usePathname()
  const { profileData, isLoadingProfile } = useDashboardContext()

  // Check profile completion and redirect to onboarding if needed
  // This enforces profile completion for all non-admin users before accessing dashboard features
  React.useEffect(() => {
    if (!session?.user || pathname === "/onboarding") return

    // Skip check for admin users
    if (session.user.role === "admin" || session.user.role === "super-admin") {
      return
    }

    // Don't redirect if profile is still loading
    if (isLoadingProfile) {
      return
    }

    const completionData = calculateProfileCompletion(profileData || undefined)
    
    // Redirect to onboarding only if REQUIRED fields are incomplete
    // Optional fields should not block access
    // This ensures users complete their profile before accessing other parts of the application
    if (completionData.completion < 100) {
      router.push("/onboarding")
    }
  }, [session, profileData, pathname, router, isLoadingProfile])

  const handleSignOut = async () => {
    try {
      await signOut({
        callbackUrl: "/login",
        redirect: true,
      })
      showToast.success("Logged out successfully", "You have been signed out")
    } catch (error) {
      showToast.error("Logout failed", "An error occurred while signing out")
    }
  }

  const getUserInitials = (name?: string | null) => {
    if (!name) return "U"
    const parts = name.split(" ")
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
    }
    return name[0].toUpperCase()
  }

  // Get the appropriate avatar image based on user role and profile
  const getAvatarImage = () => {
    if (!session?.user) return undefined

    // For admin users, use session image or initials
    if (session.user.role === "admin" || session.user.role === "super-admin") {
      return session.user.image || undefined
    }

    // For students, use profile picture if available
    if (session.user.role === "student" && profileData?.profile) {
      const studentProfile = profileData.profile as any
      return studentProfile.profilePictureUrl || session.user.image || undefined
    }

    // For alumni, check profile type
    if (session.user.role === "alumni" && profileData?.profile) {
      const alumniProfile = profileData.profile as any
      
      // Individual type: use profile picture
      if (alumniProfile.type === "individual") {
        return alumniProfile.profilePictureUrl || session.user.image || undefined
      }
      
      // Organization type: use company logo
      if (alumniProfile.type === "organization") {
        return alumniProfile.companyLogoUrl || session.user.image || undefined
      }
    }

    // Fallback to session image
    return session.user.image || undefined
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Sticky Navigation Bar */}
      <nav className="sticky top-0 z-50 border-b bg-card backdrop-blur supports-backdrop-filter:bg-card/95">
        <div className="container mx-auto px-4">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-8">
              <Link href="/dashboard" className="text-xl font-bold">
                UI Career Hub
              </Link>
              <div className="hidden md:flex items-center gap-4">
                <Link
                  href="/dashboard"
                  className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                >
                  Dashboard
                </Link>
                {(session?.user?.role !== "admin" && session?.user?.role !== "super-admin") && (
                  <Link
                    href="/profile"
                    className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Profile
                  </Link>
                )}
                {(session?.user?.role === "admin" || session?.user?.role === "super-admin") && (
                  <Link
                    href="/configuration"
                    className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Configuration
                  </Link>
                )}
                {session?.user?.role === "student" && (
                  <>
                    <Link
                      href="/jobs/browse"
                      className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                    >
                      Browse Jobs
                    </Link>
                    <Link
                      href="/jobs/bookmarks"
                      className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                    >
                      Bookmarks
                    </Link>
                  </>
                )}
              </div>
            </div>
            <div className="flex items-center gap-4">
              {session?.user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="flex items-center gap-2 rounded-md p-2 hover:bg-accent transition-colors focus:outline-none focus:ring-2 focus:ring-ring">
                      <Avatar className="h-8 w-8 border border-muted-foreground">
                        <AvatarImage src={getAvatarImage()} alt={session.user.name || "User"} />
                        <AvatarFallback>
                          {getUserInitials(session.user.name)}
                        </AvatarFallback>
                      </Avatar>
                      <span className="hidden sm:block text-sm font-medium">
                        {session.user.name}
                      </span>
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuLabel>
                      <div className="flex flex-col space-y-1">
                        <p className="text-sm font-medium">{session.user.name}</p>
                        <p className="text-xs text-muted-foreground">{session.user.email}</p>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    {(session.user.role !== "admin" && session.user.role !== "super-admin") && (
                      <DropdownMenuItem asChild>
                        <Link href="/profile" className="flex items-center cursor-pointer">
                          <User className="mr-2 h-4 w-4" />
                          Profile
                        </Link>
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem asChild>
                      <Link href="/dashboard" className="flex items-center cursor-pointer">
                        <LayoutDashboard className="mr-2 h-4 w-4" />
                        Dashboard
                      </Link>
                    </DropdownMenuItem>
                    {(session.user.role === "admin" || session.user.role === "super-admin") && (
                      <DropdownMenuItem asChild>
                        <Link href="/configuration" className="flex items-center cursor-pointer">
                          <Settings className="mr-2 h-4 w-4" />
                          Configuration
                        </Link>
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={handleSignOut}
                      className="text-destructive focus:text-destructive cursor-pointer"
                    >
                      <LogOut className="mr-2 h-4 w-4" />
                      Sign Out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                // Fallback: Show logout button even if session is loading
                <ThemedButton
                  variant="ghost"
                  size="sm"
                  onClick={handleSignOut}
                  leftIcon={LogOut}
                >
                  <span className="hidden sm:inline">Sign Out</span>
                </ThemedButton>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="container mx-auto py-8 px-4">{children}</main>
    </div>
  )
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <DashboardProvider>
      <DashboardLayoutContent>{children}</DashboardLayoutContent>
    </DashboardProvider>
  )
}

