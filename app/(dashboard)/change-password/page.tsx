"use client"

import * as React from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ThemedButton } from "@/components/custom"
import { TextInput } from "@/components/custom"
import { PasswordStrength } from "@/components/auth/password-strength"
import { Lock, Shield } from "lucide-react"
import { useApiMutation } from "@/lib/api/hooks"


const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/,
      "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character"
    ),
  confirmPassword: z.string().min(1, "Please confirm your password"),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
})

type ChangePasswordInput = z.infer<typeof changePasswordSchema>

export default function ChangePasswordPage() {
  const { data: session } = useSession()
  const router = useRouter()

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<ChangePasswordInput>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  })

  const newPassword = watch("newPassword")

  const changePassword = useApiMutation<any, ChangePasswordInput, Error>(
    async (data) => {
      const response = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || "Failed to change password")
      }

      return response.json()
    },
    {
      successMessage: "Password changed successfully",
      onSuccess: () => {
        // Refresh session to update JWT token
        window.location.href = "/dashboard"
      },
    }
  )


  // Only allow admins who need to change password
  const isAdmin = session?.user?.role === "admin" || session?.user?.role === "super-admin"
  if (!isAdmin) {
    router.replace("/dashboard")
    return null
  }

  const onSubmit = async (data: ChangePasswordInput) => {
    changePassword.mutate(data)
  }

  return (
    <div className="container mx-auto py-8 max-w-2xl">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            <CardTitle>Change Password Required</CardTitle>
          </div>
          <CardDescription>
            For security reasons, you must change your password before continuing.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <TextInput
                label="Current Password"
                type="password"
                placeholder="Enter your current password"
                error={errors.currentPassword?.message}
                {...register("currentPassword")}
                required
              />
            </div>

            <div className="space-y-2">
              <TextInput
                label="New Password"
                type="password"
                placeholder="Enter your new password"
                error={errors.newPassword?.message}
                {...register("newPassword")}
                required
              />
              {newPassword && <PasswordStrength password={newPassword} />}
            </div>

            <div className="space-y-2">
              <TextInput
                label="Confirm New Password"
                type="password"
                placeholder="Confirm your new password"
                error={errors.confirmPassword?.message}
                {...register("confirmPassword")}
                required
              />
            </div>

            <ThemedButton
              type="submit"
              className="w-full"
              loading={changePassword.isPending}
              leftIcon={Lock}
            >
              Change Password
            </ThemedButton>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}


