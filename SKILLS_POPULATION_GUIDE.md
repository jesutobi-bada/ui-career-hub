# Skills Population Guide

This guide explains how to populate the skills database with comprehensive skill categories covering various fields and disciplines.

## Prerequisites

Before running the skills population script, ensure you have:

1. ✅ MongoDB running and accessible
2. ✅ `.env` file configured with `MONGODB_URI`
3. ✅ An admin user created (see [ADMIN_CREATION_GUIDE.md](./ADMIN_CREATION_GUIDE.md))

## Method 1: Using the Script (Recommended)

This is the easiest way to populate a comprehensive skills database.

### Step 1: Install tsx (if not already installed)

The script uses `tsx` to run TypeScript files. It should already be installed, but if needed:

```bash
npm install --save-dev tsx
```

### Step 2: Run the script

You can run the script in two ways:

**Option A: With admin email (Recommended)**
```bash
npm run populate-skills <adminEmail>
```

**Example:**
```bash
npm run populate-skills admin@example.com
```

**Option B: Without admin email (Uses first admin found)**
```bash
npm run populate-skills
```

Or directly with tsx:
```bash
npx tsx --require dotenv/config scripts/populate-skills.ts <adminEmail>
```

### What the script does:

- ✅ Connects to MongoDB
- ✅ Finds an admin user (by email or first admin in database)
- ✅ Checks for existing skills (case-insensitive by name)
- ✅ Skips skills that already exist (prevents duplicates)
- ✅ Creates new skills with:
  - Skill name
  - Category assignment
  - `createdBy` reference to admin user
- ✅ Shows progress with dots and checkmarks
- ✅ Provides summary statistics

### Skills Categories Included:

The script populates skills from the following categories:

#### Technology Skills
- **Frontend Development** (10 skills): HTML5, CSS3, JavaScript, React.js, Next.js, Vue.js, Angular, TypeScript, Tailwind CSS, Bootstrap
- **Backend Development** (15 skills): Node.js, Express.js, NestJS, Python, Django, Flask, PHP, Laravel, Go, Java, Spring Boot, RESTful API, Microservices
- **Database Management** (7 skills): SQL, PostgreSQL, MySQL, MongoDB, Redis, Database Optimization, Data Modeling
- **DevOps & Cloud** (13 skills): Git, GitHub, GitLab, Docker, Kubernetes, CI/CD, Jenkins, AWS, Azure, GCP, Terraform, Ansible
- **Mobile Development** (8 skills): React Native, Flutter, Dart, Android, Kotlin, iOS, Swift

#### Specialized Skills by Faculty

**Faculty of The Social Sciences:**
- **Economics** (12 skills): Econometric Modeling, Time-Series Analysis, Financial Forecasting, EViews, R, Python, Policy Analysis, Value Chain Analysis
- **Geography** (9 skills): GIS, ArcGIS Pro, QGIS, Remote Sensing, Satellite Imagery, Cartography, Spatial Statistics
- **Psychology** (9 skills): Experimental Design, A/B Testing, Qualitative Research, NVivo, Psychometric Assessment, Counselling Techniques, CBT, TFP

**Faculty of Technology:**
- **Mechanical Engineering** (9 skills): FEA, Thermodynamics, Material Science, AutoCAD, SolidWorks, CATIA, CNC Machining, Industrial Robotics
- **Civil Engineering** (7 skills): Structural Analysis, STAAD Pro, SAP2000, Construction Management, Quantity Surveying, BIM, Geotechnical Design
- **Electrical Engineering** (9 skills): Circuit Design, Altium Designer, Power Systems, PLC Programming, RF Engineering, Embedded Systems

**College of Medicine & Pharmacy:**
- **Medicine** (9 skills): EHR Systems, HIPAA Compliance, Clinical Triage, Biostatistics, SPSS, Medical Imaging
- **Pharmacy** (7 skills): Compounding, Medication Therapy Management, Pharmacovigilance, Sterile Technique, Pharmaceutical Sales
- **Public Health** (5 skills): Epidemiological Methods, Health Informatics, Health Policy, Community Health Assessment, Disease Surveillance

**Faculty of Agriculture:**
- **Agriculture** (12 skills): Precision Agriculture, Remote Sensing, Pest Management, Soil Testing, Hydroponics, Vertical Farming, Veterinary Diagnostics, Livestock Nutrition

**Faculty of Arts:**
- **Communication** (8 skills): Journalism, AP Style, Broadcast Production, Video/Audio Editing, Crisis Communication, Digital Storytelling, SEO Writing
- **Music** (9 skills): DAW, Pro Tools, Ableton, Logic Pro, Scoring Software, Sibelius, Audio Mixing, Mastering, Live Sound
- **Theatre Arts** (8 skills): Set Design, Costume Design, Vectorworks, Stage Lighting, Directing, Choreography, Playwriting

**General Skills:**
- **General** (15 skills): Project Management, Agile, Scrum, Team Leadership, Problem Solving, Machine Learning, AI, Data Science, UI/UX Design, Figma, Adobe XD

**Cybersecurity:**
- **Cybersecurity** (8 skills): Vulnerability Assessment, Network Auditing, Firewall Configuration, Penetration Testing, Ethical Hacking, SIEM Tools, Splunk, Elastic Stack

**Total: ~249 skills across multiple categories**

## Expected Output

When the script runs successfully, you'll see:

```
🔌 Connecting to MongoDB...
✅ Using admin user: admin@example.com (super-admin)

🛠️  Populating skills database...
   Total skills to add: 249

⚠️  Warning: Database already contains 50 skills
   This script will skip existing skills and only add new ones

✓✓✓.✓✓.✓✓✓.✓✓✓.✓✓✓✓.✓✓✓✓✓✓.✓✓✓✓✓✓✓✓✓✓✓✓✓✓✓✓✓✓✓✓✓✓✓✓✓✓✓✓✓✓✓✓...

📊 Summary:
   ✅ Successfully added: 199 skills
   ⏭️  Skipped (already exists): 50 skills
   📈 Total skills in database: 249

✨ Skills population completed!
```

## Duplicate Prevention

The script automatically prevents duplicates by checking:

1. **Skill name** (case-insensitive match)

If a skill with the same name already exists (regardless of case), it will be skipped.

## Troubleshooting

### Error: "MONGODB_URI environment variable is not set"

**Solution:**
- Check that your `.env` file exists in the project root
- Verify it contains `MONGODB_URI=mongodb://...`
- Restart the terminal/command prompt after creating `.env`

### Error: "No admin user found in database"

**Solution:**
1. Create an admin user first:
   ```bash
   npm run create-admin admin@example.com Admin123! Admin User
   ```
2. Then run the skills population script:
   ```bash
   npm run populate-skills admin@example.com
   ```

### Error: "Cannot connect to MongoDB"

**Solution:**
- Ensure MongoDB is running
- Check your `MONGODB_URI` connection string
- Verify network access to MongoDB
- Test connection: `mongosh <your-mongodb-uri>`

### Some skills already exist

**This is normal!** The script is designed to skip existing skills. If you see skipped skills, they were already in your database. This allows you to safely re-run the script.

## After Populating Skills

1. **Verify in Database:**
   ```javascript
   // In MongoDB shell or Compass
   db.skills.countDocuments()
   // Should show total count (~249)
   
   db.skills.find().sort({ category: 1, name: 1 })
   // View all skills by category
   
   db.skills.distinct("category")
   // List all categories
   ```

2. **Access via Admin Dashboard:**
   - Login as admin at `/admin`
   - Navigate to Skills management
   - View, edit, or add more skills manually
   - Filter skills by category

3. **Students Can Use Skills:**
   - Skills will appear in student profile forms
   - Available for job matching and recommendations
   - Used in job filtering/search
   - Employers can require specific skills for jobs

## Manual Skill Management

If you need to add, edit, or remove skills manually:

### Via Admin Dashboard (Recommended)

1. Login as admin
2. Go to `/admin`
3. Navigate to Skills section
4. Add/edit skills through the UI
5. Assign categories when creating skills

### Via Database (Advanced)

```javascript
// Add a skill
db.skills.insertOne({
  name: "New Skill",
  category: "General",
  createdBy: ObjectId("..."), // Admin user ID
  createdAt: new Date(),
  updatedAt: new Date()
})

// Update a skill
db.skills.updateOne(
  { name: "JavaScript" },
  { $set: { category: "Frontend Development" } }
)

// Find skills by category
db.skills.find({ category: "Frontend Development" })
```

## Re-running the Script

You can safely re-run the script multiple times:

- ✅ **Existing skills** will be skipped (case-insensitive)
- ✅ **New skills** (if script is updated) will be added
- ✅ **No data loss** - existing skills remain unchanged

This is useful if:
- The script is updated with new skills
- Skills were accidentally deleted
- You need to sync skills across environments

## Customizing Skills

To add custom skills to the script:

1. Open `scripts/populate-skills.ts`
2. Find the `skills` array
3. Add your skill object:
   ```typescript
   { 
     name: "Your Skill Name", 
     category: "Your Category" 
   }
   ```
4. Run the script again

### Adding New Categories

If you want to add a new category:

1. Add skills with the new category name in the script
2. Run the script
3. The category will automatically appear in the admin dashboard

## Skill Categories Best Practices

When adding new skills:

1. **Choose appropriate category** - Match existing categories when possible
2. **Use descriptive names** - Be specific (e.g., "React.js" not just "React")
3. **Consider variations** - The script uses case-insensitive matching, but avoid duplicates like "JavaScript" and "Javascript"
4. **Group related skills** - Use consistent category names

## Example Workflow

```bash
# 1. Create admin user (if not exists)
npm run create-admin admin@ui.edu.ng AdminPass123! Admin User

# 2. Populate skills
npm run populate-skills lmjthegreat1@gmail.com

# 3. Verify in MongoDB
mongosh mongodb://localhost:27017/ui-career-hub
> db.skills.countDocuments()
249

> db.skills.distinct("category")
[
  "Frontend Development",
  "Backend Development",
  "Database Management",
  ...
]

# 4. Login to admin dashboard
# Visit http://localhost:3000/admin
# View skills in the admin interface
# Filter by category to explore
```

## Notes

- ⚠️ **Skill names are case-insensitive** for duplicate detection
- ⚠️ **Categories help organize skills** - Use consistent naming
- ⚠️ **Skills are active by default** - Can be filtered in UI
- ✅ **Idempotent** - Safe to run multiple times
- ✅ **No data loss** - Existing skills are preserved
- ✅ **Comprehensive coverage** - Includes skills from multiple faculties and disciplines

## Integration with Job Platform

Populated skills are used throughout the platform:

1. **Student Profiles:**
   - Students can select skills from the populated list
   - Skills appear in searchable dropdowns
   - Used for job matching

2. **Job Postings:**
   - Employers can require specific skills
   - Skills appear in job cards and detail pages
   - Used for filtering job searches

3. **Job Recommendations:**
   - Skills match students to relevant jobs
   - Algorithm considers student skills vs job requirements

4. **Analytics:**
   - Track most popular skills
   - Identify skill gaps
   - Analyze skill trends

## Support

If you encounter issues:

1. Check the [Troubleshooting](#troubleshooting) section above
2. Verify MongoDB connection
3. Ensure admin user exists
4. Check script output for specific error messages
5. Verify skill names don't have unexpected characters

