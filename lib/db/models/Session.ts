import mongoose, { Schema, Model } from "mongoose"
import type { ISession } from "@/types/models"

const SessionSchema = new Schema<ISession>(
  {
    sessionToken: {
      type: String,
      required: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    expires: {
      type: Date,
      required: true,
    },
  }
)

// Indexes for NextAuth
SessionSchema.index({ sessionToken: 1 }, { unique: true })

const Session: Model<ISession> =
  mongoose.models.Session || mongoose.model<ISession>("Session", SessionSchema)

export default Session

