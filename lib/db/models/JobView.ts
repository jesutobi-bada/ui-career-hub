import mongoose, { Schema, Model } from "mongoose"
import type { IJobView } from "@/types/models"

const JobViewSchema = new Schema<IJobView>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    jobId: {
      type: Schema.Types.ObjectId,
      ref: "Job",
      required: true,
    },
  },
  {
    timestamps: {
      createdAt: true,
      updatedAt: false,
    },
  }
)

// Indexes
JobViewSchema.index({ userId: 1 })
JobViewSchema.index({ jobId: 1 })
// Unique compound index to ensure one view per user per job
JobViewSchema.index({ userId: 1, jobId: 1 }, { unique: true })

const JobView: Model<IJobView> =
  mongoose.models.JobView || mongoose.model<IJobView>("JobView", JobViewSchema)

export default JobView

