"use client"

import * as React from "react"
import { useForm, useFieldArray } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { studentProfileSchema, type StudentProfileInput } from "@/lib/validations/profile"
import { TextInput } from "@/components/custom"
import { NumberInput } from "@/components/custom"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { ThemedButton } from "@/components/custom"
import { FileUpload } from "./file-upload"
import { SkillsCombobox } from "./skills-combobox"
import { DepartmentCombobox } from "./department-combobox"
import { useUpdateStudentProfile, useUploadFile } from "@/lib/api/hooks/profile"
import { X, Plus, GraduationCap, Award, Briefcase, Link as LinkIcon } from "lucide-react"
import { cn } from "@/lib/utils"

interface StudentProfileFormProps {
  initialData?: Partial<StudentProfileInput>
  onSuccess?: () => void
}

export function StudentProfileForm({ initialData, onSuccess }: StudentProfileFormProps) {
  const updateProfile = useUpdateStudentProfile()
  const uploadFile = useUploadFile()

  type FormData = {
    department: string
    graduationYear: number | null
    gpa: number | null
    bio: string | null
    skills: string[]
    portfolioLinks: string[]
    resumeUrl: string | null
    profilePictureUrl: string | null
  }

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(studentProfileSchema) as any, // Type assertion needed due to nullable fields
    defaultValues: {
      department: initialData?.department || "",
      graduationYear: initialData?.graduationYear || null,
      gpa: initialData?.gpa || null,
      bio: initialData?.bio || null,
      skills: initialData?.skills || [],
      portfolioLinks: (initialData?.portfolioLinks || []) as string[],
      resumeUrl: initialData?.resumeUrl || null,
      profilePictureUrl: initialData?.profilePictureUrl || null,
    },
  })

  const { fields: portfolioFields, append: appendPortfolio, remove: removePortfolio } = useFieldArray({
    control: control as any, // Type assertion needed for useFieldArray
    name: "portfolioLinks",
  })

  const handleFileUpload = async (file: File, type: "profile-picture" | "resume") => {
    const result = await uploadFile.mutateAsync({ file, type })
    if (type === "profile-picture") {
      setValue("profilePictureUrl", result.url)
    } else {
      setValue("resumeUrl", result.url)
    }
    return result.url
  }

  const onSubmit = async (data: FormData) => {
    // Convert FormData to StudentProfileInput
    const profileData: StudentProfileInput = {
      department: data.department,
      graduationYear: data.graduationYear || null,
      gpa: data.gpa || null,
      bio: data.bio || null,
      skills: data.skills || [],
      portfolioLinks: data.portfolioLinks || [],
      resumeUrl: data.resumeUrl || null,
      profilePictureUrl: data.profilePictureUrl || null,
    }
    updateProfile.mutate(profileData, {
      onSuccess: () => {
        onSuccess?.()
      },
    })
  }

  const [newPortfolioLink, setNewPortfolioLink] = React.useState("")

  const handleAddPortfolioLink = () => {
    if (newPortfolioLink.trim()) {
      appendPortfolio(newPortfolioLink.trim())
      setNewPortfolioLink("")
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Basic Information */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Basic Information</h3>

        <DepartmentCombobox
          value={watch("department") || ""}
          onValueChange={(value) => setValue("department", value, { shouldValidate: true })}
          error={errors.department?.message}
          label="Department *"
          placeholder="Select your department"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="graduationYear" className={errors.graduationYear ? "text-destructive" : ""}>
              Graduation Year
            </Label>
            <TextInput
              id="graduationYear"
              type="number"
              placeholder="e.g., 2025"
              min={1900}
              max={2100}
              value={watch("graduationYear") || ""}
              onChange={(e) => {
                const value = e.target.value ? parseInt(e.target.value) : null
                setValue("graduationYear", value, { shouldValidate: true })
              }}
              error={errors.graduationYear?.message}
            />
          </div>

          <div className="space-y-2">
            <NumberInput
              label="GPA"
              placeholder="e.g., 3.5"
              min={0}
              max={4}
              allowDecimals
              value={watch("gpa") || ""}
              onChange={(value) => setValue("gpa", value, { shouldValidate: true })}
              error={errors.gpa?.message}
              helperText="Out of 4.0"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="bio">Bio</Label>
          <Textarea
            id="bio"
            placeholder="Tell us about yourself..."
            rows={4}
            {...register("bio")}
            className={errors.bio ? "border-destructive" : ""}
          />
          {errors.bio && (
            <p className="text-sm text-destructive">{errors.bio.message}</p>
          )}
          <p className="text-xs text-muted-foreground">
            {watch("bio")?.length || 0} / 1000 characters
          </p>
        </div>
      </div>

      {/* Profile Picture */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Profile Picture</h3>
        <FileUpload
          value={watch("profilePictureUrl") || null}
          onChange={(url) => setValue("profilePictureUrl", url, { shouldValidate: true })}
          onUpload={(file) => handleFileUpload(file, "profile-picture")}
          type="profile-picture"
          accept="image/jpeg,image/jpg,image/png,image/webp"
          error={errors.profilePictureUrl?.message}
        />
      </div>

      {/* Resume */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Resume</h3>
        <FileUpload
          value={watch("resumeUrl") || null}
          onChange={(url) => setValue("resumeUrl", url, { shouldValidate: true })}
          onUpload={(file) => handleFileUpload(file, "resume")}
          type="resume"
          accept="application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          error={errors.resumeUrl?.message}
        />
      </div>

      {/* Skills */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Skills</h3>
        <SkillsCombobox
          selectedSkills={watch("skills") || []}
          onSkillsChange={(skills) => setValue("skills", skills, { shouldValidate: true })}
          error={errors.skills?.message}
          label="Select or add skills"
        />
      </div>

      {/* Portfolio Links */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Portfolio Links</h3>
        <div className="space-y-2">
          <div className="flex gap-2">
            <TextInput
              type="url"
              placeholder="https://yourportfolio.com"
              value={newPortfolioLink}
              onChange={(e) => setNewPortfolioLink(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault()
                  handleAddPortfolioLink()
                }
              }}
              leftIcon={LinkIcon}
              className="flex-1"
            />
            <ThemedButton
              type="button"
              onClick={handleAddPortfolioLink}
              leftIcon={Plus}
              disabled={!newPortfolioLink.trim() || portfolioFields.length >= 10}
            >
              Add
            </ThemedButton>
          </div>

          {portfolioFields.length > 0 && (
            <div className="space-y-2">
              {portfolioFields.map((field, index) => (
                <div key={field.id} className="flex items-center gap-2">
                  <TextInput
                    type="url"
                    value={watch(`portfolioLinks.${index}`)}
                    onChange={(e) => {
                      setValue(`portfolioLinks.${index}`, e.target.value, {
                        shouldValidate: true,
                      })
                    }}
                    className="flex-1"
                  />
                  <ThemedButton
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removePortfolio(index)}
                  >
                    <X className="h-4 w-4" />
                  </ThemedButton>
                </div>
              ))}
            </div>
          )}

          {errors.portfolioLinks && (
            <p className="text-sm text-destructive">{errors.portfolioLinks.message}</p>
          )}
          <p className="text-xs text-muted-foreground">
            {portfolioFields.length} / 10 links
          </p>
        </div>
      </div>

      {/* Submit Button */}
      <div className="flex justify-end gap-4">
        <ThemedButton
          type="submit"
          width="full"
          loading={updateProfile.isPending || uploadFile.isPending}
          disabled={updateProfile.isPending || uploadFile.isPending}
        >
          Save Profile
        </ThemedButton>
      </div>
    </form>
  )
}

