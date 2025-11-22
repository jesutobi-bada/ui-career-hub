import mongoose, { Schema, Model } from "mongoose"
import type { IActivityLog } from "@/types/models"

const ActivityLogSchema = new Schema<IActivityLog>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    type: {
      type: String,
      enum: [
        "user-login",
        "user-register",
        "profile-update",
        "job-create",
        "job-update",
        "job-delete",
        "application-submit",
        "application-update",
        "user-activate",
        "user-deactivate",
        "admin-action",
        "report-submit",
        "report-resolve",
      ],
      required: true,
    },
    action: {
      type: String,
      required: true,
      trim: true,
    },
    details: {
      type: Schema.Types.Mixed,
      default: null,
    },
    ipAddress: {
      type: String,
      default: null,
    },
    userAgent: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  }
)

// Indexes
ActivityLogSchema.index({ userId: 1 })
ActivityLogSchema.index({ type: 1 })
ActivityLogSchema.index({ createdAt: -1 })
ActivityLogSchema.index({ userId: 1, type: 1, createdAt: -1 }) // For user activity queries

const ActivityLog: Model<IActivityLog> =
  mongoose.models.ActivityLog || mongoose.model<IActivityLog>("ActivityLog", ActivityLogSchema)

export default ActivityLog

