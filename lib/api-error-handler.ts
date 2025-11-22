/**
 * API Error Handler Utilities
 * Handles different types of errors and returns appropriate responses
 */

import { NextResponse } from "next/server"

export class ApiError extends Error {
  constructor(
    public statusCode: number,
    public message: string,
    public code?: string
  ) {
    super(message)
    this.name = "ApiError"
  }
}

export function handleApiError(error: unknown): NextResponse {
  // Handle known API errors
  if (error instanceof ApiError) {
    return NextResponse.json(
      {
        error: error.message,
        code: error.code,
      },
      { status: error.statusCode }
    )
  }

  // Handle Zod validation errors
  if (error && typeof error === "object" && "issues" in error) {
    return NextResponse.json(
      {
        error: "Validation error",
        details: error,
      },
      { status: 400 }
    )
  }

  // Handle generic errors
  const errorMessage =
    error instanceof Error ? error.message : "An unexpected error occurred"

  // Log error for debugging
  console.error("API Error:", error)

  // Return 500 for server errors
  return NextResponse.json(
    {
      error: errorMessage,
    },
    { status: 500 }
  )
}

/**
 * Create standardized API responses
 */
export const apiResponse = {
  success: <T>(data: T, status = 200) => {
    return NextResponse.json(data, { status })
  },

  error: (message: string, status = 400, code?: string) => {
    return NextResponse.json(
      {
        error: message,
        code,
      },
      { status }
    )
  },

  unauthorized: (message = "Unauthorized") => {
    return NextResponse.json(
      {
        error: message,
        code: "UNAUTHORIZED",
      },
      { status: 401 }
    )
  },

  forbidden: (message = "Forbidden") => {
    return NextResponse.json(
      {
        error: message,
        code: "FORBIDDEN",
      },
      { status: 403 }
    )
  },

  notFound: (message = "Resource not found") => {
    return NextResponse.json(
      {
        error: message,
        code: "NOT_FOUND",
      },
      { status: 404 }
    )
  },

  serverError: (message = "Internal server error") => {
    return NextResponse.json(
      {
        error: message,
        code: "SERVER_ERROR",
      },
      { status: 500 }
    )
  },
}

