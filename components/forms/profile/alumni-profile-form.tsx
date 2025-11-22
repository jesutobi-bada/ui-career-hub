"use client"

import * as React from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { alumniProfileSchema, type AlumniProfileInput } from "@/lib/validations/profile"
import { TextInput } from "@/components/custom"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { ThemedButton } from "@/components/custom"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { FileUpload } from "./file-upload"
import { useUpdateAlumniProfile, useUploadFile } from "@/lib/api/hooks/profile"
import { Building2, Briefcase, Globe, User, Users } from "lucide-react"

interface AlumniProfileFormProps {
  initialData?: Partial<AlumniProfileInput>
  onSuccess?: () => void
}

export function AlumniProfileForm({ initialData, onSuccess }: AlumniProfileFormProps) {
  const updateProfile = useUpdateAlumniProfile()
  const uploadFile = useUploadFile()

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<AlumniProfileInput>({
    resolver: zodResolver(alumniProfileSchema),
    defaultValues: {
      type: (initialData?.type as "individual" | "organization") || "individual",
      companyName: initialData?.companyName || null,
      companyLogoUrl: initialData?.companyLogoUrl || null,
      position: initialData?.position || null,
      bio: initialData?.bio || null,
      website: initialData?.website || null,
      profilePictureUrl: initialData?.profilePictureUrl || null,
    },
  })

  const profileType = watch("type")
  const isOrganization = profileType === "organization"

  const handleFileUpload = async (file: File, type: "profile-picture" | "company-logo") => {
    const result = await uploadFile.mutateAsync({ file, type })
    if (type === "profile-picture") {
      setValue("profilePictureUrl", result.url)
    } else {
      setValue("companyLogoUrl", result.url)
    }
    return result.url
  }

  const onSubmit = async (data: AlumniProfileInput) => {
    updateProfile.mutate(data, {
      onSuccess: () => {
        onSuccess?.()
      },
    })
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Profile Type Selection */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Profile Type</h3>
        <div className="space-y-2">
          <Label htmlFor="type">I am posting jobs as:</Label>
          <Select
            value={profileType}
            onValueChange={(value) => {
              setValue("type", value as "individual" | "organization", { shouldValidate: true })
              // Clear company name if switching to individual
              if (value === "individual") {
                setValue("companyName", null, { shouldValidate: true })
              }
            }}
          >
            <SelectTrigger id="type" className="w-full">
              <SelectValue placeholder="Select profile type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="individual">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4" />
                  <span>Individual</span>
                </div>
              </SelectItem>
              <SelectItem value="organization">
                <div className="flex items-center gap-2">
                  <Building2 className="h-4 w-4" />
                  <span>Organization</span>
                </div>
              </SelectItem>
            </SelectContent>
          </Select>
          {errors.type && <p className="text-sm text-destructive">{errors.type.message}</p>}
          <p className="text-xs text-muted-foreground">
            {isOrganization
              ? "You represent an organization or company"
              : "You are posting jobs as an individual"}
          </p>
        </div>
      </div>

      {/* Organization/Company Information */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">
          {isOrganization ? "Organization Information" : "Professional Information"}
        </h3>

        {isOrganization && (
          <div className="space-y-2">
            <TextInput
              label="Organization Name"
              placeholder="e.g., Tech Solutions Inc."
              leftIcon={Building2}
              error={errors.companyName?.message}
              {...register("companyName")}
              required
            />
          </div>
        )}

        <div className="space-y-2">
          <TextInput
            label="Position/Title"
            placeholder={isOrganization ? "e.g., HR Manager" : "e.g., Senior Software Engineer"}
            leftIcon={Briefcase}
            error={errors.position?.message}
            {...register("position")}
            required
          />
        </div>

        <div className="space-y-2">
          <TextInput
            label="Website"
            type="url"
            placeholder={isOrganization ? "https://company.com" : "https://yourwebsite.com"}
            leftIcon={Globe}
            error={errors.website?.message}
            {...register("website")}
          />
          <p className="text-xs text-muted-foreground">Optional but recommended</p>
        </div>
      </div>

      {/* Profile Picture (only for individual type) */}
      {!isOrganization && (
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
      )}

      {/* Organization Logo (only for organization type) */}
      {isOrganization && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Organization Logo</h3>
          <FileUpload
            value={watch("companyLogoUrl") || null}
            onChange={(url) => setValue("companyLogoUrl", url, { shouldValidate: true })}
            onUpload={(file) => handleFileUpload(file, "company-logo")}
            type="company-logo"
            accept="image/jpeg,image/jpg,image/png,image/webp,image/svg+xml"
            error={errors.companyLogoUrl?.message}
          />
          <p className="text-xs text-muted-foreground">Optional but recommended for organizations</p>
        </div>
      )}

      {/* Bio */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Bio</h3>
        <div className="space-y-2">
          <Label htmlFor="bio">
            About {isOrganization ? "Your Organization" : "You"}
          </Label>
          <Textarea
            id="bio"
            placeholder={
              isOrganization
                ? "Tell us about your organization, its mission, and what makes it unique..."
                : "Tell us about yourself, your professional background, and what you're looking for..."
            }
            rows={4}
            {...register("bio")}
            className={errors.bio ? "border-destructive" : ""}
            required
          />
          {errors.bio && (
            <p className="text-sm text-destructive">{errors.bio.message}</p>
          )}
          <p className="text-xs text-muted-foreground">
            {watch("bio")?.length || 0} / 1000 characters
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

