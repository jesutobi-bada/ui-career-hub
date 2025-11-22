# Testing Guide: Profile System

## Prerequisites

1. **Start the development server:**
   ```bash
   npm run dev
   ```

2. **Ensure MongoDB is running** and connected (check your `.env` file)

3. **Ensure Cloudinary is configured** (check your `.env` file for Cloudinary credentials)

## Step-by-Step Testing Instructions

### 1. Create a Test Account

1. Navigate to `http://localhost:3000/register`
2. Fill in the registration form:
   - **First Name**: Test
   - **Last Name**: User
   - **Email**: test@example.com (use a real email if you want to test email verification)
   - **Password**: Test1234! (must meet requirements)
   - **Confirm Password**: Test1234!
   - **Account Type**: Choose either "Student" or "Alumni"
3. Click "Create Account"
4. You should see a success toast and be redirected to the OTP verification page
5. **Note**: If email sending is not configured, you can skip OTP verification by manually updating the user in the database, or check your email for the OTP

### 2. Verify Email (Optional)

1. If you received an OTP email, enter the 6-digit code
2. Click "Verify Email"
3. You should be redirected to the login page

### 3. Login

1. Navigate to `http://localhost:3000/login`
2. Enter your credentials:
   - **Email**: test@example.com
   - **Password**: Test1234!
3. Click "Sign in"
4. You should be redirected to `/dashboard`

### 4. Access Profile Page

1. From the dashboard, click "View Profile" or navigate to `http://localhost:3000/profile`
2. You should see the profile page with:
   - Profile form (Student or Alumni based on your account type)
   - Profile completion indicator in the sidebar
   - Quick info card

### 5. Test Student Profile (if you registered as a student)

#### Fill in Basic Information:
1. **Department**: Enter a department name (e.g., "Computer Science")
2. **Graduation Year**: Enter a year (e.g., 2025)
3. **GPA**: Enter a GPA (e.g., 4.5)
4. **Bio**: Write a short bio (max 1000 characters)

#### Upload Profile Picture:
1. Click "Upload File" under "Profile Picture"
2. Select an image file (JPG, PNG, or WEBP)
3. Wait for upload to complete
4. You should see a preview of the uploaded image

#### Upload Resume:
1. Click "Upload File" under "Resume"
2. Select a PDF, DOC, or DOCX file
3. Wait for upload to complete
4. You should see a confirmation message

#### Add Skills:
1. Type a skill in the "Add a skill" field (e.g., "JavaScript")
2. Click "Add" or press Enter
3. The skill should appear as a tag
4. Add multiple skills
5. Click the X on a skill to remove it

#### Add Portfolio Links:
1. Type a URL in the "Add portfolio link" field (e.g., "https://github.com/username")
2. Click "Add" or press Enter
3. The link should appear in the list
4. You can edit or remove links
5. Maximum 10 links allowed

#### Save Profile:
1. Click "Save Profile" at the bottom
2. You should see a success toast
3. The profile completion indicator should update
4. Check the browser console for any errors

### 6. Test Alumni Profile (if you registered as an alumni)

#### Fill in Company Information:
1. **Company Name**: Enter a company name (e.g., "Tech Solutions Inc.")
2. **Position**: Enter your position (e.g., "Senior Software Engineer")
3. **Website**: Enter a website URL (e.g., "https://company.com")

#### Upload Profile Picture:
1. Click "Upload File" under "Profile Picture"
2. Select an image file
3. Wait for upload to complete

#### Upload Company Logo:
1. Click "Upload File" under "Company Logo"
2. Select an image file (JPG, PNG, WEBP, or SVG)
3. Wait for upload to complete

#### Add Bio:
1. Write a bio in the "About" textarea (max 1000 characters)
2. Check the character counter

#### Save Profile:
1. Click "Save Profile"
2. You should see a success toast
3. The profile completion indicator should update

### 7. Test Profile Completion Indicator

1. Check the "Profile Completion" card in the sidebar
2. It should show:
   - A progress bar (0-100%)
   - A list of required fields
   - Checkmarks for completed fields
   - Empty circles for incomplete fields
3. As you complete fields, the percentage should increase

### 8. Test Error Handling

#### Invalid File Types:
1. Try uploading a file with an invalid type (e.g., .txt file for profile picture)
2. You should see an error message

#### File Size Limit:
1. Try uploading a file larger than 10MB
2. You should see an error message about file size

#### Invalid URLs:
1. In portfolio links (for students) or website (for alumni), enter an invalid URL
2. You should see a validation error

#### Required Fields:
1. For students, try submitting without a department
2. You should see a validation error

### 9. Test Profile Updates

1. Make changes to your profile
2. Click "Save Profile"
3. Refresh the page
4. Your changes should persist

### 10. Test API Routes Directly (Optional)

You can test the API routes directly using a tool like Postman or curl:

#### Get Profile:
```bash
curl -X GET http://localhost:3000/api/users/profile \
  -H "Cookie: authjs.session-token=YOUR_SESSION_TOKEN"
```

#### Update Profile:
```bash
curl -X PUT http://localhost:3000/api/users/profile \
  -H "Content-Type: application/json" \
  -H "Cookie: authjs.session-token=YOUR_SESSION_TOKEN" \
  -d '{"firstName": "Updated", "lastName": "Name"}'
```

#### Upload File:
```bash
curl -X POST http://localhost:3000/api/users/upload \
  -H "Cookie: authjs.session-token=YOUR_SESSION_TOKEN" \
  -F "file=@/path/to/file.jpg" \
  -F "type=profile-picture"
```

## Common Issues & Solutions

### Issue: "Unauthorized" error when accessing profile
**Solution**: Make sure you're logged in. Check that your session cookie is set.

### Issue: File upload fails
**Solution**: 
- Check your Cloudinary credentials in `.env`
- Ensure the file size is under 10MB
- Check the file type is allowed

### Issue: Profile completion shows 0%
**Solution**: Make sure you've saved at least one required field (e.g., Department for students)

### Issue: Form validation errors
**Solution**: 
- Check that all required fields are filled
- Ensure URLs are valid (start with http:// or https://)
- Check character limits (bio max 1000 chars)

### Issue: Profile data not loading
**Solution**: 
- Check browser console for errors
- Verify MongoDB connection
- Check that the user exists in the database

## Testing Checklist

- [ ] Can register a new account (Student)
- [ ] Can register a new account (Alumni)
- [ ] Can login with credentials
- [ ] Can access profile page
- [ ] Can view profile completion indicator
- [ ] Can fill in student profile form
- [ ] Can fill in alumni profile form
- [ ] Can upload profile picture
- [ ] Can upload resume (students)
- [ ] Can upload company logo (alumni)
- [ ] Can add/remove skills (students)
- [ ] Can add/remove portfolio links (students)
- [ ] Can save profile changes
- [ ] Profile completion updates correctly
- [ ] Form validation works
- [ ] File upload validation works
- [ ] Error messages display correctly
- [ ] Success toasts appear
- [ ] Profile data persists after refresh

## Next Steps

After testing the profile system, you can proceed to:
- Week 4: Basic Layout & Navigation (enhance the dashboard layout)
- Week 5: Job Posting & Management (for alumni)
- Week 6: Job Discovery & Search (for students)

