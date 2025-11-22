import NextAuth from "next-auth"
import { authConfig } from "@/lib/auth/config"

// Export NextAuth utilities for use throughout the app
// This is separate from the route handlers to comply with Next.js 15 requirements
export const { auth, signIn, signOut } = NextAuth(authConfig)

