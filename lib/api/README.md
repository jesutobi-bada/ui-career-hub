# API Client Documentation

This directory contains the API client setup using Axios and TanStack Query.

## Structure

- `client.ts` - Axios instance with interceptors for request/response handling
- `query-client.ts` - TanStack Query client configuration
- `hooks.ts` - Custom React Query hooks for API calls
- `types.ts` - Common API response types
- `index.ts` - Central export point

## Usage

### Basic API Calls

```typescript
import { api } from "@/lib/api"

// GET request
const data = await api.get<User>("/users/me")

// POST request
const result = await api.post<CreateUserResponse>("/users", {
  name: "John Doe",
  email: "john@example.com"
})

// PUT request
const updated = await api.put<User>("/users/123", {
  name: "Jane Doe"
})

// PATCH request
const patched = await api.patch<User>("/users/123", {
  name: "Jane Doe"
})

// DELETE request
await api.delete("/users/123")
```

### Using React Query Hooks

```typescript
import { useApiQuery, useApiPost } from "@/lib/api"

// Query hook
function UserProfile({ userId }: { userId: string }) {
  const { data, isLoading, error } = useApiQuery<User>(
    ["user", userId],
    `/users/${userId}`
  )

  if (isLoading) return <div>Loading...</div>
  if (error) return <div>Error: {error.message}</div>
  
  return <div>{data?.name}</div>
}

// Mutation hook
function CreateUser() {
  const createUser = useApiPost<User, CreateUserInput>("/users", {
    onSuccess: (data) => {
      console.log("User created:", data)
      // Invalidate queries if needed
    }
  })

  const handleSubmit = (formData: CreateUserInput) => {
    createUser.mutate(formData)
  }

  return (
    <form onSubmit={handleSubmit}>
      {/* form fields */}
    </form>
  )
}
```

### Disabling Success Toasts

By default, success toasts are shown for POST, PUT, PATCH, and DELETE requests. To disable:

```typescript
import { apiClient } from "@/lib/api"

// Disable success toast for a specific request
await apiClient.post("/users", data, {
  headers: {
    "x-show-success-toast": "false"
  }
})
```

### Setting Auth Token

```typescript
import { setAuthToken } from "@/lib/api"

// Set token (e.g., from NextAuth session)
setAuthToken("your-jwt-token")

// Clear token
setAuthToken(null)
```

## Features

- **Automatic Toast Notifications**: Success and error messages are automatically shown via Sonner
- **Error Handling**: 401 and 403 errors are handled silently (redirected by middleware)
- **Type Safety**: Full TypeScript support with generic types
- **Request/Response Interceptors**: Automatic token injection and error handling
- **React Query Integration**: Built-in hooks for data fetching and mutations

## Configuration

The API client uses the following environment variables:

- `NEXT_PUBLIC_API_URL` - Base URL for API requests (defaults to `/api`)

## Error Handling

- **401 Unauthorized**: Silently fails (redirects to login via middleware)
- **403 Forbidden**: Silently fails (redirects to forbidden page)
- **Other Errors**: Shows error toast with message from API response

