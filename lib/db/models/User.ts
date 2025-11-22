import mongoose, { Schema, Model } from "mongoose"
import type { IUser } from "@/types/models"

const UserSchema = new Schema<IUser>(
  {
    email: {
      type: String,
      required: [true, "Email is required"],
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please provide a valid email"],
    },
    firstName: {
      type: String,
      required: [true, "First name is required"],
      trim: true,
      maxlength: [50, "First name must be less than 50 characters"],
    },
    lastName: {
      type: String,
      required: [true, "Last name is required"],
      trim: true,
      maxlength: [50, "Last name must be less than 50 characters"],
    },
    password: {
      type: String,
      default: null,
      select: false, // Don't include password in queries by default
    },
    role: {
      type: String,
      enum: ["student", "alumni", "admin", "super-admin"],
      default: "student",
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true, // All users are active by default
      // Only used for admin accounts (can be deactivated by super-admin)
    },
    shouldChangePassword: {
      type: Boolean,
      default: false, // Only used for admin accounts - force password change on first login
    },
    deactivatedAt: {
      type: Date,
      default: null, // Track when account was deactivated (for auto-deletion after 30 days)
    },
    emailVerified: {
      type: Date,
      default: null,
    },
    image: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  }
)

// Indexes
UserSchema.index({ email: 1 }, { unique: true })
UserSchema.index({ role: 1 })

// Delete the model if it exists to force recompilation with new schema
// This ensures we use the updated schema with firstName/lastName instead of name
if (mongoose.models.User) {
  delete mongoose.models.User
}

const User: Model<IUser> = mongoose.model<IUser>("User", UserSchema)

export default User

