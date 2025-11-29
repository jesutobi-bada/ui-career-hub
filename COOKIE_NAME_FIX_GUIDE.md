# Cookie Name Fix Guide

## Problem

NextAuth v5 uses different cookie names in production vs development:
- **Production**: `__Secure-authjs.session-token`
- **Development**: `authjs.session-token`

The `getToken()` function needs to know which cookie name to look for, otherwise it can't find the session token in production.

## Solution

A utility function has been created at `lib/auth/get-token.ts` that:
1. Automatically determines the correct cookie name based on environment
2. Provides a wrapper `getAuthToken()` that handles the cookie name automatically

## Updated Files

The following files have been updated to use the new utility:

✅ **Core Files:**
- `lib/auth/get-token.ts` - New utility function
- `middleware.ts` - Updated to use correct cookie name
- `app/api/users/profile/route.ts` - Updated GET and PUT
- `app/api/admin/departments/route.ts` - Updated GET and POST
- `app/api/admin/departments/[id]/route.ts` - Updated PUT and DELETE

## How to Update Remaining Endpoints

For any endpoint that uses `getToken()`, replace:

```typescript
// OLD WAY
import { getToken } from "next-auth/jwt"

const token = await getToken({
  req: request,
  secret: process.env.NEXTAUTH_SECRET,
})
```

With:

```typescript
// NEW WAY
import { getAuthToken } from "@/lib/auth/get-token"

const token = await getAuthToken(request)
```

## Benefits

1. **Consistency** - All endpoints use the same cookie name logic
2. **Maintainability** - Cookie name logic is centralized in one place
3. **Production Ready** - Automatically handles production vs development differences
4. **Error Handling** - Built-in check for `NEXTAUTH_SECRET`

## Remaining Endpoints to Update

The following endpoints still need to be updated (55+ instances found):

- `app/api/users/profile/student/route.ts`
- `app/api/users/profile/alumni/route.ts`
- `app/api/saved-jobs/route.ts`
- `app/api/saved-jobs/[jobId]/route.ts`
- `app/api/reports/route.ts`
- `app/api/reports/[id]/route.ts`
- `app/api/jobs/route.ts`
- `app/api/jobs/[id]/route.ts`
- `app/api/users/upload/route.ts`
- `app/api/applications/route.ts`
- `app/api/applications/[id]/route.ts`
- `app/api/applications/[id]/status/route.ts`
- `app/api/admin/*` routes (skills, users, admins, stats, etc.)
- And many more...

## Quick Update Script

You can use find/replace in your editor:

**Find:**
```typescript
import { getToken } from "next-auth/jwt"
```

**Replace with:**
```typescript
import { getAuthToken } from "@/lib/auth/get-token"
```

**Then find:**
```typescript
const token = await getToken({
  req: request,
  secret: process.env.NEXTAUTH_SECRET,
})
```

**Replace with:**
```typescript
const token = await getAuthToken(request)
```

**Note:** Some endpoints may have additional error handling around `NEXTAUTH_SECRET` checks - those can be removed since `getAuthToken()` handles it internally.

## Testing

After updating endpoints:
1. Test in development - should work as before
2. Deploy to production - should now work correctly
3. Check Vercel logs - should see successful token reads

## Priority

Update these endpoints first (most critical):
1. ✅ Admin departments (already done)
2. ✅ User profile (already done)
3. ⚠️ Admin skills
4. ⚠️ Admin users
5. ⚠️ Jobs endpoints
6. ⚠️ Applications endpoints



