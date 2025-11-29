"use client"

import * as React from "react"
import { useSession } from "next-auth/react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ThemedButton } from "@/components/custom"
import { useUsers, useUpdateUser, useAdmins, useUpdateAdmin, useCreateAdmin } from "@/lib/api/hooks/admin"
import { GraduationCap, Briefcase, Shield, Plus } from "lucide-react"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"

export function UsersManagement() {
  const { data: session } = useSession()
  const isSuperAdmin = session?.user?.role === "super-admin"
  
  const [activeTab, setActiveTab] = React.useState<"all" | "students" | "alumni" | "admins">("all")

  const { data: allUsersData, isLoading: isLoadingAll, refetch: refetchAll } = useUsers()
  const { data: studentsData, isLoading: isLoadingStudents, refetch: refetchStudents } = useUsers("student")
  const { data: alumniData, isLoading: isLoadingAlumni, refetch: refetchAlumni } = useUsers("alumni")
  const { data: adminsData, isLoading: isLoadingAdmins, refetch: refetchAdmins } = useAdmins()

  const createAdmin = useCreateAdmin()
  const [isCreatingAdmin, setIsCreatingAdmin] = React.useState(false)

  const adminSchema = z.object({
    email: z.string().email("Invalid email address"),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
        "Password must contain at least one uppercase letter, one lowercase letter, and one number"
      ),
    firstName: z.string().min(1, "First name is required").max(50),
    lastName: z.string().min(1, "Last name is required").max(50),
  })

  type AdminFormData = z.infer<typeof adminSchema>

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AdminFormData>({
    resolver: zodResolver(adminSchema),
    defaultValues: {
      email: "",
      password: "",
      firstName: "",
      lastName: "",
    },
  })

  // Create mutation hooks for each admin (we'll create them dynamically)
  const handleToggleActive = React.useCallback(async (userId: string, currentStatus: boolean, isAdmin: boolean = false) => {
    if (isAdmin) {
      // For admins, we need to use the admin update endpoint
      try {
        const response = await fetch(`/api/admin/admins/${userId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ isActive: !currentStatus }),
        })
        if (response.ok) {
          refetchAdmins()
        }
      } catch (error) {
        console.error("Failed to update admin:", error)
      }
    } else {
      // For regular users
      try {
        const response = await fetch(`/api/admin/users/${userId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ isActive: !currentStatus }),
        })
        if (response.ok) {
          refetchAll()
          refetchStudents()
          refetchAlumni()
        }
      } catch (error) {
        console.error("Failed to update user:", error)
      }
    }
  }, [refetchAll, refetchStudents, refetchAlumni, refetchAdmins])

  const handleCreateAdmin = async (data: AdminFormData) => {
    createAdmin.mutate(data, {
      onSuccess: () => {
        reset()
        setIsCreatingAdmin(false)
        refetchAdmins()
      },
    })
  }

  const renderUsersList = (users: any[] | undefined, isLoading: boolean, isAdminList: boolean = false) => {
    if (isLoading) {
      return (
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-20 w-full" />
          ))}
        </div>
      )
    }

    if (!users || users.length === 0) {
      return (
        <p className="text-center text-muted-foreground py-8">
          No users found.
        </p>
      )
    }

    return (
      <div className="space-y-2 sm:space-y-2">
        {users.map((user) => (
          <div
            key={user.id}
            className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-4 p-2.5 sm:p-4 border rounded-lg hover:bg-accent/50 transition-colors"
          >
            <div className="flex-1 min-w-0 w-full">
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mb-1">
                  <span className="font-semibold text-sm sm:text-base break-words">
                    {user.firstName} {user.lastName}
                  </span>
                  <Badge variant={
                    user.role === "student" ? "default" : 
                    user.role === "alumni" ? "secondary" :
                    user.role === "admin" ? "outline" : "default"
                  } className="text-xs shrink-0">
                    {user.role === "student" ? (
                      <>
                        <GraduationCap className="h-3 w-3 mr-1" />
                        Student
                      </>
                    ) : user.role === "alumni" ? (
                      <>
                        <Briefcase className="h-3 w-3 mr-1" />
                        Alumni
                      </>
                    ) : (
                      <>
                        <Shield className="h-3 w-3 mr-1" />
                        {user.role === "super-admin" ? "Super Admin" : "Admin"}
                      </>
                    )}
                  </Badge>
                  {user.isActive === false && (
                    <Badge variant="destructive" className="text-xs shrink-0">
                      Inactive
                    </Badge>
                  )}
                  {!user.emailVerified && (
                    <Badge variant="outline" className="text-xs shrink-0">
                      Unverified
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-muted-foreground break-all">{user.email}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto pt-1 sm:pt-0 border-t sm:border-t-0 sm:pl-2">
              {/* Deactivation Toggle */}
              <div className="flex items-center gap-2">
                <Switch
                  id={`active-${user.id}`}
                  checked={user.isActive !== false}
                  onCheckedChange={() => handleToggleActive(user.id, user.isActive !== false, isAdminList)}
                  disabled={isAdminList && user.role === "super-admin"}
                />
                <Label htmlFor={`active-${user.id}`} className="text-xs text-muted-foreground whitespace-nowrap">
                  {user.isActive !== false ? "Active" : "Inactive"}
                </Label>
              </div>
            </div>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-3 sm:space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg sm:text-xl">Users</CardTitle>
          <CardDescription className="text-xs sm:text-sm">
            Manage students and alumni accounts
          </CardDescription>
        </CardHeader>
      </Card>

      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="space-y-6">
        <ScrollArea className="w-full whitespace-nowrap">
          <div className="flex w-max space-x-1">
            <TabsList className="inline-flex w-max">
              <TabsTrigger value="all" className="text-xs sm:text-sm whitespace-nowrap">All Users</TabsTrigger>
              <TabsTrigger value="students" className="text-xs sm:text-sm whitespace-nowrap">
                <GraduationCap className="h-4 w-4 mr-2" />
                Students
              </TabsTrigger>
              <TabsTrigger value="alumni" className="text-xs sm:text-sm whitespace-nowrap">
                <Briefcase className="h-4 w-4 mr-2" />
                Alumni
              </TabsTrigger>
              {isSuperAdmin && (
                <TabsTrigger value="admins" className="text-xs sm:text-sm whitespace-nowrap">
                  <Shield className="h-4 w-4 mr-2" />
                  Admins
                </TabsTrigger>
              )}
            </TabsList>
          </div>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>

        <TabsContent value="all">
          <Card>
            <CardHeader>
              <CardTitle>All Users</CardTitle>
            </CardHeader>
            <CardContent>
              {renderUsersList(allUsersData?.users, isLoadingAll)}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="students">
          <Card>
            <CardHeader>
              <CardTitle>Students</CardTitle>
            </CardHeader>
            <CardContent>
              {renderUsersList(studentsData?.users, isLoadingStudents)}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="alumni">
          <Card>
            <CardHeader>
              <CardTitle>Alumni</CardTitle>
            </CardHeader>
            <CardContent>
              {renderUsersList(alumniData?.users, isLoadingAlumni)}
            </CardContent>
          </Card>
        </TabsContent>

        {isSuperAdmin && (
          <TabsContent value="admins">
            <Card>
              <CardHeader>
                <CardTitle>Admins</CardTitle>
                <CardDescription>
                  Manage admin accounts. New admins will be required to change their password on first login.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ThemedButton
                  onClick={() => setIsCreatingAdmin(true)}
                  leftIcon={Plus}
                  className="mb-4 sm:mb-6 w-full sm:w-auto"
                >
                  Create Admin
                </ThemedButton>

                {isCreatingAdmin && (
                  <Card className="mb-6">
                    <CardHeader>
                      <CardTitle>Create New Admin</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <form onSubmit={handleSubmit(handleCreateAdmin)} className="space-y-3 sm:space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                          <TextInput
                            label="First Name"
                            placeholder="John"
                            error={errors.firstName?.message}
                            {...register("firstName")}
                            required
                          />
                          <TextInput
                            label="Last Name"
                            placeholder="Doe"
                            error={errors.lastName?.message}
                            {...register("lastName")}
                            required
                          />
                        </div>
                        <TextInput
                          label="Email"
                          type="email"
                          placeholder="admin@example.com"
                          error={errors.email?.message}
                          {...register("email")}
                          required
                        />
                        <TextInput
                          label="Password"
                          type="password"
                          placeholder="Enter temporary password"
                          error={errors.password?.message}
                          {...register("password")}
                          required
                        />
                        <div className="flex flex-col-reverse sm:flex-row gap-2 sm:gap-2">
                          <ThemedButton
                            type="submit"
                            loading={createAdmin.isPending}
                            className="w-full sm:w-auto"
                          >
                            Create Admin
                          </ThemedButton>
                          <ThemedButton
                            type="button"
                            variant="outline"
                            onClick={() => {
                              setIsCreatingAdmin(false)
                              reset()
                            }}
                            className="w-full sm:w-auto"
                          >
                            Cancel
                          </ThemedButton>
                        </div>
                      </form>
                    </CardContent>
                  </Card>
                )}

                {renderUsersList(adminsData?.admins, isLoadingAdmins, true)}
              </CardContent>
            </Card>
          </TabsContent>
        )}
      </Tabs>
    </div>
  )
}

