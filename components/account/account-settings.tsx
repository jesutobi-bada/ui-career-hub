"use client"

import * as React from "react"
import { useSession } from "next-auth/react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ThemedButton } from "@/components/custom"
import { TextInput } from "@/components/custom"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { useDeactivateAccount, useDeleteAccount } from "@/lib/api/hooks/account"
import { Shield, Trash2, UserX, AlertTriangle } from "lucide-react"
import { Separator } from "@/components/ui/separator"

const deleteAccountSchema = z.object({
  password: z.string().min(1, "Password is required to confirm account deletion"),
})

type DeleteAccountInput = z.infer<typeof deleteAccountSchema>

export function AccountSettings() {
  const { data: session } = useSession()
  const isSuperAdmin = session?.user?.role === "super-admin"
  
  const [deleteDialogOpen, setDeleteDialogOpen] = React.useState(false)
  const [showDeactivateSuggestion, setShowDeactivateSuggestion] = React.useState(false)

  const deactivateAccount = useDeactivateAccount()
  const deleteAccount = useDeleteAccount()

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<DeleteAccountInput>({
    resolver: zodResolver(deleteAccountSchema),
    defaultValues: {
      password: "",
    },
  })

  const handleDeactivate = () => {
    deactivateAccount.mutate(undefined)
  }

  const handleDeleteClick = () => {
    // First show suggestion to deactivate instead
    setShowDeactivateSuggestion(true)
  }

  const handleDeleteConfirm = (data: DeleteAccountInput) => {
    deleteAccount.mutate(data, {
      onSuccess: () => {
        setDeleteDialogOpen(false)
        reset()
      },
    })
  }

  // Don't show account management for super-admin
  if (isSuperAdmin) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Account Management</CardTitle>
          <CardDescription>
            Super-admin accounts cannot be deactivated or deleted.
          </CardDescription>
        </CardHeader>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Deactivate Account */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserX className="h-5 w-5" />
            Deactivate Account
          </CardTitle>
          <CardDescription>
            Temporarily disable your account. Your account will be automatically deleted after 30 days of inactivity.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-start gap-4 p-4 border rounded-lg bg-muted/50">
            <AlertTriangle className="h-5 w-5 text-amber-500 mt-0.5" />
            <div className="flex-1 space-y-1">
              <p className="text-sm font-medium">What happens when you deactivate:</p>
              <ul className="text-sm text-muted-foreground list-disc list-inside space-y-1">
                <li>Your account will be temporarily disabled</li>
                <li>You won't be able to log in or access your account</li>
                <li>Your account will be automatically deleted after 30 days</li>
                <li>You can contact support to reactivate your account before deletion</li>
              </ul>
            </div>
          </div>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <ThemedButton variant="outline" className="w-full sm:w-auto" leftIcon={UserX}>
                Deactivate Account
              </ThemedButton>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Deactivate Your Account?</AlertDialogTitle>
                <AlertDialogDescription>
                  Your account will be temporarily disabled and automatically deleted after 30 days of inactivity.
                  You can contact support to reactivate your account before it's deleted.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleDeactivate}
                  className="bg-amber-600 text-white hover:bg-amber-700"
                >
                  Deactivate Account
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </CardContent>
      </Card>

      <Separator />

      {/* Delete Account */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-destructive">
            <Trash2 className="h-5 w-5" />
            Delete Account
          </CardTitle>
          <CardDescription>
            Permanently delete your account and all associated data. This action cannot be undone.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-start gap-4 p-4 border border-destructive/50 rounded-lg bg-destructive/5">
            <AlertTriangle className="h-5 w-5 text-destructive mt-0.5" />
            <div className="flex-1 space-y-1">
              <p className="text-sm font-medium text-destructive">Warning: This action is permanent</p>
              <ul className="text-sm text-muted-foreground list-disc list-inside space-y-1">
                <li>All your data will be permanently deleted</li>
                <li>Your profile, applications, and saved jobs will be removed</li>
                <li>This action cannot be undone</li>
                <li>Consider deactivating your account instead if you might return</li>
              </ul>
            </div>
          </div>

          {/* Deactivate Suggestion Dialog */}
          <AlertDialog open={showDeactivateSuggestion} onOpenChange={setShowDeactivateSuggestion}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Consider Deactivating Instead?</AlertDialogTitle>
                <AlertDialogDescription>
                  Before permanently deleting your account, consider deactivating it instead. 
                  Deactivation allows you to:
                  <ul className="list-disc list-inside mt-2 space-y-1">
                    <li>Temporarily disable your account</li>
                    <li>Keep your data for 30 days</li>
                    <li>Reactivate if you change your mind</li>
                  </ul>
                  Would you like to deactivate instead, or proceed with permanent deletion?
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel onClick={() => setShowDeactivateSuggestion(false)}>
                  Cancel
                </AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleDeactivate}
                  className="bg-amber-600 text-white hover:bg-amber-700"
                >
                  Deactivate Instead
                </AlertDialogAction>
                <AlertDialogAction
                  onClick={() => {
                    setShowDeactivateSuggestion(false)
                    setDeleteDialogOpen(true)
                  }}
                  className="bg-destructive text-white hover:bg-destructive/90"
                >
                  Delete Permanently
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>

          {/* Delete Confirmation Dialog */}
          <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will permanently delete your account and all associated data. 
                  This action cannot be undone. Please enter your password to confirm.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <form onSubmit={handleSubmit(handleDeleteConfirm)} className="space-y-4">
                <div className="space-y-2">
                  <TextInput
                    label="Confirm Password"
                    type="password"
                    placeholder="Enter your password"
                    error={errors.password?.message}
                    {...register("password")}
                    required
                  />
                </div>
                <AlertDialogFooter>
                  <AlertDialogCancel
                    type="button"
                    onClick={() => {
                      setDeleteDialogOpen(false)
                      reset()
                    }}
                  >
                    Cancel
                  </AlertDialogCancel>
                  <AlertDialogAction
                    type="submit"
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  >
                    Delete Account
                  </AlertDialogAction>
                </AlertDialogFooter>
              </form>
            </AlertDialogContent>
          </AlertDialog>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <ThemedButton
                variant="destructive"
                className="w-full sm:w-auto"
                onClick={handleDeleteClick}
                leftIcon={Trash2}
              >
                Delete Account
              </ThemedButton>
            </AlertDialogTrigger>
          </AlertDialog>
        </CardContent>
      </Card>
    </div>
  )
}


