import type { NextAuthConfig } from "next-auth"
import Credentials from "next-auth/providers/credentials"
import { connectDB } from "@/lib/db/connect"
import User from "@/lib/db/models/User"
import bcrypt from "bcryptjs"

export const authConfig: NextAuthConfig = {
  secret: process.env.NEXTAUTH_SECRET,
  trustHost: true,
  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Email and password are required")
        }

        try {
          await connectDB()

          // Normalize email (lowercase and trim) to match how users are stored
          const normalizedEmail = (credentials.email as string).toLowerCase().trim()

          const user = await User.findOne({ email: normalizedEmail }).select(
            "+password"
          )

          if (!user || !user.password) {
            console.log("Login attempt: User not found or no password for email:", normalizedEmail)
            throw new Error("Invalid email or password")
          }

          // Check if admin account is active (only applies to admin/super-admin)
          if ((user.role === "admin" || user.role === "super-admin") && user.isActive === false) {
            throw new Error("This admin account has been deactivated. Please contact a super-admin.")
          }

          const isPasswordValid = await bcrypt.compare(
            credentials.password as string,
            user.password
          )

          if (!isPasswordValid) {
            console.log("Login attempt: Invalid password for email:", normalizedEmail)
            throw new Error("Invalid email or password")
          }

          return {
            id: user._id.toString(),
            email: user.email,
            name: `${user.firstName} ${user.lastName}`.trim(),
            role: user.role,
            image: user.image,
            shouldChangePassword: user.shouldChangePassword || false, // Add to JWT token
          }
        } catch (error: any) {
          console.error("Authorization error:", error)
          throw error
        }
      },
    }),
  ],
  cookies: {
    sessionToken: {
      name: `next-auth.session-token`,
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: true // Always true for HTTPS
      }
    }
  },
  pages: {
    signIn: "/login",
    signOut: "/",
    // Errors are handled directly in the login component
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id
        token.role = (user as { role?: string }).role
        token.shouldChangePassword = (user as { shouldChangePassword?: boolean }).shouldChangePassword || false
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string
        session.user.role = token.role as string
      }
      return session
    },
  },
  session: {
    strategy: "jwt",
  },
}

