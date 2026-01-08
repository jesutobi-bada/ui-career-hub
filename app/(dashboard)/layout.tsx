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
import { User,Settings, LogOut, LayoutDashboard, Menu, X, Bookmark, Briefcase, Home, MessageSquare } from "lucide-react"
import { signOut } from "next-auth/react"
import { showToast } from "@/lib/toast"
import { DashboardProvider, useDashboardContext } from "@/providers/dashboard-provider"
import { calculateProfileCompletion } from "@/lib/utils/profile-completion"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"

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

  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false)

  return (
    <div className="min-h-screen bg-background">
      {/* Sticky Navigation Bar */}
      <nav className="sticky top-0 z-50 border-b bg-card backdrop-blur supports-backdrop-filter:bg-card/95">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-4 sm:gap-8">
              <Link href="/dashboard" className="text-lg sm:text-xl font-bold">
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
                {(session?.user?.role !== "admin" && session?.user?.role !== "super-admin") && (
                  <Link
                    href="/contact"
                    className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Contact
                  </Link>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2 sm:gap-4">
              {/* Mobile Menu */}
              <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
                <SheetTrigger asChild>
                  <ThemedButton
                    variant="ghost"
                    size="icon"
                    className="md:hidden"
                    aria-label="Open menu"
                  >
                    <Menu className="h-5 w-5" />
                  </ThemedButton>
                </SheetTrigger>
                <SheetContent side="left" className="w-full sm:w-1/2 min-w-[280px] max-w-[400px] p-0">
                  <div className="flex flex-col h-full">
                    {/* Header */}
                    <SheetHeader className="px-6 pt-6 pb-4 border-b relative">
                      <Link 
                        href="/dashboard" 
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-center gap-2"
                      >
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                          <Briefcase className="h-5 w-5" />
                        </div>
                        <span className="text-lg font-bold">UI Career Hub</span>
                      </Link>
                      <button
                        onClick={() => setMobileMenuOpen(false)}
                        className="absolute top-1/2 -translate-y-1/2 right-4 z-20 rounded-xs opacity-70 transition-opacity hover:opacity-100 focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:outline-none disabled:pointer-events-none"
                        aria-label="Close menu"
                      >
                        <X className="h-5 w-5" />
                      </button>
                    </SheetHeader>
                    
                    {/* Navigation Links */}
                    <nav className="flex-1 overflow-y-auto px-4 py-4">
                      <div className="space-y-1">
                        <Link
                          href="/dashboard"
                          onClick={() => setMobileMenuOpen(false)}
                          className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                            pathname === "/dashboard" || pathname === "/admin"
                              ? "bg-primary text-primary-foreground"
                              : "text-muted-foreground hover:bg-accent hover:text-foreground"
                          }`}
                        >
                          <Home className="h-5 w-5" />
                          Dashboard
                        </Link>
                        {(session?.user?.role !== "admin" && session?.user?.role !== "super-admin") && (
                          <Link
                            href="/profile"
                            onClick={() => setMobileMenuOpen(false)}
                            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                              pathname === "/profile"
                                ? "bg-primary text-primary-foreground"
                                : "text-muted-foreground hover:bg-accent hover:text-foreground"
                            }`}
                          >
                            <User className="h-5 w-5" />
                            Profile
                          </Link>
                        )}
                        {(session?.user?.role === "admin" || session?.user?.role === "super-admin") && (
                          <Link
                            href="/configuration"
                            onClick={() => setMobileMenuOpen(false)}
                            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                              pathname === "/configuration"
                                ? "bg-primary text-primary-foreground"
                                : "text-muted-foreground hover:bg-accent hover:text-foreground"
                            }`}
                          >
                            <Settings className="h-5 w-5" />
                            Configuration
                          </Link>
                        )}
                        {session?.user?.role === "student" && (
                          <>
                            <Link
                              href="/jobs/browse"
                              onClick={() => setMobileMenuOpen(false)}
                              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                                pathname === "/jobs/browse"
                                  ? "bg-primary text-primary-foreground"
                                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
                              }`}
                            >
                              <Briefcase className="h-5 w-5" />
                              Browse Jobs
                            </Link>
                            <Link
                              href="/jobs/bookmarks"
                              onClick={() => setMobileMenuOpen(false)}
                              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                                pathname === "/jobs/bookmarks"
                                  ? "bg-primary text-primary-foreground"
                                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
                              }`}
                            >
                              <Bookmark className="h-5 w-5" />
                              Bookmarks
                            </Link>
                          </>
                        )}
                        {session?.user?.role === "alumni" && (
                          <Link
                            href="/jobs"
                            onClick={() => setMobileMenuOpen(false)}
                            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                              pathname?.startsWith("/jobs")
                                ? "bg-primary text-primary-foreground"
                                : "text-muted-foreground hover:bg-accent hover:text-foreground"
                            }`}
                          >
                            <Briefcase className="h-5 w-5" />
                            My Jobs
                          </Link>
                        )}
                        {(session?.user?.role !== "admin" && session?.user?.role !== "super-admin") && (
                          <Link
                            href="/contact"
                            onClick={() => setMobileMenuOpen(false)}
                            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                              pathname === "/contact"
                                ? "bg-primary text-primary-foreground"
                                : "text-muted-foreground hover:bg-accent hover:text-foreground"
                            }`}
                          >
                            <MessageSquare className="h-5 w-5" />
                            Contact
                          </Link>
                        )}
                      </div>
                    </nav>

                    {/* User Info & Sign Out */}
                    <div className="border-t px-4 py-4 space-y-3">
                      {session?.user && (
                        <>
                          <div className="flex items-center gap-3 px-2">
                            <Avatar className="h-10 w-10 border border-muted-foreground">
                              <AvatarImage src={getAvatarImage()} alt={session.user.name || "User"} />
                              <AvatarFallback>
                                {getUserInitials(session.user.name)}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium truncate">{session.user.name}</p>
                              <p className="text-xs text-muted-foreground truncate">{session.user.email}</p>
                            </div>
                          </div>
                          <ThemedButton
                            variant="ghost"
                            onClick={() => {
                              handleSignOut()
                              setMobileMenuOpen(false)
                            }}
                            leftIcon={LogOut}
                            className="w-full justify-start text-muted-foreground hover:text-foreground"
                          >
                            Sign Out
                          </ThemedButton>
                        </>
                      )}
                    </div>
                  </div>
                </SheetContent>
              </Sheet>

              {/* Desktop User Dropdown - Hidden on mobile */}
              {session?.user ? (
                <div className="hidden md:block">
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
                </div>
              ) : (
                // Fallback: Show logout button even if session is loading (desktop only)
                <div className="hidden md:block">
                  <ThemedButton
                    variant="ghost"
                    size="sm"
                    onClick={handleSignOut}
                    leftIcon={LogOut}
                  >
                    <span className="hidden sm:inline">Sign Out</span>
                  </ThemedButton>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="container mx-auto py-4 sm:py-8 px-4 sm:px-6">{children}</main>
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

