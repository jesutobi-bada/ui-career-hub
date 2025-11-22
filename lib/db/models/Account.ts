import mongoose, { Schema, Model } from "mongoose"
import type { IAccount } from "@/types/models"

const AccountSchema = new Schema<IAccount>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    type: {
      type: String,
      required: true,
    },
    provider: {
      type: String,
      required: true,
    },
    providerAccountId: {
      type: String,
      required: true,
    },
    refresh_token: {
      type: String,
      default: null,
    },
    access_token: {
      type: String,
      default: null,
    },
    expires_at: {
      type: Number,
      default: null,
    },
    token_type: {
      type: String,
      default: null,
    },
    scope: {
      type: String,
      default: null,
    },
    id_token: {
      type: String,
      default: null,
    },
    session_state: {
      type: String,
      default: null,
    },
  }
)

// Indexes for NextAuth
AccountSchema.index({ provider: 1, providerAccountId: 1 }, { unique: true })

const Account: Model<IAccount> =
  mongoose.models.Account || mongoose.model<IAccount>("Account", AccountSchema)

export default Account

