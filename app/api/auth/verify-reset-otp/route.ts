import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { connectDB } from "@/lib/db/connect"
import VerificationToken from "@/lib/db/models/VerificationToken"
import { verifyResetOtpSchema } from "@/lib/validations/auth"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, otp } = verifyResetOtpSchema.parse(body)

    await connectDB()

    // Find verification token by email and OTP
    const verificationToken = await VerificationToken.findOne({
      identifier: `reset-${email}`,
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

    // OTP is valid - return success (don't delete token yet, will be deleted after password reset)
    return NextResponse.json(
      { message: "OTP verified successfully" },
      { status: 200 }
    )
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.errors },
        { status: 400 }
      )
    }

    console.error("Verify reset OTP error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

