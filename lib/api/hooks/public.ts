/**
 * Public API hooks (accessible to all authenticated users)
 */

import { useApiQuery } from "../hooks"

interface Department {
  id: string
  name: string
  code: string
  description: string | null
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

interface DepartmentsResponse {
  departments: Department[]
}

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

/**
 * Get all active departments (public - for authenticated users)
 * Students and alumni can use this to select departments in their profiles
 */
export function useDepartments(includeInactive = false) {
  const includeInactiveParam = includeInactive ? "?includeInactive=true" : ""
  return useApiQuery<DepartmentsResponse>(
    ["departments", String(includeInactive)],
    `/departments${includeInactiveParam}`
  )
}

/**
 * Get all active skills (public - for authenticated users)
 * Students and alumni can use this to select skills in their profiles
 */
export function useSkills(search?: string, limit = 50) {
  const searchParam = search ? `?search=${encodeURIComponent(search)}` : ""
  const limitParam = search ? `&limit=${limit}` : `?limit=${limit}`
  const params = search ? `${searchParam}${limitParam}` : limitParam
  
  return useApiQuery<SkillsResponse>(
    ["skills", search || "", String(limit)],
    `/skills${params}`
  )
}

