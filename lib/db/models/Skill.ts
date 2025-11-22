import mongoose, { Schema, Model } from "mongoose"
import type { ISkill } from "@/types/models"

const SkillSchema = new Schema<ISkill>(
  {
    name: {
      type: String,
      required: [true, "Skill name is required"],
      trim: true,
      lowercase: true,
      maxlength: [50, "Skill name must be less than 50 characters"],
    },
    category: {
      type: String,
      default: null,
      trim: true,
      maxlength: [50, "Category must be less than 50 characters"],
    },
    usageCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  }
)

// Indexes
SkillSchema.index({ name: 1 }, { unique: true })
SkillSchema.index({ category: 1 })
SkillSchema.index({ isActive: 1 })
SkillSchema.index({ usageCount: -1 }) // For sorting by popularity

// Delete cached model if exists
if (mongoose.models.Skill) {
  delete mongoose.models.Skill
}

const Skill: Model<ISkill> =
  mongoose.models.Skill || mongoose.model<ISkill>("Skill", SkillSchema)

export default Skill

