import { NextRequest, NextResponse } from "next/server"
import { getToken } from "next-auth/jwt"
import { connectDB } from "@/lib/db/connect"
import { uploadToCloudinary, deleteFromCloudinary } from "@/lib/cloudinary"
import { handleApiError } from "@/lib/api-error-handler"

/**
 * POST /api/users/upload
 * Upload a file to Cloudinary
 * Supports: profile-picture, resume, company-logo
 */
export async function POST(request: NextRequest) {
  try {
    const token = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET,
    })

    if (!token?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const formData = await request.formData()
    const file = formData.get("file") as File | null
    const type = formData.get("type") as string | null

    if (!file) {
      return NextResponse.json({ error: "File is required" }, { status: 400 })
    }

    if (!type || !["profile-picture", "resume", "company-logo"].includes(type)) {
      return NextResponse.json(
        { error: "Invalid file type. Must be: profile-picture, resume, or company-logo" },
        { status: 400 }
      )
    }

    // Validate file size (max 10MB)
    const maxSize = 10 * 1024 * 1024 // 10MB
    if (file.size > maxSize) {
      return NextResponse.json(
        { error: "File size exceeds 10MB limit" },
        { status: 400 }
      )
    }

    // Validate file type
    const allowedTypes: Record<string, string[]> = {
      "profile-picture": ["image/jpeg", "image/jpg", "image/png", "image/webp"],
      "company-logo": ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/svg+xml"],
      resume: [
        "application/pdf",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      ],
    }

    if (!allowedTypes[type].includes(file.type)) {
      return NextResponse.json(
        {
          error: `Invalid file type for ${type}. Allowed: ${allowedTypes[type].join(", ")}`,
        },
        { status: 400 }
      )
    }

    // Convert file to buffer
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    // Determine folder and resource type
    const folder = `ui-career-hub/${type}s`
    const resourceType = type === "resume" ? "raw" : "image"

    // Get file extension from original filename for raw files
    let publicId = `${token.id}-${Date.now()}`
    if (resourceType === "raw" && file.name) {
      const fileExtension = file.name.split('.').pop()?.toLowerCase()
      if (fileExtension) {
        publicId = `${publicId}.${fileExtension}`
      } else {
        // Fallback: determine extension from MIME type
        const mimeToExt: Record<string, string> = {
          "application/pdf": "pdf",
          "application/msword": "doc",
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
        }
        const ext = mimeToExt[file.type]
        if (ext) {
          publicId = `${publicId}.${ext}`
        }
      }
    }

    // Upload to Cloudinary
    const uploadResult = await uploadToCloudinary(buffer, {
      folder,
      resourceType,
      publicId,
      filename: file.name, // Pass filename for Cloudinary to detect format
    })

    // Return the secure URL
    return NextResponse.json({
      message: "File uploaded successfully",
      url: uploadResult.secure_url,
      publicId: uploadResult.public_id,
    })
  } catch (error) {
    return handleApiError(error)
  }
}

/**
 * DELETE /api/users/upload
 * Delete a file from Cloudinary
 */
export async function DELETE(request: NextRequest) {
  try {
    const token = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET,
    })

    if (!token?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { publicId, resourceType = "image" } = body

    if (!publicId) {
      return NextResponse.json({ error: "Public ID is required" }, { status: 400 })
    }

    // Delete from Cloudinary
    await deleteFromCloudinary(publicId, resourceType as "image" | "raw" | "video")

    return NextResponse.json({
      message: "File deleted successfully",
    })
  } catch (error) {
    return handleApiError(error)
  }
}

