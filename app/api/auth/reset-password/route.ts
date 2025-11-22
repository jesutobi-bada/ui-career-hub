import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { connectDB } from "@/lib/db/connect"
import User from "@/lib/db/models/User"
import VerificationToken from "@/lib/db/models/VerificationToken"
import { resetPasswordSchema } from "@/lib/validations/auth"
import bcrypt from "bcryptjs"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, otp, password } = resetPasswordSchema.parse(body)

    await connectDB()

    // Find reset OTP token
    const resetToken = await VerificationToken.findOne({
      identifier: `reset-${email}`,
      token: otp,
    })

    if (!resetToken) {
      return NextResponse.json(
        { error: "Invalid or expired OTP code" },
        { status: 400 }
      )
    }

    // Check if OTP is expired
    if (resetToken.expires < new Date()) {
      await VerificationToken.deleteOne({ _id: resetToken._id })
      return NextResponse.json(
        { error: "OTP code has expired. Please request a new one." },
        { status: 400 }
      )
    }

    // Find user
    const user = await User.findOne({ email })

    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      )
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(password, 10)

    // Update user password
    user.password = hashedPassword
    await user.save()

    // Delete reset OTP token
    await VerificationToken.deleteOne({ _id: resetToken._id })

    return NextResponse.json(
      { message: "Password reset successfully" },
      { status: 200 }
    )
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.errors },
        { status: 400 }
      )
    }

    console.error("Reset password error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

