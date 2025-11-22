/**
 * Admin API hooks using TanStack Query and Axios
 */

import { useApiQuery, useApiPost, useApiPut, useApiDelete, useApiMutation } from "../hooks"
import { useQueryClient } from "@tanstack/react-query"
import { apiClient } from "../client"

// Department types
interface Department {
  id: string
  name: string
  code: string
  description: string | null
  isActive: boolean
  createdBy: {
    id: string
    name: string
  } | null
  createdAt: Date
  updatedAt: Date
}

interface DepartmentsResponse {
  departments: Department[]
}

interface DepartmentInput {
  name: string
  code: string
  description?: string | null
  isActive?: boolean
}

// Skill types
interface Skill {
  id: string
  name: string
  category: string | null
  usageCount: number
  isActive: boolean
}

interface SkillsResponse {
  skills: Skill[]
}

interface SkillInput {
  name: string
  category?: string | null
  isActive?: boolean
}

/**
 * Get all departments (admin only)
 */
export function useAdminDepartments(includeInactive = false) {
  return useApiQuery<DepartmentsResponse>(
    ["admin", "departments", String(includeInactive)],
    `/admin/departments${includeInactive ? "?includeInactive=true" : ""}`
  )
}

/**
 * Create a new department (admin only)
 */
export function useCreateDepartment() {
  return useApiPost<{ message: string; department: Department }, DepartmentInput>(
    "/admin/departments",
    {
      successMessage: "Department created successfully",
    }
  )
}

/**
 * Update a department (admin only)
 */
export function useUpdateDepartment(id: string) {
  return useApiPut<{ message: string; department: Department }, Partial<DepartmentInput>>(
    `/admin/departments/${id}`,
    {
      successMessage: "Department updated successfully",
    }
  )
}

/**
 * Delete a department (admin only)
 */
export function useDeleteDepartment() {
  const queryClient = useQueryClient()
  return useApiDelete<{ message: string }>("/admin/departments", {
    successMessage: "Department deleted successfully",
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "departments"] })
    },
  })
}

/**
 * Get all skills (public endpoint for suggestions)
 */
export function useAdminSkills(search?: string, limit = 50) {
  const searchParam = search ? `&search=${encodeURIComponent(search)}` : ""
  return useApiQuery<SkillsResponse>(
    ["skills", search || "", String(limit)],
    `/admin/skills?limit=${limit}${searchParam}`
  )
}

/**
 * Create a new skill (admin only)
 */
export function useCreateSkill() {
  return useApiPost<{ message: string; skill: Skill }, SkillInput>("/admin/skills", {
    successMessage: "Skill created successfully",
  })
}

/**
 * Update a skill (admin only)
 */
export function useUpdateSkill(id: string) {
  // Only enable the mutation if we have a valid ID
  return useApiPut<{ message: string; skill: Skill }, Partial<SkillInput>>(
    `/admin/skills/${id}`,
    {
      successMessage: "Skill updated successfully",
    }
  )
}

/**
 * Delete a skill (admin only)
 */
export function useDeleteSkill() {
  const queryClient = useQueryClient()
  return useApiDelete<{ message: string }>("/admin/skills", {
    successMessage: "Skill deleted successfully",
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["skills"] })
    },
  })
}

// ==================== User Management ====================

interface User {
  id: string
  email: string
  firstName: string
  lastName: string
  role: "student" | "alumni"
  isActive?: boolean
  emailVerified: Date | null
  image: string | null
  createdAt: Date
  updatedAt: Date
}

interface AdminUser {
  id: string
  email: string
  firstName: string
  lastName: string
  role: "admin" | "super-admin"
  isActive?: boolean
  shouldChangePassword?: boolean
  emailVerified: Date | null
  image: string | null
  createdAt: Date
  updatedAt: Date
}

interface CreateAdminInput {
  email: string
  password: string
  firstName: string
  lastName: string
}

interface CreateAdminResponse {
  message: string
  user: {
    id: string
    email: string
    firstName: string
    lastName: string
    role: string
  }
}

interface AdminsResponse {
  admins: AdminUser[]
}

interface UsersResponse {
  users: User[]
}

/**
 * Get all users (students and alumni) - admin only
 */
export function useUsers(role?: "student" | "alumni") {
  const roleParam = role ? `?role=${role}` : ""
  return useApiQuery<UsersResponse>(
    ["admin", "users", role || ""],
    `/admin/users${roleParam}`
  )
}

/**
 * Get a specific user by ID - admin only
 */
export function useUser(id: string) {
  return useApiQuery<{ user: User }>(
    ["admin", "users", id],
    `/admin/users/${id}`
  )
}

/**
 * Update a user (admin only) - for deactivation
 */
export function useUpdateUser(id: string) {
  const queryClient = useQueryClient()
  return useApiMutation<{ message: string; user: User }, { isActive: boolean }, Error>(
    async (data: { isActive: boolean }) => {
      const response = await apiClient.patch<{ message: string; user: User }>(`/admin/users/${id}`, data, {
        headers: {
          "x-show-success-toast": "false",
          "x-disable-error-toast": "true",
        },
      })
      return response.data
    },
    {
      successMessage: (data) => data.user.isActive ? "User activated successfully" : "User deactivated successfully",
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["admin", "users"] })
      },
    }
  )
}

/**
 * Delete a user (admin only)
 */
export function useDeleteUser() {
  const queryClient = useQueryClient()
  return useApiMutation<{ message: string }, string, Error>(
    async (userId: string) => {
      const response = await apiClient.delete<{ message: string }>(`/admin/users/${userId}`, {
        headers: {
          "x-show-success-toast": "false",
          "x-disable-error-toast": "true",
        },
      })
      return response.data
    },
    {
      successMessage: "User deleted successfully",
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["admin", "users"] })
      },
    }
  )
}

/**
 * Get all admins (super-admin only)
 */
export function useAdmins() {
  return useApiQuery<AdminsResponse>(
    ["admin", "admins"],
    `/admin/admins`
  )
}

/**
 * Create a new admin (super-admin only)
 */
export function useCreateAdmin() {
  const queryClient = useQueryClient()
  return useApiPost<CreateAdminResponse, CreateAdminInput>("/admin/create-admin", {
    successMessage: "Admin created successfully",
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "admins"] })
    },
  })
}

/**
 * Update an admin (super-admin only) - for deactivation
 */
export function useUpdateAdmin(id: string) {
  const queryClient = useQueryClient()
  return useApiMutation<{ message: string; admin: AdminUser }, { isActive: boolean }, Error>(
    async (data: { isActive: boolean }) => {
      const response = await apiClient.patch<{ message: string; admin: AdminUser }>(`/admin/admins/${id}`, data, {
        headers: {
          "x-show-success-toast": "false",
          "x-disable-error-toast": "true",
        },
      })
      return response.data
    },
    {
      successMessage: (data) => data.admin.isActive ? "Admin activated successfully" : "Admin deactivated successfully",
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["admin", "admins"] })
      },
    }
  )
}

