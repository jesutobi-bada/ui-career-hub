import NextAuth from "next-auth"
import { authConfig } from "@/lib/auth/config"

// Since we're using JWT strategy, we don't need an adapter
// The adapter is only needed for database sessions or OAuth flows
// JWT strategy stores sessions in cookies, not the database
// Note: auth, signIn, and signOut are exported from lib/auth/index.ts
// Route handlers must only export HTTP method handlers (GET, POST, etc.)
const { handlers } = NextAuth(authConfig)

// Export route handlers directly for Next.js App Router
export const GET = handlers.GET
export const POST = handlers.POST

