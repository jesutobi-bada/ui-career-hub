import { z } from "zod"

/**
 * Base Job Schema (without refine validations)
 */
const jobBaseSchema = z.object({
  title: z
    .string()
    .min(1, "Job title is required")
    .max(200, "Job title cannot exceed 200 characters"),
  description: z
    .string()
    .min(1, "Job description is required")
    .max(5000, "Job description cannot exceed 5000 characters"),
  requirements: z
    .string()
    .min(1, "Job requirements are required")
    .max(3000, "Requirements cannot exceed 3000 characters"),
  jobType: z.enum(["full-time", "part-time", "internship", "contract"], {
    required_error: "Job type is required",
  }),
  location: z.enum(["remote", "on-site", "hybrid"], {
    required_error: "Location type is required",
  }),
  locationDetails: z
    .string()
    .max(200, "Location details cannot exceed 200 characters")
    .nullable()
    .optional(),
  salaryMin: z
    .number()
    .min(0, "Minimum salary cannot be negative")
    .nullable()
    .optional(),
  salaryMax: z
    .number()
    .min(0, "Maximum salary cannot be negative")
    .nullable()
    .optional(),
  currency: z.string().default("NGN").optional(),
  deadline: z
    .union([z.date(), z.string()])
    .transform((val) => {
      if (val === null || val === undefined) return null
      if (typeof val === "string") return new Date(val)
      return val
    })
    .refine((date) => !date || date > new Date(), {
      message: "Deadline must be in the future",
    })
    .nullable()
    .optional(),
  status: z.enum(["draft", "active", "closed", "expired"]).default("draft").optional(),
  skills: z
    .array(z.string().min(1, "Skill cannot be empty"))
    .default([])
    .optional(),
  department: z
    .string()
    .max(100, "Department name too long")
    .nullable()
    .optional(),
})

/**
 * Job Creation Validation Schema (with refine validations)
 */
export const jobSchema = jobBaseSchema.refine(
  (data) => {
    // If salaryMax is provided, it should be >= salaryMin
    if (data.salaryMin !== null && data.salaryMin !== undefined && 
        data.salaryMax !== null && data.salaryMax !== undefined) {
      return data.salaryMax >= data.salaryMin
    }
    return true
  },
  {
    message: "Maximum salary must be greater than or equal to minimum salary",
    path: ["salaryMax"],
  }
)

export type JobInput = z.infer<typeof jobSchema>

/**
 * Job Update Schema (all fields optional)
 * Only validates salary range if salary fields are being updated
 */
export const jobUpdateSchema = jobBaseSchema.partial().refine(
  (data) => {
    // Only validate salary range if both salary fields are present in the update payload
    // Check if salaryMin or salaryMax keys exist in the data object
    const hasSalaryMin = Object.prototype.hasOwnProperty.call(data, "salaryMin")
    const hasSalaryMax = Object.prototype.hasOwnProperty.call(data, "salaryMax")
    
    // Only validate if both salary fields are being updated
    if (hasSalaryMin && hasSalaryMax) {
      // Allow null values (clearing the field is allowed)
      if (data.salaryMin === null || data.salaryMax === null) {
        return true
      }
      // Both are numbers, validate that max >= min
      if (typeof data.salaryMin === "number" && typeof data.salaryMax === "number") {
        return data.salaryMax >= data.salaryMin
      }
    }
    // If salary fields are not being updated, skip validation
    return true
  },
  {
    message: "Maximum salary must be greater than or equal to minimum salary",
    path: ["salaryMax"],
  }
)

export type JobUpdateInput = z.infer<typeof jobUpdateSchema>

