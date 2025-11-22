import mongoose, { Schema, Model } from "mongoose"
import type { IReport } from "@/types/models"

const ReportSchema = new Schema<IReport>(
  {
    jobId: {
      type: Schema.Types.ObjectId,
      ref: "Job",
      required: true,
    },
    reportedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    type: {
      type: String,
      enum: ["spam", "inappropriate", "fraudulent", "misleading", "other"],
      required: true,
    },
    reason: {
      type: String,
      required: true,
      trim: true,
      maxlength: [200, "Reason cannot exceed 200 characters"],
    },
    description: {
      type: String,
      default: null,
      maxlength: [1000, "Description cannot exceed 1000 characters"],
    },
    status: {
      type: String,
      enum: ["pending", "reviewed", "resolved", "dismissed"],
      default: "pending",
    },
    reviewedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
    resolution: {
      type: String,
      default: null,
      maxlength: [500, "Resolution cannot exceed 500 characters"],
    },
  },
  {
    timestamps: true,
  }
)

// Indexes
ReportSchema.index({ jobId: 1 })
ReportSchema.index({ reportedBy: 1 })
ReportSchema.index({ status: 1 })
ReportSchema.index({ type: 1 })
ReportSchema.index({ createdAt: -1 })
ReportSchema.index({ jobId: 1, status: 1 }) // For finding pending reports for a job

const Report: Model<IReport> =
  mongoose.models.Report || mongoose.model<IReport>("Report", ReportSchema)

export default Report

