"use client"

import * as React from "react"
import { useForm, useFieldArray, type UseFormReturn, type FieldPath } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { applicationSchema, type ApplicationInput } from "@/lib/validations/application"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { ThemedButton } from "@/components/custom"
import { FileUpload } from "../profile/file-upload"
import { useUploadFile } from "@/lib/api/hooks/profile"
import { useCreateApplication } from "@/lib/api/hooks/application"
import { X, Plus, FileText, Upload as UploadIcon } from "lucide-react"
import { cn } from "@/lib/utils"

interface ApplicationFormProps {
  jobId: string
  jobTitle: string
  defaultResumeUrl?: string | null
  onSuccess?: () => void
  onCancel?: () => void
}


export function ApplicationForm({
  jobId,
  jobTitle,
  defaultResumeUrl = null,
  onSuccess,
  onCancel,
}: ApplicationFormProps) {
  const createApplication = useCreateApplication()
  const uploadFile = useUploadFile()

  type FormData = {
    jobId: string
    coverLetter: string | null
    resumeUrl: string | null
    documents: string[]
  }

  const form = useForm<FormData>({
    resolver: zodResolver(applicationSchema) as any, // Type assertion needed due to nullable fields
    defaultValues: {
      jobId,
      coverLetter: null,
      resumeUrl: defaultResumeUrl || null,
      documents: [],
    },
  })

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    formState: { errors },
  } = form

  const { fields: documentFields, append: appendDocument, remove: removeDocument } = useFieldArray({
    control: control as any, // Type assertion needed for useFieldArray
    name: "documents",
  })

  const [newDocumentUrl, setNewDocumentUrl] = React.useState("")

  const handleResumeUpload = async (file: File) => {
    const result = await uploadFile.mutateAsync({ file, type: "resume" })
    setValue("resumeUrl", result.url, { shouldValidate: true })
    return result.url
  }

  const handleDocumentUpload = async (file: File) => {
    const result = await uploadFile.mutateAsync({ file, type: "resume" })
    appendDocument(result.url)
    return result.url
  }

  const handleAddDocumentUrl = () => {
    if (newDocumentUrl.trim()) {
      appendDocument(newDocumentUrl.trim())
      setNewDocumentUrl("")
    }
  }

  const onSubmit = async (data: FormData) => {
    // Convert FormData to ApplicationInput
    const applicationData: ApplicationInput = {
      jobId: data.jobId,
      coverLetter: data.coverLetter || null,
      resumeUrl: data.resumeUrl || null,
      documents: data.documents || [],
    }
    createApplication.mutate(applicationData, {
      onSuccess: () => {
        onSuccess?.()
      },
    })
  }

  const resumeUrl = watch("resumeUrl")
  const coverLetter = watch("coverLetter")

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">

      {/* Resume/CV */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label htmlFor="resume">
            Resume/CV <span className="text-destructive">*</span>
          </Label>
          {!resumeUrl && (
            <p className="text-xs text-muted-foreground">
              Required to apply for jobs
            </p>
          )}
        </div>
        <FileUpload
          value={resumeUrl || null}
          onChange={(url) => setValue("resumeUrl", url, { shouldValidate: true })}
          onUpload={handleResumeUpload}
          type="resume"
          accept="application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          error={errors.resumeUrl?.message}
          label="Upload Resume"
        />
        {errors.resumeUrl && (
          <p className="text-sm text-destructive">{errors.resumeUrl.message}</p>
        )}
      </div>

      {/* Cover Letter */}
      <div className="space-y-3">
        <Label htmlFor="coverLetter">
          Cover Letter <span className="text-muted-foreground">(Optional)</span>
        </Label>
        <Textarea
          id="coverLetter"
          placeholder="Tell the employer why you're a good fit for this position..."
          rows={6}
          {...register("coverLetter")}
          className={cn(errors.coverLetter && "border-destructive")}
          maxLength={2000}
        />
        {coverLetter && (
          <p className="text-xs text-muted-foreground text-right">
            {coverLetter.length}/2000 characters
          </p>
        )}
        {errors.coverLetter && (
          <p className="text-sm text-destructive">{errors.coverLetter.message}</p>
        )}
      </div>

      {/* Additional Documents */}
      <div className="space-y-3">
        <Label>Additional Documents <span className="text-muted-foreground">(Optional)</span></Label>
        <p className="text-xs text-muted-foreground">
          Upload certificates, portfolios, or other relevant documents (up to 10 files)
        </p>

        <div className="space-y-3">
          {/* Document URLs */}
          <div className="flex gap-2">
            <input
              type="url"
              placeholder="https://example.com/document.pdf"
              value={newDocumentUrl}
              onChange={(e) => setNewDocumentUrl(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault()
                  handleAddDocumentUrl()
                }
              }}
              className="flex-1 px-3 py-2 text-sm border rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <ThemedButton
              type="button"
              variant="outline"
              onClick={handleAddDocumentUrl}
              disabled={!newDocumentUrl.trim() || documentFields.length >= 10}
              leftIcon={Plus}
            >
              Add URL
            </ThemedButton>
          </div>

          {/* Upload Document */}
          <div>
            <FileUpload
              value={null}
              onChange={() => {}}
              onUpload={handleDocumentUpload}
              type="resume"
              accept="application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,image/jpeg,image/png"
              label="Or Upload Document"
              disabled={documentFields.length >= 10}
            />
          </div>

          {/* Document List */}
          {documentFields.length > 0 && (
            <div className="space-y-2">
              {documentFields.map((field, index) => (
                <div
                  key={field.id}
                  className="flex items-center justify-between p-3 border rounded-md bg-muted/50"
                >
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    <FileText className="h-4 w-4 text-muted-foreground shrink-0" />
                    <a
                      href={field as any}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-primary hover:underline truncate"
                    >
                      {typeof field === "string" ? field : `Document ${index + 1}`}
                    </a>
                  </div>
                  <ThemedButton
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeDocument(index)}
                    className="shrink-0"
                  >
                    <X className="h-4 w-4" />
                  </ThemedButton>
                </div>
              ))}
            </div>
          )}
        </div>
        {errors.documents && (
          <p className="text-sm text-destructive">{errors.documents.message}</p>
        )}
      </div>

      {/* Submit Buttons */}
      <div className="flex items-center justify-end gap-3 pt-4 border-t">
        {onCancel && (
          <ThemedButton
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={createApplication.isPending}
          >
            Cancel
          </ThemedButton>
        )}
        <ThemedButton
          type="submit"
          loading={createApplication.isPending || uploadFile.isPending}
          disabled={createApplication.isPending || uploadFile.isPending || !resumeUrl}
        >
          Submit Application
        </ThemedButton>
      </div>
    </form>
  )
}

