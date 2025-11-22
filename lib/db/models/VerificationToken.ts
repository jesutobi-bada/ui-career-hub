import mongoose, { Schema, Model } from "mongoose"
import type { IVerificationToken } from "@/types/models"

const VerificationTokenSchema = new Schema<IVerificationToken>(
  {
    identifier: {
      type: String,
      required: true,
    },
    token: {
      type: String,
      required: true,
    },
    expires: {
      type: Date,
      required: true,
    },
  }
)

// Indexes for NextAuth
VerificationTokenSchema.index({ identifier: 1, token: 1 }, { unique: true })

const VerificationToken: Model<IVerificationToken> =
  mongoose.models.VerificationToken ||
  mongoose.model<IVerificationToken>("VerificationToken", VerificationTokenSchema)

export default VerificationToken

