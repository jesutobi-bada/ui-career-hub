/**
 * Script to check which database the app is connecting to
 * 
 * Usage:
 *   npm run check-database
 */

import { connectDB } from "../lib/db/connect"
import User from "../lib/db/models/User"

async function checkDatabase() {
  // Verify MONGODB_URI is set
  if (!process.env.MONGODB_URI) {
    console.error("❌ Error: MONGODB_URI environment variable is not set!")
    process.exit(1)
  }

  console.log("🔍 Checking database connection...")
  console.log(`📝 MONGODB_URI from .env: ${process.env.MONGODB_URI.replace(/\/\/[^:]+:[^@]+@/, "//***:***@")}`)
  
  // Extract database name from URI
  const uriMatch = process.env.MONGODB_URI.match(/mongodb:\/\/[^\/]+\/([^?]+)/)
  const dbNameFromUri = uriMatch ? uriMatch[1] : "unknown"
  console.log(`📦 Database name from URI: ${dbNameFromUri}`)

  try {
    console.log("\n🔌 Connecting to MongoDB...")
    await connectDB()

    // Get the actual database name from the connection
    const mongoose = await import("mongoose")
    const actualDbName = mongoose.default.connection.db?.databaseName || "unknown"
    console.log(`✅ Connected to database: ${actualDbName}`)

    // Verify database names match
    if (actualDbName !== dbNameFromUri) {
      console.warn(`⚠️  WARNING: Database name mismatch!`)
      console.warn(`   Expected: ${dbNameFromUri}`)
      console.warn(`   Actual: ${actualDbName}`)
    } else {
      console.log(`✅ Database name matches: ${actualDbName}`)
    }

    // List all collections in the database
    const collections = await mongoose.default.connection.db?.listCollections().toArray()
    console.log(`\n📚 Collections in database:`)
    if (collections && collections.length > 0) {
      collections.forEach(col => {
        console.log(`   - ${col.name}`)
      })
    } else {
      console.log(`   (no collections found)`)
    }

    // Check if users exist
    const userCount = await User.countDocuments()
    console.log(`\n👥 Users in database: ${userCount}`)

    // List admin users
    const adminUsers = await User.find({ 
      role: { $in: ["admin", "super-admin"] } 
    }).select("email firstName lastName role emailVerified isActive")
    
    if (adminUsers.length > 0) {
      console.log(`\n🔑 Admin/Super-admin users:`)
      adminUsers.forEach(user => {
        console.log(`   - ${user.email} (${user.role}) - Verified: ${!!user.emailVerified} - Active: ${user.isActive}`)
      })
    } else {
      console.log(`\n⚠️  No admin users found in database`)
    }

    process.exit(0)
  } catch (error: any) {
    console.error("❌ Error checking database:", error.message)
    console.error(error)
    process.exit(1)
  }
}

checkDatabase()

