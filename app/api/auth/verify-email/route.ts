import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { connectDB } from "@/lib/db/connect"
import User from "@/lib/db/models/User"
import VerificationToken from "@/lib/db/models/VerificationToken"
import { emailVerificationSchema } from "@/lib/validations/auth"
import { encode } from "next-auth/jwt"
import { authConfig } from "@/lib/auth/config"
import { getAuthCookieName } from "@/lib/auth/get-token"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, otp } = emailVerificationSchema.parse(body)

    await connectDB()

    // Find verification token by email and OTP
    const verificationToken = await VerificationToken.findOne({
      identifier: email,
      token: otp,
    })

    if (!verificationToken) {
      return NextResponse.json(
        { error: "Invalid OTP code" },
        { status: 400 }
      )
    }

    // Check if OTP is expired
    if (verificationToken.expires < new Date()) {
      await VerificationToken.deleteOne({ _id: verificationToken._id })
      return NextResponse.json(
        { error: "OTP code has expired. Please request a new one." },
        { status: 400 }
      )
    }

    // Find user by email
    const user = await User.findOne({ email })

    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      )
    }

    // Check if already verified
    if (user.emailVerified) {
      await VerificationToken.deleteOne({ _id: verificationToken._id })
      return NextResponse.json(
        { message: "Email is already verified" },
        { status: 200 }
      )
    }

    // Update user emailVerified
    user.emailVerified = new Date()
    await user.save()

    // Delete verification token
    await VerificationToken.deleteOne({ _id: verificationToken._id })

    // Create user object for JWT token (similar to login route)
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

    // Get the correct cookie name based on environment
    const isProduction = process.env.NODE_ENV === "production"
    const cookieName = getAuthCookieName()

    // Create JWT token using NextAuth's encode function
    // CRITICAL: Salt must match the cookie name
    const token = await encode({
      token: tokenData,
      secret: process.env.NEXTAUTH_SECRET!,
      salt: cookieName, // CRITICAL: Salt must match the cookie name
      maxAge: 30 * 24 * 60 * 60, // 30 days
    })

    // Create response with user data
    const response = NextResponse.json(
      {
        message: "Email verified successfully",
        user: {
          id: user._id.toString(),
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          image: user.image,
        },
      },
      { status: 200 }
    )

    // Set the session cookie with the correct name (similar to login route)
    response.cookies.set(cookieName, token, {
      httpOnly: true,
      secure: isProduction,
      sameSite: "lax",
      path: "/",
      maxAge: 30 * 24 * 60 * 60, // 30 days
    })

    return response
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.errors },
        { status: 400 }
      )
    }

    console.error("Email verification error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

