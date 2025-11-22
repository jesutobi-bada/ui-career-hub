import { v2 as cloudinary } from "cloudinary"
import type { UploadApiResponse, UploadApiErrorResponse } from "cloudinary"

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

export interface UploadOptions {
  folder?: string
  resourceType?: "image" | "raw" | "video" | "auto"
  transformation?: Record<string, unknown>
  publicId?: string
  format?: string
  use_filename?: boolean
  unique_filename?: boolean
  overwrite?: boolean
  filename?: string
}

/**
 * Upload a file to Cloudinary
 * @param file - File buffer or base64 string
 * @param options - Upload options
 * @returns Upload result with secure URL
 */
export async function uploadToCloudinary(
  file: Buffer | string,
  options: UploadOptions = {}
): Promise<UploadApiResponse> {
  const {
    folder = process.env.CLOUDINARY_FOLDER || "ui-career-hub",
    resourceType = "auto",
    transformation,
    publicId,
    filename,
  } = options

  return new Promise((resolve, reject) => {
    const uploadOptions: Record<string, unknown> = {
      folder,
      resource_type: resourceType,
      use_filename: false,
      unique_filename: true,
      overwrite: false,
      // Ensure files are accessible
      access_mode: "public",
      // For raw files, ensure they're not blocked
      type: "upload",
    }

    if (transformation) {
      uploadOptions.transformation = transformation
    }

    if (publicId) {
      uploadOptions.public_id = publicId
    }

    // For raw files, if filename is provided, use it to help Cloudinary detect format
    // However, we prefer using publicId with extension
    if (filename && resourceType === "raw" && !publicId) {
      uploadOptions.use_filename = true
      uploadOptions.filename_override = filename
    }

    const uploadStream = cloudinary.uploader.upload_stream(
      uploadOptions,
      (error: UploadApiErrorResponse | undefined, result: UploadApiResponse | undefined) => {
        if (error) {
          reject(new Error(`Cloudinary upload failed: ${error.message}`))
        } else if (result) {
          resolve(result)
        } else {
          reject(new Error("Cloudinary upload failed: Unknown error"))
        }
      }
    )

    if (Buffer.isBuffer(file)) {
      uploadStream.end(file)
    } else {
      uploadStream.end(Buffer.from(file, "base64"))
    }
  })
}

/**
 * Delete a file from Cloudinary
 * @param publicId - Public ID of the file to delete
 * @param resourceType - Type of resource (image, raw, video)
 */
export async function deleteFromCloudinary(
  publicId: string,
  resourceType: "image" | "raw" | "video" = "image"
): Promise<void> {
  try {
    await cloudinary.uploader.destroy(publicId, {
      resource_type: resourceType,
    })
  } catch (error) {
    console.error("Error deleting from Cloudinary:", error)
    throw error
  }
}

/**
 * Get optimized image URL
 * @param publicId - Public ID of the image
 * @param options - Transformation options
 * @returns Optimized image URL
 */
export function getOptimizedImageUrl(
  publicId: string,
  options: {
    width?: number
    height?: number
    quality?: number
    format?: "auto" | "webp" | "jpg" | "png"
  } = {}
): string {
  const { width, height, quality = "auto", format = "auto" } = options

  return cloudinary.url(publicId, {
    width,
    height,
    quality,
    format,
    fetch_format: format,
  })
}

export { cloudinary }

