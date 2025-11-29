# Production Session Fix Guide

## Issue: Session Returns `null` in Production

If your NextAuth session is returning `null` in production (e.g., on Vercel), this is almost always an **environment variable configuration issue**.

## Required Environment Variables for Production

### 1. NEXTAUTH_SECRET (CRITICAL)

This is the most common cause. Without a valid secret, NextAuth cannot sign/verify JWT tokens.

**How to set in Vercel:**
1. Go to your Vercel project dashboard
2. Navigate to **Settings** → **Environment Variables**
3. Add: `NEXTAUTH_SECRET`
4. Value: Generate a strong secret (minimum 32 characters)
   ```bash
   openssl rand -base64 32
   ```
5. Make sure it's set for **Production** environment
6. **Redeploy** your application after adding

**Important:**
- Must be the same value across all deployments
- Must be at least 32 characters
- Should be different from your development secret

### 2. NEXTAUTH_URL (IMPORTANT)

NextAuth needs to know your production URL for callbacks and cookie settings.

**How to set in Vercel:**
1. Go to **Settings** → **Environment Variables**
2. Add: `NEXTAUTH_URL`
3. Value: Your production URL (e.g., `https://ui-career-hub.vercel.app`)
4. Make sure it's set for **Production** environment
5. **Redeploy** after adding

**Important:**
- Must match your actual domain (no trailing slash)
- Use `https://` (not `http://`)
- Should be your custom domain if you have one, or your Vercel domain

### 3. Verify Environment Variables

After setting the variables, verify they're loaded:

1. Add a temporary API route to check (remove after testing):
   ```typescript
   // app/api/debug-env/route.ts (DELETE AFTER TESTING)
   import { NextResponse } from "next/server"
   
   export async function GET() {
     return NextResponse.json({
       hasSecret: !!process.env.NEXTAUTH_SECRET,
       secretLength: process.env.NEXTAUTH_SECRET?.length || 0,
       hasUrl: !!process.env.NEXTAUTH_URL,
       url: process.env.NEXTAUTH_URL,
       nodeEnv: process.env.NODE_ENV,
     })
   }
   ```

2. Visit: `https://ui-career-hub.vercel.app/api/debug-env`
3. Verify:
   - `hasSecret: true`
   - `secretLength: >= 32`
   - `hasUrl: true`
   - `url: https://ui-career-hub.vercel.app`

## Common Issues and Solutions

### Issue 1: Session is `null` after login

**Cause:** `NEXTAUTH_SECRET` is missing or incorrect

**Solution:**
1. Check Vercel environment variables
2. Ensure `NEXTAUTH_SECRET` is set for Production
3. Generate a new secret if needed: `openssl rand -base64 32`
4. Redeploy the application

### Issue 2: Session works locally but not in production

**Cause:** Different secrets or missing `NEXTAUTH_URL`

**Solution:**
1. Ensure production has its own `NEXTAUTH_SECRET`
2. Set `NEXTAUTH_URL` to your production domain
3. Clear browser cookies and try again

### Issue 3: Session expires immediately

**Cause:** Cookie settings or domain mismatch

**Solution:**
- The config now includes `trustHost: true` which should fix this
- Ensure `NEXTAUTH_URL` matches your actual domain

### Issue 4: Cookies not being set

**Cause:** Cookie security settings in production

**Solution:**
- The config now handles production cookies correctly
- Ensure you're using HTTPS (Vercel provides this automatically)

## Step-by-Step Fix for Vercel

1. **Generate a production secret:**
   ```bash
   openssl rand -base64 32
   ```

2. **Add to Vercel:**
   - Go to: https://vercel.com/your-project/settings/environment-variables
   - Add `NEXTAUTH_SECRET` with the generated value
   - Select **Production** environment
   - Save

3. **Add NEXTAUTH_URL:**
   - Add `NEXTAUTH_URL` with value: `https://ui-career-hub.vercel.app`
   - Select **Production** environment
   - Save

4. **Redeploy:**
   - Go to **Deployments** tab
   - Click the three dots on the latest deployment
   - Click **Redeploy**
   - Or push a new commit to trigger a deployment

5. **Test:**
   - Clear browser cookies for your domain
   - Try logging in again
   - Check browser DevTools → Application → Cookies
   - You should see a cookie named `authjs.session-token` or `__Secure-authjs.session-token`

## Verification Checklist

- [ ] `NEXTAUTH_SECRET` is set in Vercel (Production environment)
- [ ] `NEXTAUTH_SECRET` is at least 32 characters long
- [ ] `NEXTAUTH_URL` is set to your production URL (https://)
- [ ] Application has been redeployed after adding variables
- [ ] Browser cookies are cleared
- [ ] Testing on the actual production domain (not localhost)

## Debugging

If issues persist, check Vercel function logs:

1. Go to Vercel dashboard → Your project → **Functions** tab
2. Look for errors in `/api/auth/session` endpoint
3. Check for messages about missing `NEXTAUTH_SECRET`

## Additional Notes

- The config now includes `trustHost: true` which is required for Vercel
- Cookie settings are automatically adjusted for production
- Session strategy is JWT (stateless), so no database is needed for sessions



