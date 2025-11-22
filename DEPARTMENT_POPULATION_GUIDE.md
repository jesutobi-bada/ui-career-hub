# Department Population Guide

This guide explains how to populate the University of Ibadan academic departments database.

## Prerequisites

Before running the department population script, ensure you have:

1. ✅ MongoDB running and accessible
2. ✅ `.env` file configured with `MONGODB_URI`
3. ✅ An admin user created (see [ADMIN_CREATION_GUIDE.md](./ADMIN_CREATION_GUIDE.md))

## Method 1: Using the Script (Recommended)

This is the easiest way to populate all University of Ibadan departments.

### Step 1: Install tsx (if not already installed)

The script uses `tsx` to run TypeScript files. It should already be installed, but if needed:

```bash
npm install --save-dev tsx
```

### Step 2: Run the script

You can run the script in two ways:

**Option A: With admin email (Recommended)**
```bash
npm run populate-departments <adminEmail>
```

**Example:**
```bash
npm run populate-departments admin@example.com
```

**Option B: Without admin email (Uses first admin found)**
```bash
npm run populate-departments
```

Or directly with tsx:
```bash
npx tsx --require dotenv/config scripts/populate-departments.ts <adminEmail>
```

### What the script does:

- ✅ Connects to MongoDB
- ✅ Finds an admin user (by email or first admin in database)
- ✅ Checks for existing departments (by name or code)
- ✅ Skips departments that already exist (prevents duplicates)
- ✅ Creates new departments with:
  - Department name
  - Department code (unique)
  - Faculty information
  - `isActive: true`
  - `createdBy` reference to admin user
- ✅ Shows progress and summary

### Departments Included:

The script populates departments from the following faculties:

- **Faculty of Agriculture and Forestry** (6 departments)
- **Faculty of Arts** (8 departments)
- **Faculty of Education** (8 departments)
- **Faculty of Science** (9 departments)
- **Faculty of The Social Sciences** (5 departments)
- **Faculty of Technology** (5 departments)
- **College of Medicine** (8 departments)
- **Other Faculties** (7 departments):
  - Faculty of Law
  - Faculty of Veterinary Medicine
  - Faculty of Pharmacy
  - Faculty of Environmental Design & Management
  - Faculty of Renewable Natural Resources
  - Faculty of Economics and Management Sciences

**Total: ~56 departments**

## Expected Output

When the script runs successfully, you'll see:

```
🔌 Connecting to MongoDB...
✅ Using admin user: admin@example.com (super-admin)

📚 Populating 56 departments...

✅ Created: Agricultural Economics (AGE)
✅ Created: Agronomy (AGR)
⏭️  Skipped: Animal Science (ANS) - already exists
...

==================================================
📊 Summary:
   ✅ Created: 52
   ⏭️  Skipped: 4
   ❌ Errors: 0
==================================================

✅ Department population completed successfully!
```

## Duplicate Prevention

The script automatically prevents duplicates by checking:

1. **Department name** (exact match)
2. **Department code** (exact match)

If a department with the same name or code already exists, it will be skipped.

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
2. Then run the department population script:
   ```bash
   npm run populate-departments admin@example.com
   ```

### Error: "Cannot connect to MongoDB"

**Solution:**
- Ensure MongoDB is running
- Check your `MONGODB_URI` connection string
- Verify network access to MongoDB
- Test connection: `mongosh <your-mongodb-uri>`

### Some departments already exist

**This is normal!** The script is designed to skip existing departments. If you see skipped departments, they were already in your database.

## After Populating Departments

1. **Verify in Database:**
   ```javascript
   // In MongoDB shell or Compass
   db.departments.countDocuments()
   // Should show total count
   
   db.departments.find().sort({ name: 1 })
   // View all departments
   ```

2. **Access via Admin Dashboard:**
   - Login as admin at `/admin`
   - Navigate to Departments management
   - View, edit, or add more departments manually

3. **Students Can Use Departments:**
   - Departments will appear in student profile forms
   - Available in job filtering/search
   - Used in job recommendations

## Manual Department Management

If you need to add, edit, or remove departments manually:

### Via Admin Dashboard (Recommended)

1. Login as admin
2. Go to `/admin`
3. Navigate to Departments section
4. Add/edit departments through the UI

### Via Database (Advanced)

```javascript
// Add a department
db.departments.insertOne({
  name: "New Department",
  code: "NEW",
  description: "Department description",
  isActive: true,
  createdBy: ObjectId("..."), // Admin user ID
  createdAt: new Date(),
  updatedAt: new Date()
})

// Update a department
db.departments.updateOne(
  { code: "CSC" },
  { $set: { name: "Updated Name" } }
)

// Deactivate a department
db.departments.updateOne(
  { code: "CSC" },
  { $set: { isActive: false } }
)
```

## Re-running the Script

You can safely re-run the script multiple times:

- ✅ **Existing departments** will be skipped
- ✅ **New departments** (if script is updated) will be added
- ✅ **No data loss** - existing departments remain unchanged

This is useful if:
- The script is updated with new departments
- Departments were accidentally deleted
- You need to sync departments across environments

## Customizing Departments

To add custom departments to the script:

1. Open `scripts/populate-departments.ts`
2. Find the `departments` array
3. Add your department object:
   ```typescript
   { 
     name: "Your Department", 
     code: "YDE", 
     faculty: "Your Faculty" 
   }
   ```
4. Run the script again

## Example Workflow

```bash
# 1. Create admin user (if not exists)
npm run create-admin admin@ui.edu.ng AdminPass123! Admin User

# 2. Populate departments
npm run populate-departments lmjthegreat1@gmail.com

# 3. Verify in MongoDB
mongosh mongodb://localhost:27017/ui-career-hub
> db.departments.countDocuments()
56

# 4. Login to admin dashboard
# Visit http://localhost:3000/admin
# View departments in the admin interface
```

## Notes

- ⚠️ **Department codes must be unique** - The script enforces this
- ⚠️ **Faculty information** is stored in the description field
- ⚠️ **Active status** - All departments are created as active by default
- ✅ **Idempotent** - Safe to run multiple times
- ✅ **No data loss** - Existing departments are preserved

## Support

If you encounter issues:

1. Check the [Troubleshooting](#troubleshooting) section above
2. Verify MongoDB connection
3. Ensure admin user exists
4. Check script output for specific error messages

