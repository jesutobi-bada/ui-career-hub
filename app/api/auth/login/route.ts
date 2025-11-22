import { NextRequest, NextResponse } from "next/server"
import { connectDB } from "@/lib/db/connect"
import User from "@/lib/db/models/User"
import bcrypt from "bcryptjs"
import { encode } from "next-auth/jwt"
import { authConfig } from "@/lib/auth/config"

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
    }

    // Create JWT token using NextAuth's encode function
    const token = await encode({
      token: tokenData,
      secret: process.env.NEXTAUTH_SECRET!,
      salt: "authjs.session-token", // Required for NextAuth v5
      maxAge: 30 * 24 * 60 * 60, // 30 days
    })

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

    // Set NextAuth session cookie with the correct name
    // NextAuth v5 uses "authjs.session-token" or "next-auth.session-token" depending on version
    const isProduction = process.env.NODE_ENV === "production"
    
    // Try both cookie names - NextAuth v5 might use "authjs.session-token"
    const cookieNames = isProduction
      ? ["__Secure-authjs.session-token", "__Secure-next-auth.session-token"]
      : ["authjs.session-token", "next-auth.session-token"]
    
    // Set the primary cookie name
    response.cookies.set(cookieNames[0], token, {
      httpOnly: true,
      secure: isProduction,
      sameSite: "lax",
      path: "/",
      maxAge: 30 * 24 * 60 * 60, // 30 days
    })
    
    // Also set the fallback cookie name for compatibility
    response.cookies.set(cookieNames[1], token, {
      httpOnly: true,
      secure: isProduction,
      sameSite: "lax",
      path: "/",
      maxAge: 30 * 24 * 60 * 60, // 30 days
    })
    
    console.log("Login successful for user:", user.email, "Cookie set:", cookieNames[0])

    return response
  } catch (error: any) {
    console.error("Login error:", error)
    return NextResponse.json(
      { error: error.message || "An error occurred during login" },
      { status: 500 }
    )
  }
}

