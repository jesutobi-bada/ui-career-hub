/**
 * Profile API hooks using TanStack Query and Axios
 */

import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useApiQuery, useApiPut } from "../hooks"
import type {
  StudentProfileInput,
  AlumniProfileInput,
} from "@/lib/validations/profile"

// Response types
interface ProfileResponse {
  user: {
    id: string
    email: string
    firstName: string
    lastName: string
    role: string
    image: string | null
    emailVerified: Date | null
    createdAt: Date | string
  }
  profile: {
    id: string
    userId: string
    [key: string]: unknown
  } | null
}

interface StudentProfileResponse {
  profile: {
    id: string
    userId: string
    department: string
    graduationYear: number | null
    gpa: number | null
    bio: string | null
    skills: string[]
    portfolioLinks: string[]
    resumeUrl: string | null
    profilePictureUrl: string | null
  }
}

interface AlumniProfileResponse {
  profile: {
    id: string
    userId: string
    companyName: string | null
    companyLogoUrl: string | null
    position: string | null
    bio: string | null
    website: string | null
    profilePictureUrl: string | null
  }
}

interface UploadResponse {
  message: string
  url: string
  publicId: string
}

/**
 * Get current user's profile
 */
export function useProfile(options?: { enabled?: boolean }) {
  return useApiQuery<ProfileResponse>(
    ["profile"],
    "/users/profile",
    {
      staleTime: 60 * 1000 * 60,
      ...options, // Merge with provided options
    }
  )
}

/**
 * Update user's basic profile (firstName, lastName, image)
 */
export function useUpdateProfile() {
  const queryClient = useQueryClient()

  return useApiPut<
    { message: string; user: ProfileResponse["user"] },
    { firstName?: string; lastName?: string; image?: string | null }
  >("/users/profile", {
    successMessage: "Profile updated successfully",
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile"] })
    },
  } as any)
}

/**
 * Get student profile
 */
export function useStudentProfile(enabled = true) {
  return useApiQuery<StudentProfileResponse>(
    ["profile", "student"],
    "/users/profile/student",
    { enabled }
  )
}

/**
 * Update student profile
 */
export function useUpdateStudentProfile() {
  const queryClient = useQueryClient()

  return useApiPut<StudentProfileResponse, StudentProfileInput>(
    "/users/profile/student",
    {
      successMessage: "Student profile updated successfully",
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["profile"] })
        queryClient.invalidateQueries({ queryKey: ["profile", "student"] })
      },
    }
  )
}

/**
 * Get alumni profile
 */
export function useAlumniProfile(enabled = true) {
  return useApiQuery<AlumniProfileResponse>(
    ["profile", "alumni"],
    "/users/profile/alumni",
    { enabled }
  )
}

/**
 * Update alumni profile
 */
export function useUpdateAlumniProfile() {
  const queryClient = useQueryClient()

  return useApiPut<AlumniProfileResponse, AlumniProfileInput>(
    "/users/profile/alumni",
    {
      successMessage: "Alumni profile updated successfully",
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["profile"] })
        queryClient.invalidateQueries({ queryKey: ["profile", "alumni"] })
      },
    }
  )
}

/**
 * Upload file to Cloudinary
 */
export function useUploadFile() {
  const queryClient = useQueryClient()

  return useMutation<UploadResponse, Error, { file: File; type: "profile-picture" | "resume" | "company-logo" }>({
    mutationFn: async ({ file, type }) => {
      const formData = new FormData()
      formData.append("file", file)
      formData.append("type", type)

      const response = await fetch("/api/users/upload", {
        method: "POST",
        body: formData,
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || "Upload failed")
      }

      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile"] })
    },
  })
}

/**
 * Delete file from Cloudinary
 */
export function useDeleteFile() {
  const queryClient = useQueryClient()

  return useMutation<void, Error, { publicId: string; resourceType?: "image" | "raw" | "video" }>({
    mutationFn: async ({ publicId, resourceType = "image" }) => {
      const response = await fetch("/api/users/upload", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ publicId, resourceType }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || "Delete failed")
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile"] })
    },
  })
}

