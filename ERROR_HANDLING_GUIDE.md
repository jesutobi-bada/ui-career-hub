# Error Handling & User Feedback Guide

This guide explains how to use the different error handling and user feedback mechanisms in the application.

## Overview

The application uses three types of user feedback:

1. **Toasts (Sonner)** - For non-actionable messages
2. **Alerts** - For messages that require user actions
3. **Blocker Pages** - For critical errors that prevent further action

## 1. Toasts (Sonner) - Non-Actionable Messages

Use toasts for simple notifications that don't require user interaction.

### Usage

```typescript
import { showToast } from "@/lib/toast"

// Success message
showToast.success("Profile updated successfully")

// Error message
showToast.error("Failed to save changes", "Please try again later")

// Info message
showToast.info("New job posted", "Check your dashboard for details")

// Warning message
showToast.warning("Password will expire soon", "Please update your password")

// Loading state
const toastId = showToast.loading("Saving changes...")
// Later, dismiss it
toast.dismiss(toastId)

// Promise-based toast
showToast.promise(
  saveData(),
  {
    loading: "Saving...",
    success: "Saved successfully!",
    error: "Failed to save",
  }
)
```

### When to Use Toasts

- ✅ Success confirmations (e.g., "Profile saved")
- ✅ Error notifications (e.g., "Failed to load data")
- ✅ Info messages (e.g., "New message received")
- ✅ Loading states
- ❌ Don't use for messages requiring user decisions

## 2. Alerts - Actionable Messages

Use alerts (from shadcn/ui) for messages that require user attention or action.

### Usage

```typescript
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AlertTriangle, Info, CheckCircle2 } from "lucide-react"

// Error alert (requires action)
<Alert variant="destructive">
  <AlertTriangle className="h-4 w-4" />
  <AlertDescription>
    Your session will expire in 5 minutes. Please save your work.
  </AlertDescription>
</Alert>

// Info alert (requires attention)
<Alert>
  <Info className="h-4 w-4" />
  <AlertDescription>
    Please verify your email address to continue.
    <ThemedButton size="sm" className="ml-2">
      Resend Email
    </ThemedButton>
  </AlertDescription>
</Alert>
```

### When to Use Alerts

- ✅ Messages requiring user decisions
- ✅ Important warnings that need acknowledgment
- ✅ Validation errors in forms
- ✅ Confirmation messages with actions
- ❌ Don't use for simple success/error notifications

## 3. Blocker Pages - Critical Errors

Use blocker pages for critical errors that prevent the user from continuing.

### Usage

```typescript
import { BlockerPage } from "@/components/error/blocker-page"

// In an error.tsx file
export default function Error({ error, reset }: ErrorProps) {
  return (
    <BlockerPage
      title="Something went wrong"
      message="An unexpected error occurred. Please try again."
      error={error}
      onRetry={reset}
      showHomeButton={true}
    />
  )
}
```

### When to Use Blocker Pages

- ✅ Critical server errors (500)
- ✅ Database connection failures
- ✅ Authentication failures that block access
- ✅ Unrecoverable errors
- ❌ Don't use for validation errors or recoverable issues

## 4. Error Pages

### 404 - Not Found

Located at `app/not-found.tsx`. Automatically shown when:
- User navigates to a non-existent route
- Next.js can't find a matching page

### 403 - Forbidden

Located at `app/forbidden.tsx`. Shown when:
- User doesn't have permission to access a resource
- Middleware redirects unauthorized users (role-based access)

### 401 - Unauthorized

Handled by middleware. Automatically redirects to `/login` with `callbackUrl` parameter.

## 5. API Error Handling

Use the API error handler utilities for consistent error responses.

### Usage

```typescript
import { handleApiError, apiResponse, ApiError } from "@/lib/api-error-handler"

// In API route
export async function GET(request: NextRequest) {
  try {
    // Your logic here
    return apiResponse.success({ data: result })
  } catch (error) {
    return handleApiError(error)
  }
}

// Custom error
throw new ApiError(404, "User not found", "USER_NOT_FOUND")

// Standard responses
return apiResponse.unauthorized("Invalid credentials")
return apiResponse.forbidden("Insufficient permissions")
return apiResponse.notFound("Resource not found")
return apiResponse.serverError("Database connection failed")
```

## 6. Error Flow

### Client-Side Errors

```
User Action
    ↓
Error Occurs
    ↓
Check Error Type:
    - Non-critical → Toast
    - Requires Action → Alert
    - Critical → Blocker Page
```

### Server-Side Errors

```
API Request
    ↓
Error Occurs
    ↓
API Error Handler
    ↓
Return Appropriate Status:
    - 401 → Redirect to /login
    - 403 → Show /forbidden page
    - 404 → Show /not-found page
    - 500 → Show blocker page
```

## 7. Best Practices

### Toast Messages
- Keep messages concise (max 2 lines)
- Use appropriate icons/colors
- Auto-dismiss after 4-5 seconds
- Don't stack too many toasts

### Alert Messages
- Include clear action buttons
- Use appropriate variants (destructive, default)
- Place alerts near relevant content
- Don't dismiss automatically

### Blocker Pages
- Only for critical, unrecoverable errors
- Always provide a way to retry or go home
- Include error details for debugging (in development)
- Use friendly, non-technical language

### Error Pages
- 404: Helpful navigation options
- 403: Clear explanation of permission issue
- 401: Automatic redirect (no page needed)

## 8. Examples

### Example 1: Form Submission

```typescript
// Success - Toast
const handleSubmit = async (data) => {
  try {
    await saveProfile(data)
    showToast.success("Profile updated successfully")
  } catch (error) {
    // Error - Alert (requires user to fix)
    setError("Failed to save profile. Please check your input.")
  }
}
```

### Example 2: API Error

```typescript
// In API route
export async function POST(request: NextRequest) {
  try {
    await connectDB()
    // ... logic
  } catch (error) {
    // Critical error - return 500
    return apiResponse.serverError("Database connection failed")
  }
}
```

### Example 3: Permission Check

```typescript
// In middleware or API route
if (userRole !== "admin") {
  // 403 - Redirect to forbidden page
  return NextResponse.redirect(new URL("/forbidden", request.url))
}
```

## Summary

| Type | Use For | Location |
|------|---------|----------|
| **Toast** | Non-actionable messages | `lib/toast.ts` |
| **Alert** | Actionable messages | `components/ui/alert.tsx` |
| **Blocker Page** | Critical errors | `components/error/blocker-page.tsx` |
| **404 Page** | Not found | `app/not-found.tsx` |
| **403 Page** | Forbidden | `app/forbidden.tsx` |
| **401** | Unauthorized | Middleware redirect |

