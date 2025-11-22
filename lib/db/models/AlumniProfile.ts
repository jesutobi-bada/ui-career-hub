import mongoose, { Schema, Model } from "mongoose"
import type { IAlumniProfile } from "@/types/models"

const AlumniProfileSchema = new Schema<IAlumniProfile>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    type: {
      type: String,
      enum: ["individual", "organization"],
      default: "individual",
      required: true,
    },
    companyName: {
      type: String,
      default: null,
      trim: true,
    },
    companyLogoUrl: {
      type: String,
      default: null,
    },
    position: {
      type: String,
      default: null,
      trim: true,
    },
    bio: {
      type: String,
      default: null,
      maxlength: [1000, "Bio cannot exceed 1000 characters"],
    },
    website: {
      type: String,
      default: null,
      trim: true,
    },
    profilePictureUrl: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  }
)

// Indexes
AlumniProfileSchema.index({ userId: 1 }, { unique: true })
AlumniProfileSchema.index({ companyName: 1 })

// Delete cached model if it exists to ensure schema changes are picked up
if (mongoose.models.AlumniProfile) {
  delete mongoose.models.AlumniProfile
}

const AlumniProfile: Model<IAlumniProfile> =
  mongoose.model<IAlumniProfile>("AlumniProfile", AlumniProfileSchema)

export default AlumniProfile

