import mongoose, { Schema, Model } from "mongoose"
import type { IFeedback } from "@/types/models"

const FeedbackSchema = new Schema<IFeedback>(
  {
    submittedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null, // null for anonymous feedback
    },
    type: {
      type: String,
      enum: ["general", "sexual-assault", "harassment", "technical-issue", "suggestion", "complaint", "other"],
      default: "general",
      required: true,
    },
    subject: {
      type: String,
      required: [true, "Subject is required"],
      trim: true,
      maxlength: [200, "Subject cannot exceed 200 characters"],
    },
    message: {
      type: String,
      required: [true, "Message is required"],
      trim: true,
      maxlength: [5000, "Message cannot exceed 5000 characters"],
    },
    email: {
      type: String,
      default: null,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, "Please provide a valid email"],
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
    response: {
      type: String,
      default: null,
      maxlength: [2000, "Response cannot exceed 2000 characters"],
    },
    priority: {
      type: String,
      enum: ["low", "medium", "high", "urgent"],
      default: "medium",
    },
  },
  {
    timestamps: true,
  }
)

// Indexes
FeedbackSchema.index({ submittedBy: 1 })
FeedbackSchema.index({ status: 1 })
FeedbackSchema.index({ type: 1 })
FeedbackSchema.index({ priority: 1 })
FeedbackSchema.index({ createdAt: -1 })
FeedbackSchema.index({ status: 1, priority: 1 }) // For finding pending high-priority feedback

const Feedback: Model<IFeedback> =
  mongoose.models.Feedback || mongoose.model<IFeedback>("Feedback", FeedbackSchema)

export default Feedback




