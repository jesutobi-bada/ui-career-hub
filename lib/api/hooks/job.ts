/**
 * Job API hooks using TanStack Query and Axios
 */

import { useQueryClient } from "@tanstack/react-query"
import { useApiQuery, useApiPost, useApiMutation } from "../hooks"
import apiClient from "../client"
import type { JobInput, JobUpdateInput } from "@/lib/validations/job"
import type { IJob } from "@/types/models"

// Response types
interface JobResponse {
  job: IJob & { 
    id: string
    postedById: string | { 
      id: string
      firstName: string
      lastName: string
      email: string
      image: string | null
      companyName?: string | null
      companyLogo?: string | null
      profilePictureUrl?: string | null
      position?: string | null
      website?: string | null
    }
  }
}

interface JobsResponse {
  jobs: (IJob & { 
    id: string
    postedById: string | { 
      id: string
      firstName: string
      lastName: string
      email: string
      image: string | null
      companyName?: string | null
      companyLogo?: string | null
      profilePictureUrl?: string | null
      position?: string | null
      website?: string | null
    }
  })[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

interface CreateJobResponse {
  message: string
  job: IJob & { 
    id: string
    postedById: string | { 
      id: string
      firstName: string
      lastName: string
      email: string
      image: string | null
      companyName?: string | null
      companyLogo?: string | null
      profilePictureUrl?: string | null
      position?: string | null
      website?: string | null
    }
  }
}

/**
 * Get all jobs with optional filters
 */
export function useJobs(options?: {
  status?: string
  jobType?: string
  location?: string
  postedBy?: string
  search?: string
  skills?: string
  department?: string
  salaryMin?: string
  salaryMax?: string
  sortBy?: string
  page?: number
  limit?: number
  enabled?: boolean
}) {
  const queryParams = new URLSearchParams()
  if (options?.status) queryParams.append("status", options.status)
  if (options?.jobType) queryParams.append("jobType", options.jobType)
  if (options?.location) queryParams.append("location", options.location)
  if (options?.postedBy) queryParams.append("postedBy", options.postedBy)
  if (options?.search) queryParams.append("search", options.search)
  if (options?.skills) queryParams.append("skills", options.skills)
  if (options?.department) queryParams.append("department", options.department)
  if (options?.salaryMin) queryParams.append("salaryMin", options.salaryMin)
  if (options?.salaryMax) queryParams.append("salaryMax", options.salaryMax)
  if (options?.sortBy) queryParams.append("sortBy", options.sortBy)
  if (options?.page) queryParams.append("page", options.page.toString())
  if (options?.limit) queryParams.append("limit", options.limit.toString())

  const queryString = queryParams.toString()
  const url = queryString ? `/jobs?${queryString}` : "/jobs"

  return useApiQuery<JobsResponse>(
    ["jobs", JSON.stringify(options)],
    url,
    {
      enabled: options?.enabled !== false,
    }
  )
}

/**
 * Get a single job by ID
 */
export function useJob(jobId: string | null, options?: { enabled?: boolean }) {
  return useApiQuery<JobResponse>(
    ["job", jobId || ""],
    jobId ? `/jobs/${jobId}` : "/jobs",
    {
      enabled: options?.enabled !== false && !!jobId,
    }
  )
}

/**
 * Create a new job posting
 */
export function useCreateJob() {
  const queryClient = useQueryClient()

  return useApiPost<CreateJobResponse, JobInput>("/jobs", {
    successMessage: "Job posting created successfully",
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["jobs"] })
    },
  })
}

/**
 * Update a job posting
 */
export function useUpdateJob() {
  const queryClient = useQueryClient()

  return useApiMutation<CreateJobResponse, JobUpdateInput & { id: string }, Error>(
    async (data) => {
      const { id, ...updateData } = data
      const response = await apiClient.put<CreateJobResponse>(`/jobs/${id}`, updateData, {
        headers: {
          "x-show-success-toast": "false",
          "x-disable-error-toast": "true",
        },
      })
      return response.data
    },
    {
      successMessage: "Job updated successfully",
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["jobs"] })
        queryClient.invalidateQueries({ queryKey: ["job"] })
      },
    }
  )
}

/**
 * Delete a job posting
 */
export function useDeleteJob() {
  const queryClient = useQueryClient()

  return useApiMutation<{ message: string }, string, Error>(
    async (jobId: string) => {
      const response = await apiClient.delete<{ message: string }>(`/jobs/${jobId}`, {
        headers: {
          "x-show-success-toast": "false",
          "x-disable-error-toast": "true",
        },
      })
      return response.data
    },
    {
      successMessage: "Job deleted successfully",
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["jobs"] })
      },
    }
  )
}

