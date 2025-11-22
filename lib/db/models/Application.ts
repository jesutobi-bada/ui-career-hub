import mongoose, { Schema, Model } from "mongoose"
import type { IApplication } from "@/types/models"

const ApplicationSchema = new Schema<IApplication>(
  {
    jobId: {
      type: Schema.Types.ObjectId,
      ref: "Job",
      required: true,
    },
    applicantId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    status: {
      type: String,
      enum: [
        "pending",
        "under-review",
        "shortlisted",
        "rejected",
        "awaiting-acceptance", // Offer sent by employer, waiting for student response
        "offer-accepted", // Student accepted the offer
        "offer-rejected", // Student rejected the offer
      ],
      default: "pending",
    },
    offerSalary: {
      type: Number,
      default: null,
      min: [0, "Offer salary cannot be negative"],
    },
    offerCurrency: {
      type: String,
      default: null,
      uppercase: true,
    },
    coverLetter: {
      type: String,
      default: null,
      maxlength: [2000, "Cover letter cannot exceed 2000 characters"],
    },
    resumeUrl: {
      type: String,
      default: null,
    },
    documents: {
      type: [String],
      default: [],
    },
    submittedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
)

// Indexes
ApplicationSchema.index({ jobId: 1 })
ApplicationSchema.index({ applicantId: 1 })
ApplicationSchema.index({ status: 1 })
ApplicationSchema.index({ submittedAt: -1 })
ApplicationSchema.index({ jobId: 1, applicantId: 1 }, { unique: true }) // Prevent duplicate applications

const Application: Model<IApplication> =
  mongoose.models.Application ||
  mongoose.model<IApplication>("Application", ApplicationSchema)

export default Application

