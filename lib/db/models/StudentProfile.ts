import mongoose, { Schema, Model } from "mongoose"
import type { IStudentProfile } from "@/types/models"

const StudentProfileSchema = new Schema<IStudentProfile>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    department: {
      type: String,
      required: [true, "Department is required"],
      trim: true,
    },
    graduationYear: {
      type: Number,
      default: null,
      min: [1900, "Invalid graduation year"],
      max: [2100, "Invalid graduation year"],
    },
    gpa: {
      type: Number,
      default: null,
      min: [0, "GPA cannot be negative"],
      max: [4, "GPA cannot exceed 4.0"],
    },
    bio: {
      type: String,
      default: null,
      maxlength: [1000, "Bio cannot exceed 1000 characters"],
    },
    skills: {
      type: [String],
      default: [],
    },
    portfolioLinks: {
      type: [String],
      default: [],
    },
    resumeUrl: {
      type: String,
      default: null,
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
StudentProfileSchema.index({ userId: 1 }, { unique: true })
StudentProfileSchema.index({ department: 1 })
StudentProfileSchema.index({ graduationYear: 1 })
StudentProfileSchema.index({ skills: 1 })

const StudentProfile: Model<IStudentProfile> =
  mongoose.models.StudentProfile ||
  mongoose.model<IStudentProfile>("StudentProfile", StudentProfileSchema)

export default StudentProfile

