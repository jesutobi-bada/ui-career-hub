/**
 * Script to populate University of Ibadan departments
 * 
 * Usage:
 *   npm run populate-departments [adminEmail]
 * 
 * Example:
 *   npm run populate-departments lmjthegreat1@gmail.com
 * 
 * Note: This script requires a .env file with MONGODB_URI
 * If adminEmail is not provided, it will use the first super-admin user found
 */

import { connectDB } from "../lib/db/connect"
import Department from "../lib/db/models/Department"
import User from "../lib/db/models/User"

// University of Ibadan Departments
const departments = [
  // Faculty of Agriculture and Forestry
  { name: "Agricultural Economics", code: "AGE", faculty: "Faculty of Agriculture and Forestry" },
  { name: "Agronomy", code: "AGR", faculty: "Faculty of Agriculture and Forestry" },
  { name: "Animal Science", code: "ANS", faculty: "Faculty of Agriculture and Forestry" },
  { name: "Forest Resources Management", code: "FRM", faculty: "Faculty of Agriculture and Forestry" },
  { name: "Aquaculture and Fisheries Management", code: "AFM", faculty: "Faculty of Agriculture and Forestry" },
  { name: "Agricultural Extension and Rural Development", code: "AER", faculty: "Faculty of Agriculture and Forestry" },
  
  // Faculty of Arts
  { name: "Arabic and Islamic Studies", code: "AIS", faculty: "Faculty of Arts" },
  { name: "Communication and Language Arts", code: "CLA", faculty: "Faculty of Arts" },
  { name: "European Studies", code: "EUS", faculty: "Faculty of Arts" },
  { name: "History", code: "HIS", faculty: "Faculty of Arts" },
  { name: "Music", code: "MUS", faculty: "Faculty of Arts" },
  { name: "Philosophy", code: "PHL", faculty: "Faculty of Arts" },
  { name: "Religious Studies", code: "REL", faculty: "Faculty of Arts" },
  { name: "Theatre Arts", code: "THA", faculty: "Faculty of Arts" },
  
  // Faculty of Education
  { name: "Adult Education", code: "ADE", faculty: "Faculty of Education" },
  { name: "Guidance and Counselling", code: "GUC", faculty: "Faculty of Education" },
  { name: "Human Kinetics and Health Education", code: "HKH", faculty: "Faculty of Education" },
  { name: "Teacher Education", code: "TED", faculty: "Faculty of Education" },
  { name: "Educational Management", code: "EDM", faculty: "Faculty of Education" },
  { name: "Library and Information Science", code: "LIS", faculty: "Faculty of Education" },
  { name: "Library Archival and Information Studies", code: "LAI", faculty: "Faculty of Education" },
  { name: "Special Education", code: "SPE", faculty: "Faculty of Education" },
  
  // Faculty of Science
  { name: "Botany", code: "BOT", faculty: "Faculty of Science" },
  { name: "Chemistry", code: "CHE", faculty: "Faculty of Science" },
  { name: "Computer Science", code: "CSC", faculty: "Faculty of Science" },
  { name: "Geology", code: "GEO", faculty: "Faculty of Science" },
  { name: "Mathematics", code: "MAT", faculty: "Faculty of Science" },
  { name: "Microbiology", code: "MCB", faculty: "Faculty of Science" },
  { name: "Physics", code: "PHY", faculty: "Faculty of Science" },
  { name: "Statistics", code: "STA", faculty: "Faculty of Science" },
  { name: "Zoology", code: "ZOO", faculty: "Faculty of Science" },
  
  // Faculty of The Social Sciences
  { name: "Economics", code: "ECO", faculty: "Faculty of The Social Sciences" },
  { name: "Geography", code: "GEG", faculty: "Faculty of The Social Sciences" },
  { name: "Psychology", code: "PSY", faculty: "Faculty of The Social Sciences" },
  { name: "Sociology", code: "SOC", faculty: "Faculty of The Social Sciences" },
  { name: "Political Science", code: "POL", faculty: "Faculty of The Social Sciences" },
  
  // Faculty of Technology
  { name: "Electrical and Electronic Engineering", code: "EEE", faculty: "Faculty of Technology" },
  { name: "Mechanical Engineering", code: "MEE", faculty: "Faculty of Technology" },
  { name: "Industrial and Production Engineering", code: "IPE", faculty: "Faculty of Technology" },
  { name: "Civil Engineering", code: "CVE", faculty: "Faculty of Technology" },
  { name: "Petroleum Engineering", code: "PEE", faculty: "Faculty of Technology" },
  
  // College of Medicine
  { name: "Biochemistry", code: "BCH", faculty: "College of Medicine" },
  { name: "Human Nutrition", code: "HUN", faculty: "College of Medicine" },
  { name: "Human Nutrition and Dietetics", code: "HND", faculty: "College of Medicine" },
  { name: "Medicine", code: "MED", faculty: "College of Medicine" },
  { name: "Obstetrics and Gynaecology", code: "OBG", faculty: "College of Medicine" },
  { name: "Paediatrics", code: "PAE", faculty: "College of Medicine" },
  { name: "Physiology", code: "PHY", faculty: "College of Medicine" },
  { name: "Surgery", code: "SUR", faculty: "College of Medicine" },
  
  // Other Faculties
  { name: "Law", code: "LAW", faculty: "Faculty of Law" },
  { name: "Veterinary Medicine", code: "VET", faculty: "Faculty of Veterinary Medicine" },
  { name: "Pharmaceutics and Industrial Pharmacy", code: "PIP", faculty: "Faculty of Pharmacy" },
  { name: "Architecture", code: "ARC", faculty: "Faculty of Environmental Design & Management" },
  { name: "Estate Management", code: "ESM", faculty: "Faculty of Environmental Design & Management" },
  { name: "Urban and Regional Planning", code: "URP", faculty: "Faculty of Environmental Design & Management" },
  { name: "Renewable Natural Resources", code: "RNR", faculty: "Faculty of Renewable Natural Resources" },
  { name: "Economics and Management Sciences", code: "EMS", faculty: "Faculty of Economics and Management Sciences" },
]

async function populateDepartments() {
  const args = process.argv.slice(2)
  const adminEmail = args[0]

  // Verify MONGODB_URI is set
  if (!process.env.MONGODB_URI) {
    console.error("❌ Error: MONGODB_URI environment variable is not set!")
    console.error("   Please make sure your .env file exists and contains MONGODB_URI")
    process.exit(1)
  }

  try {
    console.log("🔌 Connecting to MongoDB...")
    await connectDB()

    // Find admin user
    let adminUser
    if (adminEmail) {
      adminUser = await User.findOne({ 
        email: adminEmail.toLowerCase().trim(),
        role: { $in: ["admin", "super-admin"] }
      })
      if (!adminUser) {
        console.error(`❌ Error: No admin user found with email ${adminEmail}`)
        console.error("   Please provide a valid admin email or create an admin user first")
        process.exit(1)
      }
    } else {
      // Find first super-admin or admin
      adminUser = await User.findOne({ 
        role: { $in: ["admin", "super-admin"] }
      }).sort({ createdAt: 1 })
      
      if (!adminUser) {
        console.error("❌ Error: No admin user found in database")
        console.error("   Please create an admin user first using: npm run create-admin")
        console.error("   Or provide an admin email: npm run populate-departments <adminEmail>")
        process.exit(1)
      }
    }

    console.log(`✅ Using admin user: ${adminUser.email} (${adminUser.role})`)
    console.log(`\n📚 Populating ${departments.length} departments...\n`)

    let created = 0
    let skipped = 0
    let errors = 0

    for (const dept of departments) {
      try {
        // Check if department already exists by name or code
        const existing = await Department.findOne({
          $or: [
            { name: dept.name },
            { code: dept.code }
          ]
        })

        if (existing) {
          console.log(`⏭️  Skipped: ${dept.name} (${dept.code}) - already exists`)
          skipped++
          continue
        }

        // Create department
        await Department.create({
          name: dept.name,
          code: dept.code,
          description: `${dept.name} - ${dept.faculty}`,
          isActive: true,
          createdBy: adminUser._id,
        })

        console.log(`✅ Created: ${dept.name} (${dept.code})`)
        created++
      } catch (error: any) {
        console.error(`❌ Error creating ${dept.name}: ${error.message}`)
        errors++
      }
    }

    console.log("\n" + "=".repeat(50))
    console.log("📊 Summary:")
    console.log(`   ✅ Created: ${created}`)
    console.log(`   ⏭️  Skipped: ${skipped}`)
    console.log(`   ❌ Errors: ${errors}`)
    console.log("=".repeat(50))

    if (errors > 0) {
      console.log("\n⚠️  Some departments could not be created. Check the errors above.")
      process.exit(1)
    }

    console.log("\n✅ Department population completed successfully!")
    process.exit(0)
  } catch (error: any) {
    console.error("❌ Error populating departments:", error.message)
    process.exit(1)
  }
}

populateDepartments()

