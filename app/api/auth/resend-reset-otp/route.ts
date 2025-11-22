import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { connectDB } from "@/lib/db/connect"
import User from "@/lib/db/models/User"
import VerificationToken from "@/lib/db/models/VerificationToken"
import { forgotPasswordSchema } from "@/lib/validations/auth"
import { sendEmail } from "@/lib/email"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email } = forgotPasswordSchema.parse(body)

    await connectDB()

    // Find user
    const user = await User.findOne({ email })

    // Don't reveal if user exists or not (security best practice)
    if (!user) {
      return NextResponse.json(
        { message: "If an account exists with this email, a password reset OTP has been sent." },
        { status: 200 }
      )
    }

    // Delete any existing reset OTPs for this user
    await VerificationToken.deleteMany({
      identifier: `reset-${user.email}`,
    })

    // Generate new 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString() // 6-digit code
    const expires = new Date()
    expires.setMinutes(expires.getMinutes() + 10) // OTP expires in 10 minutes

    await VerificationToken.create({
      identifier: `reset-${user.email}`,
      token: otp,
      expires,
    })

    // Send reset email with OTP
    await sendEmail({
      to: user.email,
      subject: "Reset your password - New OTP",
      html: `
        <h1>Password Reset Request</h1>
        <p>Hi ${user.firstName} ${user.lastName},</p>
        <p>You requested a new password reset code. Please use the OTP code below:</p>
        <div style="text-align: center; margin: 30px 0;">
          <div style="display: inline-block; padding: 15px 30px; background-color: #f3f4f6; border-radius: 8px; font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #1f2937;">
            ${otp}
          </div>
        </div>
        <p>Enter this code on the password reset page to verify your identity.</p>
        <p>This code will expire in 10 minutes.</p>
        <p>If you didn't request a password reset, please ignore this email.</p>
      `,
    })

    return NextResponse.json(
      { message: "If an account exists with this email, a password reset OTP has been sent." },
      { status: 200 }
    )
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.errors },
        { status: 400 }
      )
    }

    console.error("Resend reset OTP error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

