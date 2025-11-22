import { z } from "zod"

/**
 * Student Profile Validation Schema
 */
export const studentProfileSchema = z.object({
  department: z.string().min(1, "Department is required").max(100, "Department name too long"),
  graduationYear: z
    .number()
    .int("Graduation year must be a whole number")
    .min(1900, "Invalid graduation year")
    .max(2100, "Invalid graduation year")
    .nullable()
    .optional(),
  gpa: z
    .number()
    .min(0, "GPA cannot be negative")
    .max(4, "GPA cannot exceed 4.0")
    .nullable()
    .optional(),
  bio: z.string().max(1000, "Bio cannot exceed 1000 characters").nullable().optional(),
  skills: z.array(z.string().min(1, "Skill cannot be empty")).default([]),
  portfolioLinks: z
    .array(z.string().url("Invalid portfolio URL"))
    .max(10, "Maximum 10 portfolio links allowed")
    .default([]),
  resumeUrl: z.preprocess(
    (val) => (val === "" || val === null || val === undefined ? null : val),
    z
      .string()
      .url("Invalid resume URL")
      .nullable()
      .optional()
  ),
  profilePictureUrl: z.preprocess(
    (val) => (val === "" || val === null || val === undefined ? null : val),
    z
      .string()
      .url("Invalid profile picture URL")
      .nullable()
      .optional()
  ),
})

export type StudentProfileInput = z.infer<typeof studentProfileSchema>

/**
 * Alumni Profile Validation Schema
 */
export const alumniProfileSchema = z
  .object({
    type: z.enum(["individual", "organization"], {
      required_error: "Employer type is required",
      invalid_type_error: "Invalid employer type",
    }),
    companyName: z
      .string()
      .min(1, "Organization name is required")
      .max(100, "Organization name too long")
      .nullable()
      .optional(),
    companyLogoUrl: z.preprocess(
      (val) => (val === "" || val === null || val === undefined ? null : val),
      z
        .string()
        .url("Invalid organization logo URL")
        .nullable()
        .optional()
    ),
    position: z.string().min(1, "Position is required").max(100, "Position title too long").nullable().optional(),
    bio: z.string().min(1, "Bio is required").max(1000, "Bio cannot exceed 1000 characters").nullable().optional(),
    website: z.preprocess(
      (val) => (val === "" || val === null || val === undefined ? null : val),
      z
        .string()
        .url("Invalid website URL")
        .nullable()
        .optional()
    ),
    profilePictureUrl: z.preprocess(
      (val) => (val === "" || val === null || val === undefined ? null : val),
      z
        .string()
        .url("Invalid profile picture URL")
        .nullable()
        .optional()
    ),
  })
  .refine(
    (data) => {
      // If type is organization, companyName is required
      if (data.type === "organization") {
        return data.companyName && data.companyName.trim().length > 0
      }
      return true
    },
    {
      message: "Organization name is required for organization type",
      path: ["companyName"],
    }
  )

export type AlumniProfileInput = z.infer<typeof alumniProfileSchema>

/**
 * File Upload Validation Schema
 */
export const fileUploadSchema = z.object({
  file: z.instanceof(File, { message: "File is required" }),
  type: z.enum(["profile-picture", "resume", "company-logo"], {
    errorMap: () => ({ message: "Invalid file type" }),
  }),
})

export type FileUploadInput = z.infer<typeof fileUploadSchema>

