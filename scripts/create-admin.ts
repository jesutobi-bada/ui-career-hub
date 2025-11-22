/**
 * Script to create an admin user
 * 
 * Usage:
 *   npm run create-admin <email> <password> <firstName> <lastName>
 * 
 * Example:
 *   npm run create-admin admin@example.com Admin123! Admin User
 * 
 * Note: This script requires a .env file with MONGODB_URI
 * The --require dotenv/config flag in package.json loads .env automatically
 */

// Import modules (dotenv is loaded via --require flag in npm script)
import { connectDB } from "../lib/db/connect"
import User from "../lib/db/models/User"
import bcrypt from "bcryptjs"

async function createAdmin() {
  const args = process.argv.slice(2)

  if (args.length < 4) {
    console.error("Usage: npx tsx scripts/create-admin.ts <email> <password> <firstName> <lastName>")
    console.error("Example: npx tsx scripts/create-admin.ts admin@example.com Admin123! Admin User")
    process.exit(1)
  }

  const [email, password, firstName, lastName] = args

  // Verify MONGODB_URI is set
  if (!process.env.MONGODB_URI) {
    console.error("❌ Error: MONGODB_URI environment variable is not set!")
    console.error("   Please make sure your .env file exists and contains MONGODB_URI")
    console.error(`   Expected .env file location: ${process.cwd()}/.env`)
    process.exit(1)
  }

  try {
    console.log("🔌 Connecting to MongoDB...")
    await connectDB()

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase().trim() })
    if (existingUser) {
      console.error(`User with email ${email} already exists!`)
      if (existingUser.role === "admin") {
        console.log("This user is already an admin.")
      } else {
        console.log(`Current role: ${existingUser.role}`)
        console.log("To make this user an admin, update the role in the database.")
      }
      process.exit(1)
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10)

    // Create super-admin user (only super-admin can be created via script)
    const adminUser = await User.create({
      email: email.toLowerCase().trim(),
      firstName,
      lastName,
      password: hashedPassword,
      role: "super-admin", // Script creates super-admin
      emailVerified: new Date(), // Auto-verify admin emails
      isActive: true, // Super-admin is always active
    })

    console.log("✅ Super-admin user created successfully!")
    console.log(`   Email: ${adminUser.email}`)
    console.log(`   Name: ${adminUser.firstName} ${adminUser.lastName}`)
    console.log(`   Role: ${adminUser.role}`)
    console.log(`   ID: ${adminUser._id}`)
    console.log("\nYou can now log in with these credentials.")
    console.log("Note: This is a super-admin account. You can create regular admin accounts from the admin dashboard.")

    process.exit(0)
  } catch (error: any) {
    console.error("❌ Error creating admin user:", error.message)
    process.exit(1)
  }
}

createAdmin()

