import type { Adapter } from "next-auth/adapters"
import { connectDB } from "@/lib/db/connect"
import {
  User,
  Account,
  Session,
  VerificationToken,
} from "@/lib/db/models"

/**
 * Split a full name into firstName and lastName
 */
function splitName(fullName: string | null | undefined): { firstName: string; lastName: string } {
  if (!fullName) {
    return { firstName: "User", lastName: "" }
  }
  const parts = fullName.trim().split(/\s+/)
  if (parts.length === 1) {
    return { firstName: parts[0], lastName: "" }
  }
  const lastName = parts.pop() || ""
  const firstName = parts.join(" ")
  return { firstName, lastName }
}

/**
 * Combine firstName and lastName into a full name
 */
function combineName(firstName: string, lastName: string): string {
  return `${firstName} ${lastName}`.trim()
}

export function MongooseAdapter(): Adapter {
  return {
    async createUser(user) {
      await connectDB()
      const { firstName, lastName } = splitName(user.name)
      const newUser = await User.create({
        email: user.email,
        firstName,
        lastName,
        emailVerified: user.emailVerified,
        image: user.image,
      })
      return {
        id: newUser._id.toString(),
        email: newUser.email,
        name: combineName(newUser.firstName, newUser.lastName),
        emailVerified: newUser.emailVerified,
        image: newUser.image,
      }
    },
    async getUser(id) {
      try {
        await connectDB()
        const user = await User.findById(id)
        if (!user) return null
        return {
          id: user._id.toString(),
          email: user.email,
          name: combineName(user.firstName, user.lastName),
          emailVerified: user.emailVerified,
          image: user.image,
        }
      } catch (error) {
        console.error("Error in getUser:", error)
        return null
      }
    },
    async getUserByEmail(email) {
      try {
        await connectDB()
        const user = await User.findOne({ email })
        if (!user) return null
        return {
          id: user._id.toString(),
          email: user.email,
          name: combineName(user.firstName, user.lastName),
          emailVerified: user.emailVerified,
          image: user.image,
        }
      } catch (error) {
        console.error("Error in getUserByEmail:", error)
        return null
      }
    },
    async getUserByAccount({ providerAccountId, provider }) {
      await connectDB()
      const account = await Account.findOne({
        provider,
        providerAccountId,
      })
      if (!account) return null
      const user = await User.findById(account.userId)
      if (!user) return null
      return {
        id: user._id.toString(),
        email: user.email,
        name: combineName(user.firstName, user.lastName),
        emailVerified: user.emailVerified,
        image: user.image,
      }
    },
    async updateUser(user) {
      await connectDB()
      const { firstName, lastName } = splitName(user.name)
      const updatedUser = await User.findByIdAndUpdate(
        user.id,
        {
          email: user.email,
          firstName,
          lastName,
          emailVerified: user.emailVerified,
          image: user.image,
        },
        { new: true }
      )
      if (!updatedUser) throw new Error("User not found")
      return {
        id: updatedUser._id.toString(),
        email: updatedUser.email,
        name: combineName(updatedUser.firstName, updatedUser.lastName),
        emailVerified: updatedUser.emailVerified,
        image: updatedUser.image,
      }
    },
    async linkAccount(account) {
      await connectDB()
      await Account.create({
        userId: account.userId,
        type: account.type,
        provider: account.provider,
        providerAccountId: account.providerAccountId,
        refresh_token: account.refresh_token,
        access_token: account.access_token,
        expires_at: account.expires_at,
        token_type: account.token_type,
        scope: account.scope,
        id_token: account.id_token,
        session_state: account.session_state,
      })
    },
    async createSession({ sessionToken, userId, expires }) {
      await connectDB()
      const session = await Session.create({
        sessionToken,
        userId,
        expires,
      })
      return {
        sessionToken: session.sessionToken,
        userId: session.userId.toString(),
        expires: session.expires,
      }
    },
    async getSessionAndUser(sessionToken) {
      try {
        await connectDB()
        const session = await Session.findOne({ sessionToken })
        if (!session) return null
        const user = await User.findById(session.userId)
        if (!user) return null
        return {
          session: {
            sessionToken: session.sessionToken,
            userId: session.userId.toString(),
            expires: session.expires,
          },
          user: {
            id: user._id.toString(),
            email: user.email,
            name: combineName(user.firstName, user.lastName),
            emailVerified: user.emailVerified,
            image: user.image,
          },
        }
      } catch (error) {
        console.error("Error in getSessionAndUser:", error)
        return null
      }
    },
    async updateSession({ sessionToken, expires }) {
      await connectDB()
      const session = await Session.findOneAndUpdate(
        { sessionToken },
        { expires },
        { new: true }
      )
      if (!session) return null
      return {
        sessionToken: session.sessionToken,
        userId: session.userId.toString(),
        expires: session.expires,
      }
    },
    async deleteSession(sessionToken) {
      await connectDB()
      await Session.deleteOne({ sessionToken })
    },
    async createVerificationToken({ identifier, token, expires }) {
      await connectDB()
      const verificationToken = await VerificationToken.create({
        identifier,
        token,
        expires,
      })
      return {
        identifier: verificationToken.identifier,
        token: verificationToken.token,
        expires: verificationToken.expires,
      }
    },
    async useVerificationToken({ identifier, token }) {
      await connectDB()
      const verificationToken = await VerificationToken.findOneAndDelete({
        identifier,
        token,
      })
      if (!verificationToken) return null
      return {
        identifier: verificationToken.identifier,
        token: verificationToken.token,
        expires: verificationToken.expires,
      }
    },
  }
}

