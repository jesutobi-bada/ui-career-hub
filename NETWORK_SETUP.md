# Network Request Setup

This document describes the network request infrastructure using Axios and TanStack Query.

## Overview

The application uses:
1. **Axios** - HTTP client for making API requests
2. **TanStack Query** - Data fetching and state management
3. **API Client** - Centralized axios instance with interceptors for automatic toast notifications

## Installation

All required packages are already installed:
- `axios` - HTTP client
- `@tanstack/react-query` - React Query for data fetching
- `@tanstack/react-query-devtools` - Development tools (dev dependency)

## Architecture

### API Client (`lib/api/client.ts`)

The API client is a configured Axios instance with:

- **Base URL**: Uses `NEXT_PUBLIC_API_URL` environment variable or defaults to `/api`
- **Timeout**: 30 seconds
- **Request Interceptor**: Can be extended to add auth tokens
- **Response Interceptor**: 
  - Automatically shows success toasts for POST/PUT/PATCH/DELETE requests
  - Automatically shows error toasts for failed requests
  - Silently handles 401/403 errors (redirected by middleware)

### TanStack Query Provider (`providers/query-provider.tsx`)

Wraps the application with React Query context:
- Provides QueryClient to all components
- Includes React Query Devtools in development mode
- Configured with sensible defaults (stale time, cache time, retry logic)

### Custom Hooks (`lib/api/hooks.ts`)

Provides typed React Query hooks:
- `useApiQuery` - For GET requests
- `useApiPost` - For POST requests
- `useApiPut` - For PUT requests
- `useApiPatch` - For PATCH requests
- `useApiDelete` - For DELETE requests

## Usage Examples

### Basic API Call

```typescript
import { api } from "@/lib/api"

// GET request
const user = await api.get<User>("/users/me")

// POST request
const newUser = await api.post<User>("/users", {
  name: "John Doe",
  email: "john@example.com"
})
```

### Using React Query Hooks

```typescript
"use client"

import { useApiQuery, useApiPost } from "@/lib/api"
import { useQueryClient } from "@tanstack/react-query"

function UserProfile({ userId }: { userId: string }) {
  // Query hook - automatically handles loading, error states
  const { data: user, isLoading, error } = useApiQuery<User>(
    ["user", userId],
    `/users/${userId}`
  )

  const queryClient = useQueryClient()

  // Mutation hook
  const updateUser = useApiPost<User, UpdateUserInput>("/users", {
    onSuccess: (data) => {
      // Invalidate and refetch user query
      queryClient.invalidateQueries({ queryKey: ["user", userId] })
    }
  })

  if (isLoading) return <div>Loading...</div>
  if (error) return <div>Error: {error.message}</div>

  return (
    <div>
      <h1>{user?.name}</h1>
      <button onClick={() => updateUser.mutate({ name: "New Name" })}>
        Update
      </button>
    </div>
  )
}
```

### Disabling Success Toasts

By default, success toasts are shown for mutations. To disable:

```typescript
import { apiClient } from "@/lib/api"

await apiClient.post("/users", data, {
  headers: {
    "x-show-success-toast": "false"
  }
})
```

### Authentication

The API client supports authentication tokens:

```typescript
import { setAuthToken } from "@/lib/api"

// Set token (e.g., from NextAuth session)
setAuthToken("your-jwt-token")

// Clear token
setAuthToken(null)
```

For NextAuth integration, use the auth helpers:

```typescript
import { configureAuthToken, authenticatedRequest } from "@/lib/api"

// Configure token before making requests
await configureAuthToken()
const user = await api.get("/users/me")

// Or use the helper function
const user = await authenticatedRequest(() => api.get("/users/me"))
```

## Features

### Automatic Toast Notifications

- **Success**: Shown automatically for POST/PUT/PATCH/DELETE requests (unless disabled)
- **Error**: Shown automatically for all failed requests except 401/403
- **401 Unauthorized**: Silently fails (redirects to login via middleware)
- **403 Forbidden**: Silently fails (redirects to forbidden page)

### Type Safety

All API methods are fully typed:

```typescript
interface User {
  id: string
  name: string
  email: string
}

// TypeScript knows the return type
const user = await api.get<User>("/users/me")
// user is typed as User
```

### React Query Features

- **Automatic Caching**: Responses are cached and reused
- **Background Refetching**: Data stays fresh automatically
- **Optimistic Updates**: Support for optimistic UI updates
- **Request Deduplication**: Multiple components requesting same data share one request
- **Retry Logic**: Failed requests are automatically retried

## Configuration

### Environment Variables

- `NEXT_PUBLIC_API_URL` - Base URL for API requests (defaults to `/api`)

### Query Client Defaults

- **Stale Time**: 5 minutes (data is considered fresh)
- **Cache Time**: 10 minutes (data stays in cache)
- **Retry**: 3 attempts for queries, 1 for mutations
- **Refetch on Window Focus**: Enabled in production

## File Structure

```
lib/api/
├── client.ts          # Axios instance with interceptors
├── query-client.ts     # TanStack Query configuration
├── hooks.ts           # Custom React Query hooks
├── types.ts           # Common API response types
├── auth.ts            # Authentication helpers
├── index.ts           # Central exports
└── README.md          # Detailed documentation

providers/
└── query-provider.tsx  # React Query provider component
```

## Best Practices

1. **Use React Query Hooks**: Prefer `useApiQuery` and mutation hooks over direct `api` calls in components
2. **Type Your Responses**: Always provide TypeScript types for API responses
3. **Invalidate Queries**: After mutations, invalidate related queries to refetch fresh data
4. **Handle Loading States**: Use `isLoading` and `isError` from React Query hooks
5. **Disable Toasts When Needed**: Use the header option to disable success toasts for silent operations

## Next Steps

- Update existing API calls to use the new API client
- Migrate form submissions to use React Query mutations
- Add query invalidation after mutations
- Implement optimistic updates where appropriate

