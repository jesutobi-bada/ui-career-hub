"use client"

import * as React from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { TextInput } from "@/components/custom"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { ThemedButton } from "@/components/custom"
import { useAdminDepartments, useCreateDepartment, useUpdateDepartment } from "@/lib/api/hooks/admin"
import { Building2, Plus, Edit, Trash2, Check, X } from "lucide-react"
import { Switch } from "@/components/ui/switch"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

const departmentSchema = z.object({
  name: z.string().min(1, "Department name is required").max(100),
  code: z.string().min(1, "Department code is required").max(10).toUpperCase(),
  description: z.string().max(500).optional().nullable(),
  isActive: z.boolean().default(true),
})

type DepartmentFormData = z.infer<typeof departmentSchema>

export function DepartmentsManagement() {
  const { data: departmentsData, isLoading, refetch } = useAdminDepartments(true)
  const createDepartment = useCreateDepartment()
  const [editingId, setEditingId] = React.useState<string | null>(null)
  const [isCreating, setIsCreating] = React.useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = React.useState(false)
  const [departmentToDelete, setDepartmentToDelete] = React.useState<{ id: string; name: string } | null>(null)

  const departments = departmentsData?.departments || []

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<DepartmentFormData>({
    resolver: zodResolver(departmentSchema),
    defaultValues: {
      name: "",
      code: "",
      description: "",
      isActive: true,
    },
  })

  const handleCreate = async (data: DepartmentFormData) => {
    createDepartment.mutate(data, {
      onSuccess: () => {
        reset()
        setIsCreating(false)
        refetch()
      },
    })
  }

  const handleEdit = (dept: any) => {
    setValue("name", dept.name)
    setValue("code", dept.code)
    setValue("description", dept.description || "")
    setValue("isActive", dept.isActive)
    setEditingId(dept.id)
    setIsCreating(false)
  }

  // Always call hooks unconditionally - use a placeholder ID when not editing
  const updateDepartment = useUpdateDepartment(editingId || "")

  const handleUpdate = async (data: DepartmentFormData) => {
    if (!editingId) return
    updateDepartment.mutate(data, {
      onSuccess: () => {
        reset()
        setEditingId(null)
        refetch()
      },
    })
  }

  const handleDeleteClick = (dept: { id: string; name: string }) => {
    setDepartmentToDelete(dept)
    setDeleteDialogOpen(true)
  }

  const handleDeleteConfirm = async () => {
    if (!departmentToDelete) return
    
    const response = await fetch(`/api/admin/departments/${departmentToDelete.id}`, {
      method: "DELETE",
    })
    if (response.ok) {
      refetch()
      setDeleteDialogOpen(false)
      setDepartmentToDelete(null)
    }
  }

  if (isLoading) {
    return <div>Loading departments...</div>
  }

  return (
    <div className="space-y-3 sm:space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg sm:text-xl">Departments</CardTitle>
          <CardDescription className="text-xs sm:text-sm">
            Manage departments available for student profiles
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ThemedButton
            onClick={() => {
              setIsCreating(true)
              setEditingId(null)
              reset()
            }}
            leftIcon={Plus}
            className="w-full sm:w-auto"
          >
            Add Department
          </ThemedButton>
        </CardContent>
      </Card>

      {(isCreating || editingId) && (
        <Card>
          <CardHeader>
            <CardTitle>
              {editingId ? "Edit Department" : "Create New Department"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={handleSubmit(editingId ? handleUpdate : handleCreate)}
              className="space-y-3 sm:space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div className="space-y-2">
                  <TextInput
                    label="Department Name"
                    placeholder="e.g., Computer Science"
                    error={errors.name?.message}
                    {...register("name")}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <TextInput
                    label="Department Code"
                    placeholder="e.g., CS"
                    error={errors.code?.message}
                    {...register("code", {
                      onChange: (e) => {
                        setValue("code", e.target.value.toUpperCase())
                      },
                    })}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description (Optional)</Label>
                <Textarea
                  id="description"
                  placeholder="Brief description of the department..."
                  rows={3}
                  {...register("description")}
                />
              </div>

              <div className="flex items-center gap-2">
                <Switch
                  id="isActive"
                  checked={watch("isActive")}
                  onCheckedChange={(checked) => setValue("isActive", checked)}
                />
                <Label htmlFor="isActive">Active</Label>
              </div>

              <div className="flex flex-col-reverse sm:flex-row gap-2 sm:gap-2">
                <ThemedButton
                  type="submit"
                  loading={createDepartment.isPending}
                  className="w-full sm:w-auto"
                >
                  {editingId ? "Update" : "Create"} Department
                </ThemedButton>
                <ThemedButton
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setIsCreating(false)
                    setEditingId(null)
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

      <Card>
        <CardHeader>
          <CardTitle>All Departments</CardTitle>
        </CardHeader>
        <CardContent>
          {departments.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              No departments found. Create your first department above.
            </p>
          ) : (
            <div className="space-y-2">
              {departments.map((dept) => (
                <div
                  key={dept.id}
                  className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-2 p-2.5 sm:p-4 border rounded-lg"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Building2 className="h-4 w-4 text-muted-foreground shrink-0" />
                      <span className="font-semibold text-sm sm:text-base break-words">{dept.name}</span>
                      <span className="text-xs sm:text-sm text-muted-foreground shrink-0">
                        ({dept.code})
                      </span>
                      {!dept.isActive && (
                        <span className="text-xs text-muted-foreground shrink-0">
                          (Inactive)
                        </span>
                      )}
                    </div>
                    {dept.description && (
                      <p className="text-xs sm:text-sm text-muted-foreground mt-1 break-words">
                        {dept.description}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <ThemedButton
                      variant="ghost"
                      size="icon"
                      onClick={() => handleEdit(dept)}
                      className="h-8 w-8 sm:h-9 sm:w-9"
                    >
                      <Edit className="h-4 w-4" />
                    </ThemedButton>
                    <ThemedButton
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDeleteClick({ id: dept.id, name: dept.name })}
                      className="h-8 w-8 sm:h-9 sm:w-9"
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </ThemedButton>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Department</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete the department &quot;{departmentToDelete?.name}&quot;? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

