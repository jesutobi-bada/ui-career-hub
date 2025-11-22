# Post-Registration Flow

This document explains what happens after a user creates an account.

## Complete Registration Flow

### Step 1: User Submits Registration Form

```
User fills form (firstName, lastName, email, password, role)
    ↓
Frontend validates with Zod schema
    ↓
POST /api/auth/register
```

### Step 2: Backend Processing

**What happens on the server:**

1. **Validation** - Zod schema validates input data
2. **Duplicate Check** - Checks if email already exists
3. **Password Hashing** - Password is hashed with bcrypt (10 rounds)
4. **User Creation** - User record created in MongoDB with:
   - `name`: Combined firstName + lastName
   - `email`: User's email
   - `password`: Hashed password
   - `role`: "student" or "alumni"
   - `emailVerified`: `null` (not verified yet)
5. **Token Generation** - Creates verification token (32 bytes, hex)
6. **Token Storage** - Saves token to `VerificationToken` collection (expires in 24 hours)
7. **Email Sent** - Sends verification email via Nodemailer with:
   - Welcome message
   - Verification link: `/verify-email?token=<token>`
   - Expiration notice (24 hours)

### Step 3: Frontend Response

**What the user sees:**

1. **Success Message** - "Registration successful. Please check your email to verify your account."
2. **Auto-Redirect** - After 2 seconds, redirects to:
   ```
   /verify-email?email=user@example.com
   ```

### Step 4: Email Verification Page

**User lands on `/verify-email?email=...`**

The page shows:
- Loading state with message
- Instructions to check email
- Email address confirmation
- Option to resend verification email

**User receives email with:**
- Welcome message
- Verification button/link
- Link format: `/verify-email?token=<token>`

### Step 5: User Clicks Verification Link

**When user clicks link in email:**

1. **URL Changes** - Navigates to `/verify-email?token=<token>`
2. **Auto-Verification** - Page automatically calls `/api/auth/verify-email`
3. **Backend Verification**:
   - Finds token in database
   - Checks if token is expired (24 hour limit)
   - Finds user by email
   - Updates `user.emailVerified = new Date()`
   - Deletes verification token (one-time use)
4. **Success State** - Shows success message
5. **Auto-Redirect** - After 3 seconds, redirects to `/login`

### Step 6: User Can Now Login

**After email verification:**

- User account is fully activated
- `emailVerified` field is set to current date
- User can log in with email/password
- User can access protected routes

## Current State After Registration

### ✅ What Works

1. User account is created in database
2. Password is securely hashed
3. Verification token is generated and stored
4. Verification email is sent (if email service is configured)
5. User is redirected to verification page
6. User can verify email by clicking link
7. After verification, user can log in

### ⚠️ Current Limitations

1. **Email Service** - Requires email credentials in `.env` to send verification emails
2. **Resend Verification** - Button exists but needs API endpoint implementation
3. **Profile Creation** - User profile (StudentProfile/AlumniProfile) is not created yet
   - This will be handled in Week 3 (User Profile System)

## User Journey Timeline

```
0:00 - User submits registration form
0:01 - Account created, email sent
0:02 - Redirected to verification page
0:03 - User checks email inbox
0:05 - User clicks verification link
0:06 - Email verified, account activated
0:09 - Redirected to login page
0:10 - User can now log in
```

## Account States

### 1. Unverified Account
- **Status**: `emailVerified: null`
- **Can Login**: ❌ No (should be blocked, but currently not enforced)
- **Can Access**: Only public routes
- **Next Step**: Verify email

### 2. Verified Account
- **Status**: `emailVerified: <Date>`
- **Can Login**: ✅ Yes
- **Can Access**: All routes based on role
- **Next Step**: Complete profile (Week 3)

## Security Features

1. **Email Verification Required** - Account not fully activated until email verified
2. **Token Expiration** - Verification tokens expire after 24 hours
3. **One-Time Use** - Tokens are deleted after use
4. **Secure Token Generation** - Cryptographically secure random tokens
5. **Password Hashing** - Passwords never stored in plain text

## Next Steps (Week 3)

After email verification, users will:
1. Complete their profile (StudentProfile or AlumniProfile)
2. Upload profile picture
3. Add skills, education, etc.
4. Upload resume (for students)
5. Add company info (for alumni)

## Error Scenarios

### Email Not Received
- User can click "Resend Verification Email" (needs API endpoint)
- Token expires after 24 hours
- User can register again with same email (will fail - email exists)

### Token Expired
- User sees error: "Verification token has expired"
- User can request new verification email
- Old token is deleted

### Invalid Token
- User sees error: "Invalid or expired verification token"
- User can request new verification email

## Database State

**After Registration:**
```javascript
User {
  _id: ObjectId,
  name: "John Doe",
  email: "john@example.com",
  password: "$2a$10...", // hashed
  role: "student",
  emailVerified: null,  // Not verified yet
  createdAt: Date,
  updatedAt: Date
}

VerificationToken {
  identifier: "john@example.com",
  token: "abc123...",
  expires: Date (24 hours from now)
}
```

**After Email Verification:**
```javascript
User {
  _id: ObjectId,
  name: "John Doe",
  email: "john@example.com",
  password: "$2a$10...",
  role: "student",
  emailVerified: Date,  // ✅ Verified!
  createdAt: Date,
  updatedAt: Date
}

// VerificationToken is deleted
```

## Summary

**After creating an account:**
1. ✅ Account is created in database
2. ✅ Verification email is sent
3. ✅ User is redirected to verification page
4. ⏳ User must verify email (click link)
5. ✅ After verification, user can log in
6. 📝 User should complete profile (Week 3)

The account is created but **not fully activated** until email is verified. This ensures email addresses are valid and belong to the user.

