/**
 * Account management hooks (deactivation, deletion)
 */

import { useApiMutation } from "../hooks"
import { useQueryClient } from "@tanstack/react-query"
import { apiClient } from "../client"

/**
 * Deactivate own account
 */
export function useDeactivateAccount() {
  const queryClient = useQueryClient()
  return useApiMutation<{ message: string }, void, Error>(
    async () => {
      const response = await apiClient.post<{ message: string }>("/users/deactivate", {}, {
        headers: {
          "x-show-success-toast": "false",
          "x-disable-error-toast": "true",
        },
      })
      return response.data
    },
    {
      successMessage: "Account deactivated successfully. It will be permanently deleted after 30 days of inactivity.",
      onSuccess: () => {
        queryClient.invalidateQueries()
        // Redirect to login after deactivation
        setTimeout(() => {
          window.location.href = "/login"
        }, 2000)
      },
    }
  )
}

/**
 * Delete own account
 */
export function useDeleteAccount() {
  const queryClient = useQueryClient()
  return useApiMutation<{ message: string }, { password: string }, Error>(
    async (data: { password: string }) => {
      const response = await apiClient.post<{ message: string }>("/users/delete", data, {
        headers: {
          "x-show-success-toast": "false",
          "x-disable-error-toast": "true",
        },
      })
      return response.data
    },
    {
      successMessage: "Account deleted successfully",
      onSuccess: () => {
        queryClient.invalidateQueries()
        // Redirect to login after deletion
        setTimeout(() => {
          window.location.href = "/login"
        }, 2000)
      },
    }
  )
}


