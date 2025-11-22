import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { connectDB } from "@/lib/db/connect"
import User from "@/lib/db/models/User"
import { registerSchema } from "@/lib/validations/auth"
import bcrypt from "bcryptjs"
import crypto from "crypto"
import { sendEmail } from "@/lib/email"
import VerificationToken from "@/lib/db/models/VerificationToken"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = registerSchema.parse(body)

    await connectDB()

    // Check if user already exists
    const existingUser = await User.findOne({ email: validatedData.email })
    if (existingUser) {
      return NextResponse.json(
        { error: "User with this email already exists" },
        { status: 400 }
      )
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(validatedData.password, 10)

    // Combine first and last name for email greeting
    const fullName = `${validatedData.firstName} ${validatedData.lastName}`.trim()

    // Create user
    const user = await User.create({
      firstName: validatedData.firstName,
      lastName: validatedData.lastName,
      email: validatedData.email,
      password: hashedPassword,
      role: validatedData.role,
      emailVerified: null,
    })

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString() // 6-digit code
    const expires = new Date()
    expires.setMinutes(expires.getMinutes() + 10) // OTP expires in 10 minutes

    await VerificationToken.create({
      identifier: user.email,
      token: otp,
      expires,
    })

    // Send verification email with OTP (non-blocking)
    // Don't fail registration if email fails - user can request resend
    try {
      await sendEmail({
        to: user.email,
        subject: "Verify your email address",
        html: `
          <h1>Welcome to UI Career Hub!</h1>
          <p>Hi ${fullName},</p>
          <p>Please verify your email address using the OTP code below:</p>
          <div style="text-align: center; margin: 30px 0;">
            <div style="display: inline-block; padding: 15px 30px; background-color: #f3f4f6; border-radius: 8px; font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #1f2937;">
              ${otp}
            </div>
          </div>
          <p>Enter this code on the verification page to complete your registration.</p>
          <p>This code will expire in 10 minutes.</p>
          <p>If you didn't create an account, please ignore this email.</p>
        `,
      })
    } catch (emailError) {
      // Log email error but don't fail registration
      console.error("Failed to send verification email:", emailError)
      // User can still verify using resend OTP feature
    }

    return NextResponse.json(
      {
        message: "Registration successful. Please check your email to verify your account.",
        userId: user._id.toString(),
      },
      { status: 201 }
    )
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.errors },
        { status: 400 }
      )
    }

    console.error("Registration error:", error)
    
    // Provide more detailed error information in development
    const errorMessage = error instanceof Error ? error.message : "Unknown error"
    const errorStack = error instanceof Error ? error.stack : undefined
    
    return NextResponse.json(
      { 
        error: "Internal server error",
        message: process.env.NODE_ENV === "development" ? errorMessage : undefined,
        stack: process.env.NODE_ENV === "development" ? errorStack : undefined,
      },
      { status: 500 }
    )
  }
}

