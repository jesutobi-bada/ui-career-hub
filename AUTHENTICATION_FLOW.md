# Authentication Flow Explanation

This document explains how the authentication system works in the UI Career Hub application.

## Overview

The application uses **NextAuth.js v5** with **JWT (JSON Web Token)** strategy for session management. Authentication supports:
- Email/Password (Credentials)
- OAuth (Google, LinkedIn)
- Email verification
- Password reset

---

## 🔐 1. Registration Flow

### Step-by-Step Process

```
User fills registration form
    ↓
Frontend validates with Zod schema
    ↓
POST /api/auth/register
    ↓
Backend validates data (Zod)
    ↓
Check if user exists
    ↓
Hash password (bcrypt, 10 rounds)
    ↓
Create user in MongoDB (emailVerified: null)
    ↓
Generate verification token (32 bytes, hex)
    ↓
Save token to VerificationToken collection (expires in 24h)
    ↓
Send verification email via Nodemailer
    ↓
Return success response
    ↓
Redirect to verify-email page
```

### Key Components

**Frontend** (`app/(auth)/register/page.tsx`):
- Form with React Hook Form + Zod validation
- Fields: name, email, password, confirmPassword, role (student/alumni)
- On submit → calls `/api/auth/register`

**Backend** (`app/api/auth/register/route.ts`):
- Validates input with `registerSchema`
- Checks for existing user
- Hashes password with `bcrypt.hash()`
- Creates user with `emailVerified: null`
- Generates secure token with `crypto.randomBytes()`
- Stores token in `VerificationToken` collection
- Sends email with verification link

**Security Features**:
- Password requirements: min 8 chars, uppercase, lowercase, number
- Password hashed before storage (never stored in plain text)
- Token expires in 24 hours
- Email verification required before account activation

---

## ✉️ 2. Email Verification Flow

### Step-by-Step Process

```
User clicks verification link in email
    ↓
URL: /verify-email?token=<token>
    ↓
Frontend extracts token from URL
    ↓
POST /api/auth/verify-email { token }
    ↓
Backend finds token in VerificationToken collection
    ↓
Check if token exists and not expired
    ↓
Find user by email (from token identifier)
    ↓
Update user.emailVerified = new Date()
    ↓
Delete verification token
    ↓
Return success
    ↓
Redirect to login page
```

### Key Components

**Frontend** (`app/(auth)/verify-email/page.tsx`):
- Extracts token from URL query params
- Calls `/api/auth/verify-email` on mount
- Shows loading/success/error states
- Option to resend verification email

**Backend** (`app/api/auth/verify-email/route.ts`):
- Validates token exists
- Checks expiration
- Updates `user.emailVerified`
- Deletes token (one-time use)

**Security Features**:
- Token expires after 24 hours
- Token deleted after use (prevents reuse)
- Invalid/expired tokens return error

---

## 🔑 3. Login Flow (Credentials)

### Step-by-Step Process

```
User fills login form
    ↓
Frontend validates with Zod
    ↓
signIn("credentials", { email, password })
    ↓
NextAuth calls authorize() in credentials provider
    ↓
Connect to MongoDB
    ↓
Find user by email (include password field)
    ↓
Compare password with bcrypt.compare()
    ↓
If valid → return user object { id, email, name, role, image }
    ↓
NextAuth creates JWT token
    ↓
JWT callback adds id and role to token
    ↓
Session callback adds id and role to session
    ↓
Frontend receives success
    ↓
Redirect to /dashboard
```

### Key Components

**Frontend** (`app/(auth)/login/page.tsx`):
- Form with email/password fields
- Calls `signIn("credentials")` from `next-auth/react`
- Handles errors and loading states
- Redirects to dashboard on success

**Backend** (`lib/auth/config.ts` - Credentials Provider):
- `authorize()` function:
  - Finds user in database
  - Uses `.select("+password")` to include password (normally excluded)
  - Compares password with `bcrypt.compare()`
  - Returns user object if valid

**NextAuth Callbacks**:
- **JWT Callback**: Adds `id` and `role` to JWT token
- **Session Callback**: Adds `id` and `role` to session object

**Security Features**:
- Password never sent in plain text (hashed comparison)
- Password field excluded from queries by default
- Invalid credentials return generic error (no user enumeration)
- JWT tokens signed with `NEXTAUTH_SECRET`

---

## 🔄 4. OAuth Login Flow (Google/LinkedIn)

### Step-by-Step Process

```
User clicks "Sign in with Google/LinkedIn"
    ↓
signIn("google" | "linkedin")
    ↓
NextAuth redirects to OAuth provider
    ↓
User authenticates with provider
    ↓
Provider redirects back with authorization code
    ↓
NextAuth exchanges code for access token
    ↓
NextAuth fetches user info from provider API
    ↓
MongoDB Adapter checks if user exists (by email)
    ↓
If new user → create User + Account records
    ↓
If existing → link Account to existing User
    ↓
Create session (JWT)
    ↓
Redirect to /dashboard
```

### Key Components

**Frontend** (`app/(auth)/login/page.tsx`):
- OAuth buttons call `signIn("google")` or `signIn("linkedin")`
- NextAuth handles redirects automatically

**Backend** (`lib/auth/config.ts`):
- Google/LinkedIn providers configured
- `allowDangerousEmailAccountLinking: true` (allows linking accounts)

**MongoDB Adapter** (`lib/auth/adapter.ts`):
- `getUserByAccount()`: Finds user by OAuth account
- `linkAccount()`: Links OAuth account to user
- `createUser()`: Creates new user from OAuth data

**Security Features**:
- OAuth tokens stored securely in `Account` collection
- Email account linking (same email = same user)
- Provider credentials stored securely

---

## 🔓 5. Password Reset Flow

### Part A: Forgot Password

```
User requests password reset
    ↓
POST /api/auth/forgot-password { email }
    ↓
Backend finds user (if exists)
    ↓
Delete any existing reset tokens for this email
    ↓
Generate new reset token (32 bytes, hex)
    ↓
Save token with identifier: "reset-{email}" (expires in 1h)
    ↓
Send reset email with link
    ↓
Return success (same message regardless of user existence)
```

### Part B: Reset Password

```
User clicks reset link in email
    ↓
URL: /reset-password?token=<token>
    ↓
Frontend extracts token
    ↓
User enters new password
    ↓
POST /api/auth/reset-password { token, password, confirmPassword }
    ↓
Backend finds token (identifier starts with "reset-")
    ↓
Check if token exists and not expired
    ↓
Extract email from identifier
    ↓
Find user by email
    ↓
Hash new password
    ↓
Update user.password
    ↓
Delete reset token
    ↓
Return success
    ↓
Redirect to login
```

### Key Components

**Frontend**:
- `app/(auth)/forgot-password/page.tsx`: Email input form
- `app/(auth)/reset-password/page.tsx`: New password form

**Backend**:
- `app/api/auth/forgot-password/route.ts`: Generates reset token
- `app/api/auth/reset-password/route.ts`: Resets password

**Security Features**:
- Token expires in 1 hour (shorter than verification)
- Token identifier includes "reset-" prefix (different from verification)
- Same response for existing/non-existing users (no enumeration)
- Token deleted after use

---

## 🛡️ 6. Protected Routes & Middleware

### How Middleware Works

```
User requests any route
    ↓
middleware.ts runs
    ↓
Extract JWT token from request cookies
    ↓
Decode token with NEXTAUTH_SECRET
    ↓
Check if route is public
    ↓
If public → allow access
    ↓
If protected:
    - No token → redirect to /login?callbackUrl=<original>
    - Has token → check role-based access
        - Admin routes → require admin role
        - Alumni routes → require alumni/admin role
    ↓
Allow or redirect accordingly
```

### Key Components

**Middleware** (`middleware.ts`):
- Uses `getToken()` from `next-auth/jwt` to extract token
- Public routes: `/`, `/login`, `/register`, `/forgot-password`, `/reset-password`, `/verify-email`
- Protected routes: Everything else (e.g., `/dashboard`, `/profile`, `/jobs`)
- Role-based checks:
  - `/admin/*` → requires `admin` role
  - `/jobs/new` → requires `alumni` or `admin` role

**Session Access**:
- Client-side: `useSession()` from `next-auth/react`
- Server-side: `getServerSession()` from `next-auth`
- Session includes: `id`, `email`, `name`, `image`, `role`

---

## 📊 7. Session Management

### JWT Strategy

The application uses **JWT (JSON Web Token)** strategy, not database sessions:

```
User logs in
    ↓
NextAuth creates JWT token
    ↓
Token stored in HTTP-only cookie
    ↓
Token includes: { id, email, name, role, image }
    ↓
Every request includes token in cookie
    ↓
Middleware/server can decode token
    ↓
No database lookup needed (stateless)
```

### Token Structure

```typescript
{
  id: string,        // User ID
  email: string,     // User email
  name: string,      // User name
  role: string,      // User role (student/alumni/admin)
  image?: string,    // Profile image URL
  iat: number,       // Issued at timestamp
  exp: number        // Expiration timestamp
}
```

### Session Callbacks

**JWT Callback** (`lib/auth/config.ts`):
```typescript
async jwt({ token, user }) {
  if (user) {
    token.id = user.id
    token.role = user.role
  }
  return token
}
```

**Session Callback**:
```typescript
async session({ session, token }) {
  if (session.user) {
    session.user.id = token.id
    session.user.role = token.role
  }
  return session
}
```

---

## 🔒 8. Security Features

### Password Security
- ✅ Passwords hashed with bcrypt (10 rounds)
- ✅ Password field excluded from queries by default
- ✅ Strong password requirements enforced
- ✅ Passwords never stored in plain text

### Token Security
- ✅ Cryptographically secure random tokens (`crypto.randomBytes()`)
- ✅ Tokens expire (24h verification, 1h reset)
- ✅ Tokens deleted after use
- ✅ Token identifiers prefixed to prevent collisions

### Email Security
- ✅ No user enumeration (same response for existing/non-existing users)
- ✅ Verification required before account activation
- ✅ Secure reset links with expiration

### Route Security
- ✅ Middleware protects all routes
- ✅ Role-based access control
- ✅ Automatic redirects for unauthorized access
- ✅ JWT tokens signed with secret key

### Session Security
- ✅ HTTP-only cookies (prevents XSS)
- ✅ Secure cookies in production
- ✅ Token expiration
- ✅ Stateless JWT (no database lookup needed)

---

## 🔄 9. Complete User Journey

### New User Registration

```
1. User visits /register
2. Fills form (name, email, password, role)
3. Submits → POST /api/auth/register
4. Receives success → redirected to /verify-email
5. Checks email → clicks verification link
6. Email verified → redirected to /login
7. Logs in → redirected to /dashboard
```

### Existing User Login

```
1. User visits /login
2. Enters email/password OR clicks OAuth button
3. Authenticates
4. Session created → redirected to /dashboard
5. Can access protected routes
```

### Password Reset

```
1. User clicks "Forgot password" on login page
2. Enters email → POST /api/auth/forgot-password
3. Receives reset email → clicks link
4. Enters new password → POST /api/auth/reset-password
5. Password reset → redirected to /login
```

---

## 📝 10. Database Collections Used

### User Collection
- Stores user accounts
- Fields: `email`, `name`, `password` (hashed), `role`, `emailVerified`, `image`

### VerificationToken Collection
- Stores email verification tokens
- Fields: `identifier` (email), `token`, `expires`
- Used for: Email verification, password reset

### Account Collection (NextAuth)
- Stores OAuth account links
- Fields: `userId`, `provider`, `providerAccountId`, `access_token`, etc.

### Session Collection (NextAuth)
- Not used (JWT strategy)
- Would be used if using database sessions

---

## 🎯 Summary

The authentication system provides:
- ✅ Secure user registration with email verification
- ✅ Multiple login methods (credentials + OAuth)
- ✅ Password reset functionality
- ✅ Protected routes with middleware
- ✅ Role-based access control
- ✅ Secure session management with JWT
- ✅ Comprehensive security best practices

All flows are fully typed with TypeScript and validated with Zod schemas.

