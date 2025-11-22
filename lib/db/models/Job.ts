import mongoose, { Schema, Model } from "mongoose"
import type { IJob } from "@/types/models"

const JobSchema = new Schema<IJob>(
  {
    title: {
      type: String,
      required: [true, "Job title is required"],
      trim: true,
      maxlength: [200, "Title cannot exceed 200 characters"],
    },
    description: {
      type: String,
      required: [true, "Job description is required"],
      maxlength: [5000, "Description cannot exceed 5000 characters"],
    },
    requirements: {
      type: String,
      required: [true, "Job requirements are required"],
      maxlength: [3000, "Requirements cannot exceed 3000 characters"],
    },
    jobType: {
      type: String,
      enum: ["full-time", "part-time", "internship", "contract"],
      required: true,
    },
    location: {
      type: String,
      enum: ["remote", "on-site", "hybrid"],
      required: true,
    },
    locationDetails: {
      type: String,
      default: null,
      trim: true,
    },
    salaryMin: {
      type: Number,
      default: null,
      min: [0, "Salary cannot be negative"],
    },
    salaryMax: {
      type: Number,
      default: null,
      min: [0, "Salary cannot be negative"],
    },
    currency: {
      type: String,
      default: "NGN",
      uppercase: true,
    },
    deadline: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      enum: ["draft", "active", "closed", "expired"],
      default: "draft",
    },
    postedById: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    skills: {
      type: [String],
      default: [],
    },
    department: {
      type: String,
      default: null,
      trim: true,
    },
    views: {
      type: Number,
      default: 0,
      min: 0,
    },
    applicationCount: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
)

// Indexes
JobSchema.index({ postedById: 1 })
JobSchema.index({ status: 1 })
JobSchema.index({ jobType: 1 })
JobSchema.index({ location: 1 })
JobSchema.index({ skills: 1 })
JobSchema.index({ department: 1 })
JobSchema.index({ createdAt: -1 })
JobSchema.index({ title: "text", description: "text", requirements: "text" }) // Text search index

const Job: Model<IJob> =
  mongoose.models.Job || mongoose.model<IJob>("Job", JobSchema)

export default Job

