# Admin User Creation Guide

There are two ways to create an admin user:

## Method 1: Using the Script (Recommended for Initial Setup)

This is the easiest way to create your first admin user.

### Step 1: Install tsx (if not already installed)
```bash
npm install --save-dev tsx
```

### Step 2: Run the script
```bash
npm run create-admin <email> <password> <firstName> <lastName>
```

**Example:**
```bash
npm run create-admin admin@example.com Admin123! Admin User
```

Or directly with tsx:
```bash
npx tsx scripts/create-admin.ts admin@example.com Admin123! Admin User
```

### What the script does:
- ✅ Connects to MongoDB
- ✅ Checks if user already exists
- ✅ Hashes the password securely
- ✅ Creates admin user with `role: "admin"`
- ✅ Auto-verifies the email (no OTP needed for admin)
- ✅ Shows success message with user details

### Password Requirements:
- Minimum 8 characters
- At least one uppercase letter
- At least one lowercase letter
- At least one number

## Method 2: Using the API Endpoint (For Existing Admins)

If you already have an admin user, you can create additional admins through the API.

### Endpoint:
```
POST /api/admin/create-admin
```

### Authentication:
- Requires admin role
- Must be logged in as an admin

### Request Body:
```json
{
  "email": "admin@example.com",
  "password": "Admin123!",
  "firstName": "Admin",
  "lastName": "User"
}
```

### Response:
```json
{
  "message": "Admin user created successfully",
  "user": {
    "id": "...",
    "email": "admin@example.com",
    "firstName": "Admin",
    "lastName": "User",
    "role": "admin"
  }
}
```

## Method 3: Manual Database Update (Advanced)

If you need to convert an existing user to admin:

1. Connect to your MongoDB database
2. Find the user:
```javascript
db.users.findOne({ email: "user@example.com" })
```

3. Update the user's role:
```javascript
db.users.updateOne(
  { email: "user@example.com" },
  { $set: { role: "admin" } }
)
```

## Troubleshooting

### Error: "User with this email already exists"
- The email is already registered
- If it's already an admin, you're done!
- If it's a student/alumni, you can manually update the role in the database (Method 3)

### Error: "Cannot connect to MongoDB"
- Check your `.env` file has `MONGODB_URI` set correctly
- Ensure MongoDB is running
- Verify the connection string format

### Error: "Password validation failed"
- Ensure password meets requirements:
  - At least 8 characters
  - Contains uppercase, lowercase, and number

## After Creating Admin

1. **Login** with the admin credentials at `/login`
2. **Access Admin Dashboard** at `/admin`
3. **Manage Departments and Skills** from the admin dashboard

## Security Notes

⚠️ **Important:**
- Keep admin credentials secure
- Don't commit admin credentials to version control
- Use strong passwords for admin accounts
- Consider using environment variables for initial admin setup in production

## Example Workflow

```bash
# 1. Create first admin
npm run create-admin lmjthegreat1@gmail.com AdminPassword123! Jesutobi Bada

# 2. Login at http://localhost:3000/login
# Email: admin@ui.edu.ng
# Password: SecurePass123!

# 3. Access admin dashboard at http://localhost:3000/admin

# 4. Add departments and skills from the admin dashboard
```

