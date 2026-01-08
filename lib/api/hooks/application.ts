/**
 * Application API hooks using TanStack Query and Axios
 */

import { useQueryClient } from "@tanstack/react-query"
import { useApiQuery, useApiPost, useApiMutation } from "../hooks"
import apiClient from "../client"
import type { ApplicationInput } from "@/lib/validations/application"

// Response types
interface ApplicationResponse {
  application: {
    id: string
    jobId: string
    job?: any
    applicantId: string
    applicant?: any
    status: string
    coverLetter: string | null
    resumeUrl: string | null
    documents: string[]
    offerSalary: number | null
    offerCurrency: string | null
    submittedAt: string
    updatedAt: string
  }
}

interface ApplicationsResponse {
  applications: Array<{
    id: string
    jobId: string
    job: any
    applicantId: string
    applicant: any
    status: string
    coverLetter: string | null
    resumeUrl: string | null
    documents: string[]
    offerSalary: number | null
    offerCurrency: string | null
    submittedAt: string
    updatedAt: string
  }>
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

interface CreateApplicationResponse {
  message: string
  application: {
    id: string
    jobId: string
    applicantId: string
    status: string
    coverLetter: string | null
    resumeUrl: string | null
    documents: string[]
    submittedAt: string
  }
}

/**
 * Get all applications for the current user
 */
export function useApplications(options?: {
  jobId?: string
  status?: string
  page?: number
  limit?: number
  enabled?: boolean
}) {
  const queryParams = new URLSearchParams()
  if (options?.jobId) queryParams.append("jobId", options.jobId)
  if (options?.status) queryParams.append("status", options.status)
  if (options?.page) queryParams.append("page", options.page.toString())
  if (options?.limit) queryParams.append("limit", options.limit.toString())

  return useApiQuery<ApplicationsResponse>(
    ["applications", options?.jobId || "", options?.status || "", String(options?.page || 1)],
    `/applications${queryParams.toString() ? `?${queryParams.toString()}` : ""}`,
    {
      enabled: options?.enabled !== false,
    }
  )
}

/**
 * Get a single application by ID
 */
export function useApplication(applicationId: string | null, options?: { enabled?: boolean }) {
  return useApiQuery<ApplicationResponse>(
    ["application", applicationId || ""],
    applicationId ? `/applications/${applicationId}` : "",
    {
      enabled: options?.enabled !== false && !!applicationId,
    }
  )
}

/**
 * Check if user has applied for a specific job
 */
export function useHasApplied(jobId: string | null, options?: { enabled?: boolean }) {
  return useApiQuery<{ hasApplied: boolean }>(
    ["has-applied", jobId || ""],
    jobId ? `/applications?jobId=${jobId}` : "",
    {
      enabled: options?.enabled !== false && !!jobId,
      // Force fresh data
      staleTime: 0,
      refetchOnMount: "always",
      refetchOnWindowFocus: false,
      select: (data) => {
        // Check if there are any applications for this job
        const response = data as unknown as ApplicationsResponse
        const hasApplied = response.applications?.length > 0 || false
        
        // Debug logging (remove in production)
        console.log('useHasApplied - jobId:', jobId)
        console.log('useHasApplied - applications:', response.applications)
        console.log('useHasApplied - hasApplied:', hasApplied)
        
        return { hasApplied }
      },
    }
  )
}
/**
 * Create a new application
 */
export function useCreateApplication() {
  const queryClient = useQueryClient()

  return useApiPost<CreateApplicationResponse, ApplicationInput>("/applications", {
    successMessage: "Application submitted successfully",
    onSuccess: (data, variables) => {
      // Invalidate applications list
      queryClient.invalidateQueries({ queryKey: ["applications"] })
      // Invalidate job applications
      queryClient.invalidateQueries({ queryKey: ["job-applications", variables.jobId] })
      // Invalidate has-applied check
      queryClient.invalidateQueries({ queryKey: ["has-applied", variables.jobId] })
      // Invalidate job to update application count
      queryClient.invalidateQueries({ queryKey: ["job", variables.jobId] })
    },
  })
}

/**
 * Withdraw/delete an application
 */
export function useWithdrawApplication() {
  const queryClient = useQueryClient()

  return useApiMutation<{ message: string }, string, Error>(
    async (applicationId: string) => {
      const response = await apiClient.delete<{ message: string }>(`/applications/${applicationId}`, {
        headers: {
          "x-show-success-toast": "false",
        },
      })
      return response.data
    },
    {
      successMessage: "Application withdrawn successfully",
      onSuccess: (data, applicationId) => {
        // Invalidate applications list
        queryClient.invalidateQueries({ queryKey: ["applications"] })
        // Invalidate specific application
        queryClient.invalidateQueries({ queryKey: ["application", applicationId] })
        // Invalidate job applications (need to fetch application first to get jobId)
        // This will be handled by individual components that have the jobId
      },
    }
  )
}

/**
 * Update application status (employer/admin only, or student for accept/reject offer)
 */
export function useUpdateApplicationStatus() {
  const queryClient = useQueryClient()

  return useApiMutation<
    { 
      message: string
      application: { 
        id: string
        status: string
        offerSalary: number | null
        offerCurrency: string | null
      }
    },
    { 
      id: string
      status: string
      offerSalary?: number | null
      offerCurrency?: string | null
    },
    Error
  >(
    async ({ id, status, offerSalary, offerCurrency }) => {
      const response = await apiClient.patch<{
        message: string
        application: { 
          id: string
          status: string
          offerSalary: number | null
          offerCurrency: string | null
        }
      }>(`/applications/${id}/status`, { 
        status,
        offerSalary: offerSalary !== undefined ? offerSalary : null,
        offerCurrency: offerCurrency !== undefined ? offerCurrency : null,
      }, {
        headers: {
          "x-disable-error-toast": "true",
        },
      })
      return response.data
    },
    {
      successMessage: "Application status updated successfully",
      onSuccess: (data, variables) => {
        // Invalidate applications list
        queryClient.invalidateQueries({ queryKey: ["applications"] })
        // Invalidate specific application
        queryClient.invalidateQueries({ queryKey: ["application", variables.id] })
        // Invalidate job applications
        queryClient.invalidateQueries({ queryKey: ["job-applications"] })
      },
    }
  )
}

/**
 * Reject an offer (student only)
 */
export function useRejectOffer() {
  const queryClient = useQueryClient()
  const updateStatus = useUpdateApplicationStatus()
  
  return useApiMutation<
    { 
      message: string
      application: { 
        id: string
        status: string
        offerSalary: number | null
        offerCurrency: string | null
      }
    },
    string,
    Error
  >(
    async (applicationId: string) => {
      return updateStatus.mutateAsync({ 
        id: applicationId, 
        status: "offer-rejected" 
      })
    },
    {
      successMessage: "Offer rejected successfully",
      onSuccess: (data, applicationId) => {
        // Invalidate applications list
        queryClient.invalidateQueries({ queryKey: ["applications"] })
        // Invalidate specific application
        queryClient.invalidateQueries({ queryKey: ["application", applicationId] })
        // Invalidate job applications
        queryClient.invalidateQueries({ queryKey: ["job-applications"] })
      },
    }
  )
}

/**
 * Accept an offer (student only)
 */
export function useAcceptOffer() {
  const queryClient = useQueryClient()
  const updateStatus = useUpdateApplicationStatus()
  
  return useApiMutation<
    { 
      message: string
      application: { 
        id: string
        status: string
        offerSalary: number | null
        offerCurrency: string | null
      }
    },
    string,
    Error
  >(
    async (applicationId: string) => {
      return updateStatus.mutateAsync({ 
        id: applicationId, 
        status: "offer-accepted" 
      })
    },
    {
      successMessage: "Offer accepted successfully! Congratulations!",
      onSuccess: (data, applicationId) => {
        // Invalidate applications list
        queryClient.invalidateQueries({ queryKey: ["applications"] })
        // Invalidate specific application
        queryClient.invalidateQueries({ queryKey: ["application", applicationId] })
        // Invalidate job applications
        queryClient.invalidateQueries({ queryKey: ["job-applications"] })
      },
    }
  )
}

