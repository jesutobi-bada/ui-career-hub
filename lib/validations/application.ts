import { z } from "zod"

/**
 * Application input validation schema
 */
export const applicationSchema = z.object({
  jobId: z.string().min(1, "Job ID is required"),
  coverLetter: z
    .string()
    .max(2000, "Cover letter cannot exceed 2000 characters")
    .optional()
    .nullable(),
  resumeUrl: z
    .string()
    .url("Invalid resume URL")
    .optional()
    .nullable(),
  documents: z
    .array(z.string().url("Invalid document URL"))
    .max(10, "Maximum 10 additional documents allowed")
    .default([]),
})

export type ApplicationInput = z.infer<typeof applicationSchema>

/**
 * Application status update schema
 */
export const applicationStatusSchema = z.object({
  status: z.enum(["pending", "under-review", "shortlisted", "rejected", "accepted"], {
    required_error: "Status is required",
    invalid_type_error: "Invalid application status",
  }),
})

export type ApplicationStatusInput = z.infer<typeof applicationStatusSchema>

