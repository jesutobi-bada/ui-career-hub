import { NextRequest, NextResponse } from "next/server"
import { connectDB } from "@/lib/db/connect"
import User from "@/lib/db/models/User"
import bcrypt from "bcryptjs"
import { encode } from "next-auth/jwt"
import { authConfig } from "@/lib/auth/config"
import { getAuthCookieName } from "@/lib/auth/get-token"

/**
 * Manual login handler that bypasses NextAuth's signIn redirect behavior
 * This prevents any form resets or unwanted redirects
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, password } = body

    // Validate input
    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 }
      )
    }

    await connectDB()

    // Normalize email for lookup
    const normalizedEmail = email.toLowerCase().trim()
    
    console.log("Login attempt for email:", normalizedEmail)

    // Find user with password
    const user = await User.findOne({ email: normalizedEmail }).select(
      "+password"
    )

    if (!user) {
      console.log("Login attempt: User not found for email:", normalizedEmail)
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 400 }
      )
    }

    console.log("User found:", {
      id: user._id.toString(),
      email: user.email,
      role: user.role,
      emailVerified: user.emailVerified,
      isActive: user.isActive,
      hasPassword: !!user.password
    })

    if (!user.password) {
      console.log("Login attempt: User has no password for email:", normalizedEmail)
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 400 }
      )
    }

    // Verify password (try both original and trimmed versions)
    const isPasswordValid = await bcrypt.compare(password, user.password)
    const trimmedPassword = password.trim()
    const isTrimmedPasswordValid = trimmedPassword !== password ? await bcrypt.compare(trimmedPassword, user.password) : false

    if (!isPasswordValid && !isTrimmedPasswordValid) {
      console.log("Login attempt: Invalid password for email:", normalizedEmail)
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 400 }
      )
    }

    console.log("✅ Password verified successfully for email:", normalizedEmail)

    // Check if email is verified
    if (!user.emailVerified) {
      console.log("Login attempt: Email not verified for email:", normalizedEmail)
      return NextResponse.json(
        { error: "Please verify your email before signing in" },
        { status: 403 }
      )
    }

    console.log("✅ Email verified, continuing with login for:", normalizedEmail)

    // Check if admin account is active (only applies to admin/super-admin)
    if ((user.role === "admin" || user.role === "super-admin") && user.isActive === false) {
      console.log("Login attempt: Inactive admin account for email:", normalizedEmail)
      return NextResponse.json(
        { error: "This admin account has been deactivated. Please contact a super-admin." },
        { status: 403 }
      )
    }

    // Create user object for JWT token
    const userForToken = {
      id: user._id.toString(),
      email: user.email,
      name: `${user.firstName} ${user.lastName}`.trim(),
      role: user.role,
      image: user.image || null,
      shouldChangePassword: user.shouldChangePassword || false,
    }

    // Run JWT callback to get the token with proper structure
    let tokenData: any = {
      sub: user._id.toString(),
      email: user.email,
      name: userForToken.name,
      picture: user.image || null,
    }

    // Apply JWT callback if it exists
    if (authConfig.callbacks?.jwt) {
      tokenData = await authConfig.callbacks.jwt({
        token: tokenData,
        user: userForToken,
        trigger: "signIn",
      } as any)
    } else {
      // Fallback: add id and role directly
      tokenData.id = user._id.toString()
      tokenData.role = user.role
      tokenData.shouldChangePassword = user.shouldChangePassword || false
    }

    const isProduction = process.env.NODE_ENV === "production" || process.env.VERCEL_ENV === "production" || process.env.VERCEL === "1"
    
    // Use the utility function to get the correct cookie name
    // This ensures consistency across all routes
    const cookieName = getAuthCookieName()

    // Create JWT token using NextAuth's encode function with matching salt
    const token = await encode({
      token: tokenData,
      secret: process.env.NEXTAUTH_SECRET!,
      salt: cookieName, // CRITICAL: Salt must match the cookie name
      maxAge: 30 * 24 * 60 * 60, // 30 days
    })

    console.log("🔑 Token created with salt:", cookieName)

    // Set the session cookie
    const response = NextResponse.json({
      message: "Login successful",
      user: {
        id: user._id.toString(),
        email: user.email,
        name: `${user.firstName} ${user.lastName}`.trim(),
        role: user.role,
        image: user.image,
      },
    })

    // Set the session cookie with the correct name
    response.cookies.set(cookieName, token, {
      httpOnly: true,
      secure: isProduction,
      sameSite: "lax",
      path: "/",
      maxAge: 30 * 24 * 60 * 60, // 30 days
    })
    
    console.log("✅ Login successful for user:", user.email, "Cookie set:", cookieName)

    return response
  } catch (error: any) {
    console.error("❌ Login error:", error)
    return NextResponse.json(
      { error: error.message || "An error occurred during login" },
      { status: 500 }
    )
  }
}