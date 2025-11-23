import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { getToken } from "next-auth/jwt"
import { getAuthCookieName } from "@/lib/auth/get-token"

export async function middleware(request: NextRequest) {
  const cookieName = getAuthCookieName()
  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
    cookieName: cookieName,
  })

  const { pathname } = request.nextUrl

  // Public routes that don't require authentication
  const publicRoutes = [
    "/",
    "/login",
    "/register",
    "/forgot-password",
    "/reset-password",
    "/verify-email",
    "/change-password", // Allow access but will be checked later
  ]

  // Check if the route is public
  const isPublicRoute = publicRoutes.some((route) => pathname.startsWith(route))

  // If user is not authenticated and trying to access protected route
  // This is a 401 (Unauthorized) - redirect to login
  if (!token && !isPublicRoute) {
    const loginUrl = new URL("/login", request.url)
    loginUrl.searchParams.set("callbackUrl", pathname)
    return NextResponse.redirect(loginUrl)
  }

  // If user is authenticated and trying to access auth pages, redirect appropriately
  const authPages = ["/login", "/register", "/verify-email"]
  if (token && authPages.some((route) => pathname.startsWith(route))) {
    // Redirect to onboarding if profile incomplete, otherwise to dashboard
    // Note: Profile completion check happens in dashboard layout for better UX
    return NextResponse.redirect(new URL("/dashboard", request.url))
  }
  
  // Allow access to onboarding page for authenticated users (profile completion check happens in layout)
  if (token && pathname === "/onboarding") {
    return NextResponse.next()
  }

  // Role-based access control
  if (token) {
    const userRole = token.role as string
    const isAdmin = userRole === "admin" || userRole === "super-admin"
    const shouldChangePassword = token.shouldChangePassword as boolean | undefined

    // Force password change for admins if shouldChangePassword is true
    if (shouldChangePassword && isAdmin && !pathname.startsWith("/change-password")) {
      return NextResponse.redirect(new URL("/change-password", request.url))
    }

    // Block admins from accessing profile page
    if (pathname.startsWith("/profile") && isAdmin) {
      return NextResponse.redirect(new URL("/dashboard", request.url))
    }

    // Configuration routes - only for admin/super-admin
    if (pathname.startsWith("/configuration") && !isAdmin) {
      return NextResponse.redirect(new URL("/forbidden", request.url))
    }

    // Admin routes - only for admin/super-admin
    if (pathname.startsWith("/admin") && !isAdmin) {
      return NextResponse.redirect(new URL("/forbidden", request.url))
    }

    // Alumni/Employer routes - 403 (Forbidden) if not alumni/admin/super-admin
    if (
      pathname.startsWith("/jobs/new") &&
      userRole !== "alumni" &&
      !isAdmin
    ) {
      return NextResponse.redirect(new URL("/forbidden", request.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public files (public folder)
     */
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
}

