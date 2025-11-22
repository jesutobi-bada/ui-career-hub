"use client"

import * as React from "react"
import { Upload, X, Loader2, CheckCircle2, Eye, ExternalLink } from "lucide-react"
import { cn } from "@/lib/utils"
import { ThemedButton } from "@/components/custom"
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

export interface FileUploadProps {
  value?: string | null // URL of uploaded file
  onChange?: (url: string | null) => void
  onUpload?: (file: File) => Promise<string> // Returns URL
  type?: "profile-picture" | "resume" | "company-logo"
  label?: string
  accept?: string
  maxSize?: number // in bytes
  error?: string
  disabled?: boolean
  className?: string
}

export function FileUpload({
  value,
  onChange,
  onUpload,
  type = "profile-picture",
  label,
  accept,
  maxSize = 10 * 1024 * 1024, // 10MB default
  error,
  disabled,
  className,
}: FileUploadProps) {
  const [isUploading, setIsUploading] = React.useState(false)
  const [uploadError, setUploadError] = React.useState<string | null>(null)
  const [isViewerOpen, setIsViewerOpen] = React.useState(false)
  const fileInputRef = React.useRef<HTMLInputElement>(null)

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    // Validate file size
    if (file.size > maxSize) {
      setUploadError(`File size exceeds ${Math.round(maxSize / 1024 / 1024)}MB limit`)
      return
    }

    // Validate file type
    if (accept && !accept.split(",").some((type) => file.type.match(type.trim()))) {
      setUploadError(`Invalid file type. Accepted: ${accept}`)
      return
    }

    setUploadError(null)
    setIsUploading(true)

    try {
      if (onUpload) {
        const url = await onUpload(file)
        onChange?.(url)
      }
    } catch (err: any) {
      setUploadError(err.message || "Upload failed")
    } finally {
      setIsUploading(false)
      // Reset input
      if (fileInputRef.current) {
        fileInputRef.current.value = ""
      }
    }
  }

  const handleRemove = () => {
    onChange?.(null)
    setUploadError(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  const isImage = type === "profile-picture" || type === "company-logo"
  const displayError = error || uploadError

  return (
    <div className={cn("w-full space-y-2", className)}>
      {label && (
        <label className="block text-sm font-medium text-foreground">{label}</label>
      )}

      <div className="flex items-center gap-4">
        {isImage && value && (
          <div className="relative group">
            <Avatar className="h-20 w-20 cursor-pointer hover:opacity-80 transition-opacity">
              <AvatarImage src={value} alt="Upload preview" />
              <AvatarFallback>
                {type === "profile-picture" ? "PP" : "LOGO"}
              </AvatarFallback>
            </Avatar>
            <button
              type="button"
              onClick={() => setIsViewerOpen(true)}
              className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-full"
              title="View image"
            >
              <Eye className="h-5 w-5 text-white" />
            </button>
          </div>
        )}

        {type === "resume" && value && (
          <div className="flex items-center gap-2 rounded-md border p-3 group hover:bg-accent transition-colors">
            <CheckCircle2 className="h-5 w-5 text-green-600" />
            <span className="text-sm text-muted-foreground">Resume uploaded</span>
            <ThemedButton
              type="button"
              variant="ghost"
              size="sm"
              className="ml-2 h-7 px-2"
              leftIcon={Eye}
              onClick={() => setIsViewerOpen(true)}
            >
              View
            </ThemedButton>
          </div>
        )}

        <div className="flex-1 space-y-2">
          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept={accept}
              onChange={handleFileSelect}
              disabled={disabled || isUploading}
              className="hidden"
              id={`file-upload-${type}`}
            />
            <ThemedButton
              type="button"
              variant="outline"
              size="sm"
              className="h-13 border shadow-none"
              disabled={disabled || isUploading}
              leftIcon={isUploading ? Loader2 : Upload}
              onClick={() => {
                if (!disabled && !isUploading && fileInputRef.current) {
                  fileInputRef.current.click()
                }
              }}
            >
              {isUploading ? "Uploading..." : value ? "Change File" : "Upload File"}
            </ThemedButton>

            {/* {value && (
              <ThemedButton
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleRemove}
                disabled={disabled || isUploading}
                leftIcon={X}
              >
                Remove
              </ThemedButton>
            )} */}
          </div>

          {displayError && (
            <p className="text-sm text-destructive">{displayError}</p>
          )}
        </div>
        
      </div>
      {!displayError && (
            <p className="text-xs text-muted-foreground">
              {type === "resume"
                ? "PDF, DOC, or DOCX (max 10MB)"
                : "JPG, PNG, or WEBP (max 10MB)"}
            </p>
          )}

      {/* File Viewer Dialog */}
      <Dialog open={isViewerOpen} onOpenChange={setIsViewerOpen}>
        <DialogContent className="max-w-5xl max-h-[90vh] w-full p-0">
          <DialogHeader className="px-6 pt-6">
            <DialogTitle>View File</DialogTitle>
            <DialogDescription>
              {type === "resume" ? "View your uploaded resume" : "View uploaded image"}
            </DialogDescription>
          </DialogHeader>
          <div className="px-6 pb-6">
            {value && (
              <div className="w-full h-[70vh]">
                {isImage ? (
                  // Image viewer
                  <div className="w-full h-full flex items-center justify-center bg-muted rounded-md overflow-auto">
                    <img
                      src={value}
                      alt="Uploaded file preview"
                      className="max-w-full max-h-full object-contain"
                    />
                  </div>
                ) : (
                  // PDF/Document viewer using iframe
                  <iframe
                    src={value}
                    className="w-full h-full border rounded-md"
                    title="File preview"
                  />
                )}
              </div>
            )}
            <div className="mt-4 flex items-center justify-end gap-2">
              <ThemedButton
                variant="outline"
                onClick={() => {
                  // Open in new tab as fallback
                  window.open(value || undefined, "_blank", "noopener,noreferrer")
                }}
                leftIcon={ExternalLink}
              >
                Open in New Tab
              </ThemedButton>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

