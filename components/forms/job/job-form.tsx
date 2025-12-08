"use client"

import * as React from "react"
import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { jobSchema, type JobInput } from "@/lib/validations/job"
import { TextInput } from "@/components/custom"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { ThemedButton } from "@/components/custom"
import { SkillsCombobox } from "../profile/skills-combobox"
import { useDepartments } from "@/lib/api/hooks/public"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Button } from "@/components/ui/button"
import { CalendarIcon } from "lucide-react"
import { cn } from "@/lib/utils"

interface JobFormProps {
  initialData?: Partial<JobInput>
  onSubmit: (data: JobInput) => void | Promise<void>
  onCancel?: () => void
  isLoading?: boolean
  mode?: "create" | "edit"
}

export function JobForm({
  initialData,
  onSubmit,
  onCancel,
  isLoading = false,
  mode = "create",
}: JobFormProps) {
  const { data: departmentsData } = useDepartments()
  const departments = departmentsData?.departments || []

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    trigger,
    formState: { errors },
  } = useForm<JobInput>({
    resolver: zodResolver(jobSchema),
    defaultValues: {
      title: initialData?.title || "",
      description: initialData?.description || "",
      requirements: initialData?.requirements || "",
      jobType: initialData?.jobType || "full-time",
      location: initialData?.location || "remote",
      locationDetails: initialData?.locationDetails || null,
      salaryMin: initialData?.salaryMin || null,
      salaryMax: initialData?.salaryMax || null,
      currency: initialData?.currency || "NGN",
      deadline: initialData?.deadline ? new Date(initialData.deadline) : null,
      status: initialData?.status || "draft",
      skills: initialData?.skills || [],
      department: initialData?.department || null,
    },
  })

  const deadline = watch("deadline")

  const handleDeadlineSelect = (date: Date | undefined) => {
    setValue("deadline", date ? new Date(date) : null, { shouldValidate: true })
  }

  const formatDate = (date: Date | null) => {
    if (!date) return "Pick a date"
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    })
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 sm:space-y-6">
      {/* Basic Information */}
      <div className="space-y-3 sm:space-y-4">
        <h3 className="text-base sm:text-lg font-semibold">Basic Information</h3>

        <div className="space-y-2">
          <Label htmlFor="title" className={errors.title ? "text-destructive" : ""}>
            Job Title <span className="text-destructive">*</span>
          </Label>
          <TextInput
            id="title"
            placeholder="e.g., Senior Software Engineer"
            error={errors.title?.message}
            {...register("title")}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="description" className={errors.description ? "text-destructive" : ""}>
            Job Description <span className="text-destructive">*</span>
          </Label>
          <Textarea
            id="description"
            placeholder="Describe the role, responsibilities, and what makes this opportunity unique..."
            className={cn(errors.description && "border-destructive")}
            rows={6}
            {...register("description")}
          />
          {errors.description && (
            <p className="text-sm text-destructive">{errors.description.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="requirements" className={errors.requirements ? "text-destructive" : ""}>
            Requirements <span className="text-destructive">*</span>
          </Label>
          <Textarea
            id="requirements"
            placeholder="List the required qualifications, experience, and skills..."
            className={cn(errors.requirements && "border-destructive")}
            rows={6}
            {...register("requirements")}
          />
          {errors.requirements && (
            <p className="text-sm text-destructive">{errors.requirements.message}</p>
          )}
        </div>
      </div>

      {/* Job Details */}
      <div className="space-y-3 sm:space-y-4">
        <h3 className="text-base sm:text-lg font-semibold">Job Details</h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          <div className="space-y-2">
            <Label htmlFor="jobType" className={errors.jobType ? "text-destructive" : ""}>
              Job Type <span className="text-destructive">*</span>
            </Label>
            <Controller
              name="jobType"
              control={control}
              render={({ field }) => (
                <Select onValueChange={field.onChange} value={field.value}>
                  <SelectTrigger id="jobType" className={cn("w-full", errors.jobType && "border-destructive")}>
                    <SelectValue placeholder="Select job type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="full-time">Full-time</SelectItem>
                    <SelectItem value="part-time">Part-time</SelectItem>
                    <SelectItem value="internship">Internship</SelectItem>
                    <SelectItem value="contract">Contract</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
            {errors.jobType && (
              <p className="text-sm text-destructive">{errors.jobType.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="location" className={errors.location ? "text-destructive" : ""}>
              Location Type <span className="text-destructive">*</span>
            </Label>
            <Controller
              name="location"
              control={control}
              render={({ field }) => (
                <Select onValueChange={field.onChange} value={field.value}>
                  <SelectTrigger id="location" className={cn(errors.location && "border-destructive")}>
                    <SelectValue placeholder="Select location" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="remote">Remote</SelectItem>
                    <SelectItem value="on-site">On-site</SelectItem>
                    <SelectItem value="hybrid">Hybrid</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
            {errors.location && (
              <p className="text-sm text-destructive">{errors.location.message}</p>
            )}
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="locationDetails" className={errors.locationDetails ? "text-destructive" : ""}>
            Location Details <span className="text-muted-foreground text-xs">(Optional)</span>
          </Label>
          <TextInput
            id="locationDetails"
            placeholder="e.g., Lagos, Nigeria or Eastern Time Zone"
            error={errors.locationDetails?.message}
            {...register("locationDetails")}
          />
        </div>
      </div>

      {/* Compensation */}
      <div className="space-y-3 sm:space-y-4">
        <h3 className="text-base sm:text-lg font-semibold">Compensation</h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
          <div className="space-y-2">
            <Label htmlFor="salaryMin" className={errors.salaryMin ? "text-destructive" : ""}>
              Minimum Salary <span className="text-muted-foreground text-xs">(Optional)</span>
            </Label>
            <TextInput
              id="salaryMin"
              type="number"
              placeholder="e.g., 500000"
              error={errors.salaryMin?.message}
              {...register("salaryMin", { 
                valueAsNumber: true,
                onChange: () => {
                  // Trigger validation for salaryMax when salaryMin changes
                  const salaryMin = watch("salaryMin")
                  const salaryMax = watch("salaryMax")
                  if (salaryMin !== null && salaryMin !== undefined && salaryMax !== null && salaryMax !== undefined && salaryMax < salaryMin) {
                    setValue("salaryMax", salaryMax, { shouldValidate: true })
                  } else {
                    trigger("salaryMax") // Revalidate salaryMax on change
                  }
                }
              })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="salaryMax" className={errors.salaryMax ? "text-destructive" : ""}>
              Maximum Salary <span className="text-muted-foreground text-xs">(Optional)</span>
            </Label>
            <TextInput
              id="salaryMax"
              type="number"
              placeholder="e.g., 1000000"
              error={errors.salaryMax?.message}
              {...register("salaryMax", { 
                valueAsNumber: true,
                onChange: () => {
                  // Trigger validation when salaryMax changes - revalidate on every change
                  trigger("salaryMax")
                }
              })}
            />
            {/* {errors.salaryMax && (
              <p className="text-sm font-medium text-destructive mt-1">
                {errors.salaryMax.message}
              </p>
            )} */}
          </div>

          <div className="space-y-2">
            <Label htmlFor="currency" className={errors.currency ? "text-destructive" : ""}>
              Currency
            </Label>
            <Controller
              name="currency"
              control={control}
              render={({ field }) => (
                <Select onValueChange={field.onChange} value={field.value}>
                  <SelectTrigger id="currency" className={cn("w-full", errors.currency && "border-destructive")}>
                    <SelectValue placeholder="Select currency" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="NGN">NGN (₦)</SelectItem>
                    <SelectItem value="USD">USD ($)</SelectItem>
                    <SelectItem value="EUR">EUR (€)</SelectItem>
                    <SelectItem value="GBP">GBP (£)</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
          </div>
        </div>
      </div>

      {/* Additional Information */}
      <div className="space-y-3 sm:space-y-4">
        <h3 className="text-base sm:text-lg font-semibold">Additional Information</h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          <div className="space-y-2">
            <Label htmlFor="deadline" className={errors.deadline ? "text-destructive" : ""}>
              Application Deadline <span className="text-muted-foreground text-xs">(Optional)</span>
            </Label>
            <Controller
              name="deadline"
              control={control}
              render={({ field }) => (
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !deadline && "text-muted-foreground",
                        errors.deadline && "border-destructive"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {formatDate(deadline || null)}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={deadline || undefined}
                      onSelect={handleDeadlineSelect}
                      disabled={(date) => {
                        const today = new Date()
                        today.setHours(0, 0, 0, 0)
                        return date < today
                      }}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              )}
            />
            {errors.deadline && (
              <p className="text-sm text-destructive">{errors.deadline.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="department" className={errors.department ? "text-destructive" : ""}>
              Preferred Department <span className="text-muted-foreground text-xs">(Optional)</span>
            </Label>
            <Controller
              name="department"
              control={control}
              render={({ field }) => (
                <Select
                  onValueChange={(value) => field.onChange(value === "none" ? null : value)}
                  value={field.value || "none"}
                >
                  <SelectTrigger id="department" className={cn(errors.department && "border-destructive")}>
                    <SelectValue placeholder="Select department" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None</SelectItem>
                    {departments.map((dept) => (
                      <SelectItem key={dept.id} value={dept.name}>
                        {dept.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>
        </div>

        <div className="space-y-2">
          <Controller
            name="skills"
            control={control}
            render={({ field }) => (
              <SkillsCombobox
                selectedSkills={field.value || []}
                onSkillsChange={field.onChange}
                error={errors.skills?.message}
                label="Required Skills"
              />
            )}
          />
        </div>

        {mode === "edit" && (
          <div className="space-y-2">
            <Label htmlFor="status" className={errors.status ? "text-destructive" : ""}>
              Status
            </Label>
            <Controller
              name="status"
              control={control}
              render={({ field }) => (
                <Select onValueChange={field.onChange} value={field.value}>
                  <SelectTrigger id="status" className={cn(errors.status && "border-destructive")}>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="closed">Closed</SelectItem>
                    <SelectItem value="expired">Expired</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
          </div>
        )}
      </div>

      {/* Form Actions */}
      <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-3 sm:gap-4 pt-4">
        {onCancel && (
          <ThemedButton
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isLoading}
            className="w-full sm:w-auto"
          >
            Cancel
          </ThemedButton>
        )}
        <ThemedButton
          type="submit"
          loading={isLoading}
          disabled={isLoading}
          className="w-full sm:w-auto"
        >
          {mode === "create" ? "Create Job" : "Update Job"}
        </ThemedButton>
      </div>
    </form>
  )
}

