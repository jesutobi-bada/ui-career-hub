import mongoose, { Schema, Model } from "mongoose"
import type { IDepartment } from "@/types/models"

const DepartmentSchema = new Schema<IDepartment>(
  {
    name: {
      type: String,
      required: [true, "Department name is required"],
      trim: true,
      maxlength: [100, "Department name must be less than 100 characters"],
    },
    code: {
      type: String,
      required: [true, "Department code is required"],
      trim: true,
      uppercase: true,
      maxlength: [10, "Department code must be less than 10 characters"],
    },
    description: {
      type: String,
      default: null,
      maxlength: [500, "Description must be less than 500 characters"],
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
DepartmentSchema.index({ name: 1 }, { unique: true })
DepartmentSchema.index({ code: 1 }, { unique: true })
DepartmentSchema.index({ isActive: 1 })

// Delete cached model if exists
if (mongoose.models.Department) {
  delete mongoose.models.Department
}

const Department: Model<IDepartment> =
  mongoose.models.Department ||
  mongoose.model<IDepartment>("Department", DepartmentSchema)

export default Department

