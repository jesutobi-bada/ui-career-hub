"use client"

import * as React from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { TextInput } from "@/components/custom"
import { Label } from "@/components/ui/label"
import { ThemedButton } from "@/components/custom"
import { useAdminSkills, useCreateSkill, useUpdateSkill, useDeleteSkill } from "@/lib/api/hooks/admin"
import { Award, Plus, Edit, Trash2 } from "lucide-react"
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

const skillSchema = z.object({
  name: z.string().min(1, "Skill name is required").max(50).toLowerCase(),
  category: z.string().max(50).optional().nullable(),
  isActive: z.boolean().default(true),
})

type SkillFormData = z.infer<typeof skillSchema>

export function SkillsManagement() {
  const { data: skillsData, isLoading, refetch } = useAdminSkills("", 100)
  const createSkill = useCreateSkill()
  const [editingId, setEditingId] = React.useState<string | null>(null)
  const [isCreating, setIsCreating] = React.useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = React.useState(false)
  const [skillToDelete, setSkillToDelete] = React.useState<{ id: string; name: string } | null>(null)

  const skills = skillsData?.skills || []

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<SkillFormData>({
    resolver: zodResolver(skillSchema),
    defaultValues: {
      name: "",
      category: "",
      isActive: true,
    },
  })

  // Always call hooks unconditionally - use a placeholder ID when not editing
  // The mutation will only be used when editingId is set
  const updateSkill = useUpdateSkill(editingId || "placeholder")

  const handleCreate = async (data: SkillFormData) => {
    createSkill.mutate(data, {
      onSuccess: () => {
        reset()
        setIsCreating(false)
        refetch()
      },
    })
  }

  const handleEdit = (skill: any) => {
    setValue("name", skill.name)
    setValue("category", skill.category || "")
    setValue("isActive", skill.isActive)
    setEditingId(skill.id)
    setIsCreating(false)
  }

  const handleUpdate = async (data: SkillFormData) => {
    if (!editingId) return
    updateSkill.mutate(data, {
      onSuccess: () => {
        reset()
        setEditingId(null)
        refetch()
      },
    })
  }

  const handleDeleteClick = (skill: { id: string; name: string }) => {
    setSkillToDelete(skill)
    setDeleteDialogOpen(true)
  }

  const handleDeleteConfirm = async () => {
    if (!skillToDelete) return
    
    const response = await fetch(`/api/admin/skills/${skillToDelete.id}`, {
      method: "DELETE",
    })
    if (response.ok) {
      refetch()
      setDeleteDialogOpen(false)
      setSkillToDelete(null)
    }
  }

  if (isLoading) {
    return <div>Loading skills...</div>
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Skills</CardTitle>
          <CardDescription>
            Manage skills available for student profiles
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
          >
            Add Skill
          </ThemedButton>
        </CardContent>
      </Card>

      {(isCreating || editingId) && (
        <Card>
          <CardHeader>
            <CardTitle>{editingId ? "Edit Skill" : "Create New Skill"}</CardTitle>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={handleSubmit(editingId ? handleUpdate : handleCreate)}
              className="space-y-4"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <TextInput
                    label="Skill Name"
                    placeholder="e.g., javascript"
                    error={errors.name?.message}
                    {...register("name", {
                      onChange: (e) => {
                        setValue("name", e.target.value.toLowerCase())
                      },
                    })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <TextInput
                    label="Category (Optional)"
                    placeholder="e.g., Programming"
                    error={errors.category?.message}
                    {...register("category")}
                  />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Switch
                  id="isActive"
                  checked={watch("isActive")}
                  onCheckedChange={(checked) => setValue("isActive", checked)}
                />
                <Label htmlFor="isActive">Active</Label>
              </div>

              <div className="flex gap-2">
                <ThemedButton
                  type="submit"
                  loading={createSkill.isPending || (editingId ? updateSkill.isPending : false)}
                >
                  {editingId ? "Update" : "Create"} Skill
                </ThemedButton>
                <ThemedButton
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setIsCreating(false)
                    setEditingId(null)
                    reset()
                  }}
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
          <CardTitle>All Skills</CardTitle>
        </CardHeader>
        <CardContent>
          {skills.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              No skills found. Create your first skill above.
            </p>
          ) : (
            <div className="space-y-2">
              {skills.map((skill) => (
                <div
                  key={skill.id}
                  className="flex items-center justify-between p-4 border rounded-lg"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <Award className="h-4 w-4 text-muted-foreground" />
                      <span className="font-semibold capitalize">{skill.name}</span>
                      {skill.category && (
                        <span className="text-sm text-muted-foreground">
                          ({skill.category})
                        </span>
                      )}
                      {!skill.isActive && (
                        <span className="text-xs text-muted-foreground">
                          (Inactive)
                        </span>
                      )}
                      {skill.usageCount > 0 && (
                        <span className="text-xs text-muted-foreground">
                          • {skill.usageCount} use{skill.usageCount !== 1 ? "s" : ""}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <ThemedButton
                      variant="ghost"
                      size="icon"
                      onClick={() => handleEdit(skill)}
                    >
                      <Edit className="h-4 w-4" />
                    </ThemedButton>
                    <ThemedButton
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDeleteClick({ id: skill.id, name: skill.name })}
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
            <AlertDialogTitle>Delete Skill</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete the skill &quot;{skillToDelete?.name}&quot;? This action cannot be undone.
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

