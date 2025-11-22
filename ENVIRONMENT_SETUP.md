# Environment File Setup

## Environment Files Used

The application uses **Next.js environment file system**, which loads files in the following priority order:

### File Priority (highest to lowest)

1. **`.env.local`** - Local overrides (highest priority, never committed)
2. **`.env.development`** - Development environment
3. **`.env.production`** - Production environment
4. **`.env`** - Default environment variables (lowest priority)

### Current Setup

- ✅ **`.env.example`** - Template file (committed to git)
- ❌ **`.env`** - Not created yet (needs to be created from `.env.example`)
- ❌ **`.env.local`** - Not created (optional, for local overrides)

## Required Environment Variables

The app uses the following environment variables:

### Database (MongoDB)
```env
MONGODB_URI=mongodb://localhost:27017/ui-career-hub
```

### NextAuth
```env
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-nextauth-secret-key-change-in-production
```

### OAuth Providers (Optional)
```env
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
LINKEDIN_CLIENT_ID=
LINKEDIN_CLIENT_SECRET=
```

### Email Service (Nodemailer)
```env
EMAIL_FROM=noreply@ui-career-hub.com
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=
EMAIL_PASSWORD=
```

### File Storage (Cloudinary)
```env
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
CLOUDINARY_FOLDER=ui-career-hub
```

### App Environment
```env
NODE_ENV=development
```

## Setup Instructions

### 1. Create `.env` file

Copy the example file:
```bash
cp .env.example .env
```

Or on Windows PowerShell:
```powershell
Copy-Item .env.example .env
```

### 2. Fill in your values

Edit `.env` and add your actual credentials:

**Required:**
- `MONGODB_URI` - Your MongoDB connection string
- `NEXTAUTH_SECRET` - Generate with: `openssl rand -base64 32`
- `NEXTAUTH_URL` - Your app URL (http://localhost:3000 for dev)

**Optional but recommended:**
- `CLOUDINARY_*` - For file uploads
- `EMAIL_*` - For email verification and password reset
- `GOOGLE_CLIENT_ID/SECRET` - For Google OAuth
- `LINKEDIN_CLIENT_ID/SECRET` - For LinkedIn OAuth

### 3. For Production

Create `.env.production` with production values:
```env
MONGODB_URI=your-production-mongodb-uri
NEXTAUTH_URL=https://your-domain.com
NEXTAUTH_SECRET=your-production-secret
# ... other production values
```

## File Locations

- **`.env.example`** - Template (committed to git)
- **`.env`** - Your local development variables (NOT committed)
- **`.env.local`** - Local overrides (NOT committed, highest priority)
- **`.env.production`** - Production variables (NOT committed)

## Security Notes

⚠️ **Important:**
- `.env*` files are in `.gitignore` (not committed to git)
- Never commit actual secrets to git
- Use `.env.example` as a template only
- Generate strong `NEXTAUTH_SECRET` for production
- Use different secrets for development and production

## Environment Variable Usage in Code

The app accesses environment variables via `process.env`:

```typescript
// Database
process.env.MONGODB_URI

// NextAuth
process.env.NEXTAUTH_URL
process.env.NEXTAUTH_SECRET

// OAuth
process.env.GOOGLE_CLIENT_ID
process.env.GOOGLE_CLIENT_SECRET

// Email
process.env.EMAIL_HOST
process.env.EMAIL_USER
process.env.EMAIL_PASSWORD

// Cloudinary
process.env.CLOUDINARY_CLOUD_NAME
process.env.CLOUDINARY_API_KEY
process.env.CLOUDINARY_API_SECRET
```

## Next.js Environment Variable Rules

1. **Server-side only** - Variables are available in:
   - API routes (`app/api/**`)
   - Server components
   - Server actions
   - Middleware

2. **Client-side exposure** - To expose to client, prefix with `NEXT_PUBLIC_`:
   ```env
   NEXT_PUBLIC_API_URL=https://api.example.com
   ```

3. **Automatic loading** - Next.js automatically loads `.env*` files on startup

4. **Restart required** - Changes to `.env` files require server restart

## Quick Start

1. Copy `.env.example` to `.env`
2. Fill in required values (at minimum: `MONGODB_URI`, `NEXTAUTH_SECRET`)
3. Start MongoDB (if running locally)
4. Run `npm run dev`
5. App will use variables from `.env`

## Troubleshooting

**Error: "Please define the MONGODB_URI environment variable"**
- Make sure `.env` file exists
- Check that `MONGODB_URI` is set in `.env`
- Restart the dev server after creating/editing `.env`

**Error: "NEXTAUTH_SECRET is not set"**
- Add `NEXTAUTH_SECRET` to `.env`
- Generate a secret: `openssl rand -base64 32`

**Environment variables not loading**
- Make sure file is named `.env` (not `.env.txt`)
- Restart the dev server
- Check file is in project root (same level as `package.json`)

