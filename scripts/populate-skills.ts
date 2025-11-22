/**
 * Script to populate skills database
 * 
 * Usage:
 *   npm run populate-skills [adminEmail]
 * 
 * Example:
 *   npm run populate-skills lmjthegreat1@gmail.com
 * 
 * Note: This script requires a .env file with MONGODB_URI
 * If adminEmail is not provided, it will use the first super-admin user found
 */

import { connectDB } from "../lib/db/connect"
import Skill from "../lib/db/models/Skill"
import User from "../lib/db/models/User"

// Skills organized by category
const skills = [
  // Frontend Development
  { name: "HTML5", category: "Frontend Development" },
  { name: "CSS3", category: "Frontend Development" },
  { name: "JavaScript (ES6+)", category: "Frontend Development" },
  { name: "React.js", category: "Frontend Development" },
  { name: "Next.js", category: "Frontend Development" },
  { name: "Vue.js", category: "Frontend Development" },
  { name: "Angular", category: "Frontend Development" },
  { name: "TypeScript", category: "Frontend Development" },
  { name: "Tailwind CSS", category: "Frontend Development" },
  { name: "Bootstrap", category: "Frontend Development" },

  // Backend Development
  { name: "Node.js", category: "Backend Development" },
  { name: "Express.js", category: "Backend Development" },
  { name: "NestJS", category: "Backend Development" },
  { name: "Python", category: "Backend Development" },
  { name: "Django", category: "Backend Development" },
  { name: "Flask", category: "Backend Development" },
  { name: "PHP", category: "Backend Development" },
  { name: "Laravel", category: "Backend Development" },
  { name: "Go (Golang)", category: "Backend Development" },
  { name: "Java", category: "Backend Development" },
  { name: "Spring Boot", category: "Backend Development" },
  { name: "RESTful API Design", category: "Backend Development" },
  { name: "Microservices Architecture", category: "Backend Development" },

  // Database Management
  { name: "SQL", category: "Database Management" },
  { name: "PostgreSQL", category: "Database Management" },
  { name: "MySQL", category: "Database Management" },
  { name: "MongoDB", category: "Database Management" },
  { name: "Redis", category: "Database Management" },
  { name: "Database Optimization", category: "Database Management" },
  { name: "Data Modeling", category: "Database Management" },

  // DevOps & Cloud
  { name: "Git", category: "DevOps & Cloud" },
  { name: "GitHub", category: "DevOps & Cloud" },
  { name: "GitLab", category: "DevOps & Cloud" },
  { name: "Docker", category: "DevOps & Cloud" },
  { name: "Kubernetes", category: "DevOps & Cloud" },
  { name: "CI/CD Pipelines", category: "DevOps & Cloud" },
  { name: "Jenkins", category: "DevOps & Cloud" },
  { name: "GitLab CI", category: "DevOps & Cloud" },
  { name: "AWS", category: "DevOps & Cloud" },
  { name: "Azure", category: "DevOps & Cloud" },
  { name: "GCP", category: "DevOps & Cloud" },
  { name: "Terraform", category: "DevOps & Cloud" },
  { name: "Ansible", category: "DevOps & Cloud" },

  // Mobile Development
  { name: "React Native", category: "Mobile Development" },
  { name: "Flutter", category: "Mobile Development" },
  { name: "Dart", category: "Mobile Development" },
  { name: "Android Development", category: "Mobile Development" },
  { name: "Kotlin", category: "Mobile Development" },
  { name: "Java (Android)", category: "Mobile Development" },
  { name: "iOS Development", category: "Mobile Development" },
  { name: "Swift", category: "Mobile Development" },

  // Cybersecurity
  { name: "Vulnerability Assessment", category: "Cybersecurity" },
  { name: "Network Auditing", category: "Cybersecurity" },
  { name: "Firewall Configuration", category: "Cybersecurity" },
  { name: "Penetration Testing", category: "Cybersecurity" },
  { name: "Ethical Hacking", category: "Cybersecurity" },
  { name: "SIEM Tools", category: "Cybersecurity" },
  { name: "Splunk", category: "Cybersecurity" },
  { name: "Elastic Stack", category: "Cybersecurity" },

  // Economics
  { name: "Econometric Modeling", category: "Economics" },
  { name: "Time-Series Analysis", category: "Economics" },
  { name: "Financial Forecasting", category: "Economics" },
  { name: "EViews", category: "Economics" },
  { name: "R (Statistical Analysis)", category: "Economics" },
  { name: "Python (Statistical Modeling)", category: "Economics" },
  { name: "Policy Impact Evaluation", category: "Economics" },
  { name: "Farm Financial Analysis", category: "Economics" },
  { name: "Microfinance", category: "Economics" },
  { name: "Agricultural Credit", category: "Economics" },
  { name: "Value Chain Analysis", category: "Economics" },
  { name: "Agricultural Policy Analysis", category: "Economics" },

  // Geography
  { name: "GIS", category: "Geography" },
  { name: "ArcGIS Pro", category: "Geography" },
  { name: "QGIS", category: "Geography" },
  { name: "Remote Sensing", category: "Geography" },
  { name: "Satellite Imagery Analysis", category: "Geography" },
  { name: "Cartography", category: "Geography" },
  { name: "Map Production", category: "Geography" },
  { name: "Spatial Statistics", category: "Geography" },
  { name: "GPS Field Data Collection", category: "Geography" },

  // Psychology
  { name: "Experimental Design", category: "Psychology" },
  { name: "A/B Testing", category: "Psychology" },
  { name: "Qualitative Research", category: "Psychology" },
  { name: "NVivo", category: "Psychology" },
  { name: "Psychometric Assessment", category: "Psychology" },
  { name: "Counselling Techniques", category: "Psychology" },
  { name: "CBT (Cognitive Behavioral Therapy)", category: "Psychology" },
  { name: "TFP (Transference-Focused Psychotherapy)", category: "Psychology" },
  { name: "Organizational Behaviour Analysis", category: "Psychology" },

  // Mechanical Engineering
  { name: "FEA (Finite Element Analysis)", category: "Mechanical Engineering" },
  { name: "Thermodynamics Modeling", category: "Mechanical Engineering" },
  { name: "Material Science", category: "Mechanical Engineering" },
  { name: "AutoCAD", category: "Mechanical Engineering" },
  { name: "SolidWorks", category: "Mechanical Engineering" },
  { name: "CATIA", category: "Mechanical Engineering" },
  { name: "CNC Machining", category: "Mechanical Engineering" },
  { name: "Tooling", category: "Mechanical Engineering" },
  { name: "Industrial Robotics", category: "Mechanical Engineering" },

  // Civil Engineering
  { name: "Structural Analysis", category: "Civil Engineering" },
  { name: "STAAD Pro", category: "Civil Engineering" },
  { name: "SAP2000", category: "Civil Engineering" },
  { name: "Construction Site Management", category: "Civil Engineering" },
  { name: "Quantity Surveying", category: "Civil Engineering" },
  { name: "BIM (Building Information Modeling)", category: "Civil Engineering" },
  { name: "Geotechnical Design", category: "Civil Engineering" },

  // Electrical Engineering
  { name: "Circuit Design", category: "Electrical Engineering" },
  { name: "Altium Designer", category: "Electrical Engineering" },
  { name: "Power Systems Analysis", category: "Electrical Engineering" },
  { name: "PLC Programming", category: "Electrical Engineering" },
  { name: "Siemens PLC", category: "Electrical Engineering" },
  { name: "Allen-Bradley PLC", category: "Electrical Engineering" },
  { name: "RF Engineering", category: "Electrical Engineering" },
  { name: "Embedded Systems Programming", category: "Electrical Engineering" },
  { name: "C/C++ (Embedded)", category: "Electrical Engineering" },

  // Medicine/Clinical Science
  { name: "EHR (Electronic Health Record) Systems", category: "Medicine" },
  { name: "Patient Data Confidentiality", category: "Medicine" },
  { name: "HIPAA Compliance", category: "Medicine" },
  { name: "GDPR Compliance", category: "Medicine" },
  { name: "Clinical Triage", category: "Medicine" },
  { name: "Biostatistics", category: "Medicine" },
  { name: "SPSS", category: "Medicine" },
  { name: "R (Biostatistics)", category: "Medicine" },
  { name: "Medical Imaging Interpretation", category: "Medicine" },

  // Pharmacy
  { name: "Compounding Pharmaceuticals", category: "Pharmacy" },
  { name: "Medication Therapy Management (MTM)", category: "Pharmacy" },
  { name: "Pharmacovigilance", category: "Pharmacy" },
  { name: "Drug Safety Monitoring", category: "Pharmacy" },
  { name: "Sterile Technique", category: "Pharmacy" },
  { name: "Pharmaceutical Sales", category: "Pharmacy" },
  { name: "Pharmaceutical Marketing", category: "Pharmacy" },

  // Public Health
  { name: "Epidemiological Methods", category: "Public Health" },
  { name: "Health Informatics", category: "Public Health" },
  { name: "Health Policy Drafting", category: "Public Health" },
  { name: "Community Health Assessment", category: "Public Health" },
  { name: "Disease Surveillance Systems", category: "Public Health" },

  // Agriculture
  { name: "Precision Agriculture", category: "Agriculture" },
  { name: "Remote Sensing (Agriculture)", category: "Agriculture" },
  { name: "Pest Management", category: "Agriculture" },
  { name: "Disease Management", category: "Agriculture" },
  { name: "Soil Fertility Testing", category: "Agriculture" },
  { name: "Hydroponics", category: "Agriculture" },
  { name: "Vertical Farming", category: "Agriculture" },
  { name: "Veterinary Diagnostics", category: "Agriculture" },
  { name: "Livestock Nutrition Formulation", category: "Agriculture" },
  { name: "Breeding Program Management", category: "Agriculture" },
  { name: "Poultry Farm Operations", category: "Agriculture" },
  { name: "Dairy Farm Operations", category: "Agriculture" },

  // Communication & Language Arts
  { name: "Journalism", category: "Communication" },
  { name: "AP Style Writing", category: "Communication" },
  { name: "Broadcast Production", category: "Communication" },
  { name: "Video Editing", category: "Communication" },
  { name: "Audio Editing", category: "Communication" },
  { name: "Crisis Communication Strategy", category: "Communication" },
  { name: "Digital Storytelling", category: "Communication" },
  { name: "SEO Writing", category: "Communication" },

  // Music
  { name: "DAW (Digital Audio Workstation)", category: "Music" },
  { name: "Pro Tools", category: "Music" },
  { name: "Ableton", category: "Music" },
  { name: "Logic Pro", category: "Music" },
  { name: "Scoring & Notation Software", category: "Music" },
  { name: "Sibelius", category: "Music" },
  { name: "Audio Mixing", category: "Music" },
  { name: "Audio Mastering", category: "Music" },
  { name: "Live Sound Engineering", category: "Music" },

  // Theatre Arts
  { name: "Set Design", category: "Theatre Arts" },
  { name: "Costume Design", category: "Theatre Arts" },
  { name: "Vectorworks", category: "Theatre Arts" },
  { name: "Stage Lighting Design", category: "Theatre Arts" },
  { name: "Directing", category: "Theatre Arts" },
  { name: "Choreography", category: "Theatre Arts" },
  { name: "Playwriting", category: "Theatre Arts" },
  { name: "Script Analysis", category: "Theatre Arts" },

  // Additional General Skills
  { name: "Project Management", category: "General" },
  { name: "Agile Methodology", category: "General" },
  { name: "Scrum", category: "General" },
  { name: "Team Leadership", category: "General" },
  { name: "Problem Solving", category: "General" },
  { name: "Critical Thinking", category: "General" },
  { name: "Communication Skills", category: "General" },
  { name: "Technical Writing", category: "General" },
  { name: "Data Analysis", category: "General" },
  { name: "Machine Learning", category: "General" },
  { name: "Artificial Intelligence", category: "General" },
  { name: "Deep Learning", category: "General" },
  { name: "Data Science", category: "General" },
  { name: "Business Analysis", category: "General" },
  { name: "UI/UX Design", category: "General" },
  { name: "Figma", category: "General" },
  { name: "Adobe XD", category: "General" },
  { name: "Sketch", category: "General" },
]

async function populateSkills() {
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
        console.error("   Or provide an admin email: npm run populate-skills <adminEmail>")
        process.exit(1)
      }
    }

    console.log(`✅ Using admin user: ${adminUser.email} (${adminUser.role})`)
    console.log(`\n🛠️  Populating skills database...`)
    console.log(`   Total skills to add: ${skills.length}`)

    // Check for existing skills
    const existingSkills = await Skill.countDocuments()
    if (existingSkills > 0) {
      console.log(`\n⚠️  Warning: Database already contains ${existingSkills} skills`)
      console.log("   This script will skip existing skills and only add new ones")
    }

    let addedCount = 0
    let skippedCount = 0
    let errorCount = 0

    // Process each skill
    for (const skillData of skills) {
      try {
        // Check if skill already exists (case-insensitive)
        const existing = await Skill.findOne({
          name: { $regex: new RegExp(`^${skillData.name}$`, "i") }
        })

        if (existing) {
          skippedCount++
          process.stdout.write(".")
        } else {
          // Create new skill
          await Skill.create({
            name: skillData.name,
            category: skillData.category,
            createdBy: adminUser._id
          })
          addedCount++
          process.stdout.write("✓")
        }
      } catch (error) {
        errorCount++
        process.stdout.write("✗")
        const errMsg = error instanceof Error ? error.message : String(error)
        console.error(`\n   Error adding skill "${skillData.name}":`, errMsg)
      }
    }

    // Summary
    console.log("\n\n📊 Summary:")
    console.log(`   ✅ Successfully added: ${addedCount} skills`)
    console.log(`   ⏭️  Skipped (already exists): ${skippedCount} skills`)
    if (errorCount > 0) {
      console.log(`   ❌ Errors: ${errorCount} skills`)
    }
    console.log(`   📈 Total skills in database: ${await Skill.countDocuments()}`)

    console.log("\n✨ Skills population completed!")
    process.exit(0)
  } catch (error) {
    const errMsg = error instanceof Error ? error.message : String(error)
    const errStack = error instanceof Error ? error.stack : undefined
    console.error("\n❌ Fatal error:", errMsg)
    if (errStack) {
      console.error(errStack)
    }
    process.exit(1)
  }
}

// Run the script
populateSkills()