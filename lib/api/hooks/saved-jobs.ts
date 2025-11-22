import { useQueryClient } from "@tanstack/react-query"
import { useApiQuery, useApiPost, useApiMutation } from "../hooks"
import apiClient from "../client"

// Response types
interface SavedJobsResponse {
  jobs: any[]
}

interface SavedJobResponse {
  message: string
  savedJob: {
    id: string
    userId: string
    jobId: string
    createdAt: Date
  }
}

interface IsSavedResponse {
  isSaved: boolean
}

/**
 * Get all saved jobs for the current user
 */
export function useSavedJobs(options?: { enabled?: boolean }) {
  return useApiQuery<SavedJobsResponse>(
    ["saved-jobs"],
    "/saved-jobs",
    {
      enabled: options?.enabled !== false,
    }
  )
}

/**
 * Check if a specific job is saved
 */
export function useIsJobSaved(jobId: string | null, options?: { enabled?: boolean }) {
  return useApiQuery<IsSavedResponse>(
    ["saved-jobs", "check", jobId || ""],
    jobId ? `/saved-jobs/${jobId}` : "",
    {
      enabled: options?.enabled !== false && !!jobId,
    }
  )
}

/**
 * Save a job
 */
export function useSaveJob() {
  const queryClient = useQueryClient()

  return useApiPost<SavedJobResponse, { jobId: string }>("/saved-jobs", {
    successMessage: "Job saved successfully",
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["saved-jobs"] })
      queryClient.invalidateQueries({ queryKey: ["saved-jobs", "check", variables.jobId] })
    },
  })
}

/**
 * Unsave a job
 */
export function useUnsaveJob() {
  const queryClient = useQueryClient()

  return useApiMutation<{ message: string }, string, Error>(
    async (jobId: string) => {
      const response = await apiClient.delete<{ message: string }>(`/saved-jobs/${jobId}`, {
        headers: {
          "x-show-success-toast": "false",
          "x-disable-error-toast": "true",
        },
      })
      return response.data
    },
    {
      successMessage: "Job unsaved successfully",
      onSuccess: (data, jobId) => {
        queryClient.invalidateQueries({ queryKey: ["saved-jobs"] })
        queryClient.invalidateQueries({ queryKey: ["saved-jobs", "check", jobId] })
      },
    }
  )
}

