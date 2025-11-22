import mongoose, { Schema, Model } from "mongoose"
import type { ISavedJob } from "@/types/models"

const SavedJobSchema = new Schema<ISavedJob>(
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
SavedJobSchema.index({ userId: 1 })
SavedJobSchema.index({ jobId: 1 })
SavedJobSchema.index({ userId: 1, jobId: 1 }, { unique: true }) // Prevent duplicate saves

const SavedJob: Model<ISavedJob> =
  mongoose.models.SavedJob ||
  mongoose.model<ISavedJob>("SavedJob", SavedJobSchema)

export default SavedJob

