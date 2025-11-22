import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { connectDB } from "@/lib/db/connect"
import User from "@/lib/db/models/User"
import VerificationToken from "@/lib/db/models/VerificationToken"
import { resendOtpSchema } from "@/lib/validations/auth"
import { sendEmail } from "@/lib/email"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email } = resendOtpSchema.parse(body)

    await connectDB()

    // Check if user exists
    const user = await User.findOne({ email })
    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      )
    }

    // Check if already verified
    if (user.emailVerified) {
      return NextResponse.json(
        { error: "Email is already verified" },
        { status: 400 }
      )
    }

    // Delete any existing verification tokens for this email
    await VerificationToken.deleteMany({ identifier: email })

    // Generate new 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString() // 6-digit code
    const expires = new Date()
    expires.setMinutes(expires.getMinutes() + 10) // OTP expires in 10 minutes

    await VerificationToken.create({
      identifier: email,
      token: otp,
      expires,
    })

    // Send verification email with OTP
    await sendEmail({
      to: email,
      subject: "Verify your email address - New OTP",
      html: `
        <h1>Email Verification</h1>
        <p>Hi ${user.firstName} ${user.lastName},</p>
        <p>You requested a new verification code. Please use the OTP code below:</p>
        <div style="text-align: center; margin: 30px 0;">
          <div style="display: inline-block; padding: 15px 30px; background-color: #f3f4f6; border-radius: 8px; font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #1f2937;">
            ${otp}
          </div>
        </div>
        <p>Enter this code on the verification page to complete your registration.</p>
        <p>This code will expire in 10 minutes.</p>
        <p>If you didn't request this code, please ignore this email.</p>
      `,
    })

    return NextResponse.json(
      { message: "New OTP code has been sent to your email" },
      { status: 200 }
    )
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.errors },
        { status: 400 }
      )
    }

    console.error("Resend OTP error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

