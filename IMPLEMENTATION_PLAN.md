# Detailed Implementation Plan
## UI Career Hub - Job Discovery & Management Platform

> **Status**: This document provides a detailed, step-by-step implementation guide with specific file paths, component structures, and technical specifications.

---

## Table of Contents

1. [Current Status & Completed Features](#current-status)
2. [Phase 1: Foundation (COMPLETED)](#phase-1-foundation)
3. [Phase 2: Core Features (IN PROGRESS)](#phase-2-core-features)
4. [Phase 3: Enhanced Features](#phase-3-enhanced-features)
5. [Phase 4: Polish & Optimization](#phase-4-polish--optimization)
6. [Technical Specifications](#technical-specifications)
7. [Code Patterns & Conventions](#code-patterns--conventions)

---

## Current Status

### ✅ Completed Features

#### Authentication & Authorization
- ✅ User registration (Students & Alumni)
- ✅ Email/password authentication
- ✅ OAuth authentication (Google, LinkedIn)
- ✅ Email verification
- ✅ Password reset functionality
- ✅ Role-based access control (Student, Alumni, Admin, Super-Admin)
- ✅ Session management with NextAuth v5
- ✅ Account activation/deactivation
- ✅ Forced password change for new admins

#### User Profile Management
- ✅ Student profile creation/editing
  - ✅ Personal information
  - ✅ Academic information (department, graduation year, GPA)
  - ✅ Skills and competencies
  - ✅ Resume/CV upload and management
  - ✅ Portfolio links
  - ✅ Profile picture upload
- ✅ Alumni/Employer profile creation/editing
  - ✅ Company information
  - ✅ Professional background
  - ✅ Company logo upload
  - ✅ Contact information
- ✅ Profile completion progress indicator
- ✅ Dashboard provider for centralized data fetching

#### Admin Features
- ✅ Two-tier admin system (Super-Admin & Admin)
- ✅ Admin account management (create, deactivate, delete)
- ✅ User management (view, deactivate)
- ✅ Department management
- ✅ Skills management
- ✅ Configuration page
- ✅ Account cleanup cron job (30-day deactivation)

#### Infrastructure
- ✅ MongoDB with Mongoose ODM (TypeScript)
- ✅ Cloudinary file storage
- ✅ Nodemailer email service
- ✅ Next.js 16 App Router
- ✅ React 19 with TypeScript
- ✅ Tailwind CSS v4
- ✅ shadcn/ui components
- ✅ React Query for data fetching
- ✅ React Hook Form with Zod validation

### 🚧 In Progress

#### Job Management
- ✅ Job validation schemas (`lib/validations/job.ts`)
- ✅ Job API routes (`app/api/jobs/route.ts`, `app/api/jobs/[id]/route.ts`)
- ✅ Job hooks (`lib/api/hooks/job.ts`)
- ⏳ Job management pages
- ⏳ Job form components
- ⏳ Job display components

---

## Phase 2: Core Features (IN PROGRESS)

### Week 5: Job Posting System

#### Task 5.1: Job API Routes ✅ COMPLETED
**Status**: ✅ Complete

**Files Created**:
- ✅ `lib/validations/job.ts` - Zod validation schemas
- ✅ `app/api/jobs/route.ts` - GET (list), POST (create)
- ✅ `app/api/jobs/[id]/route.ts` - GET, PUT, DELETE
- ✅ `lib/api/hooks/job.ts` - React Query hooks

**Implementation Details**:
- GET `/api/jobs` supports filtering by status, jobType, location, postedBy
- Role-based access: Alumni see their jobs, Students see active jobs, Admins see all
- POST `/api/jobs` requires alumni role
- PUT/DELETE `/api/jobs/[id]` requires ownership or admin role
- Pagination support (page, limit)
- Views counter for active jobs (students viewing)

#### Task 5.2: Job Management Pages ⏳ IN PROGRESS

**5.2.1: Job Listing Page (Employers)**
**File**: `app/(dashboard)/jobs/page.tsx`

**Requirements**:
- Display all jobs posted by the current alumni user
- Filter by status (draft, active, closed, expired)
- Search functionality
- Sort by date, views, applications
- Quick actions: Create, Edit, Delete, Duplicate, Change Status
- Statistics: Total jobs, Active jobs, Total views, Total applications
- Pagination

**Component Structure**:
```typescript
// app/(dashboard)/jobs/page.tsx
- useJobs hook with filters
- Job list table/grid
- Filter sidebar
- Create job button
- Status badges
- Action dropdowns
```

**Dependencies**:
- `lib/api/hooks/job.ts` (useJobs, useDeleteJob)
- `components/jobs/job-list.tsx`
- `components/jobs/job-card.tsx`
- `components/jobs/job-filters.tsx`

**5.2.2: Create Job Page**
**File**: `app/(dashboard)/jobs/new/page.tsx`

**Requirements**:
- Multi-step form or single form
- All job fields from schema
- Real-time validation
- Save as draft option
- Preview before publishing
- Success redirect to job detail

**Component Structure**:
```typescript
// app/(dashboard)/jobs/new/page.tsx
- JobForm component
- Form validation
- Save draft button
- Publish button
- Cancel button
```

**Dependencies**:
- `components/forms/job/job-form.tsx`
- `lib/api/hooks/job.ts` (useCreateJob)
- `lib/validations/job.ts`

**5.2.3: Edit Job Page**
**File**: `app/(dashboard)/jobs/[id]/edit/page.tsx`

**Requirements**:
- Pre-populate form with existing job data
- Same form as create page
- Update job functionality
- Delete job option
- Status change option

**Component Structure**:
```typescript
// app/(dashboard)/jobs/[id]/edit/page.tsx
- useJob hook to fetch job
- JobForm component (reused)
- Update mutation
- Delete confirmation dialog
```

**Dependencies**:
- `components/forms/job/job-form.tsx`
- `lib/api/hooks/job.ts` (useJob, useUpdateJob, useDeleteJob)

**5.2.4: Job Detail Page (View)**
**File**: `app/(dashboard)/jobs/[id]/page.tsx`

**Requirements**:
- Display full job information
- Posted by information
- View count
- Application count
- Status badge
- Edit/Delete actions (if owner)
- View applications button (if owner)
- Apply button (if student)

**Component Structure**:
```typescript
// app/(dashboard)/jobs/[id]/page.tsx
- useJob hook
- JobDetail component
- Action buttons (role-based)
- Application stats (if owner)
```

**Dependencies**:
- `components/jobs/job-detail.tsx`
- `lib/api/hooks/job.ts` (useJob)

#### Task 5.3: Job Form Components ⏳ TODO

**5.3.1: Main Job Form Component**
**File**: `components/forms/job/job-form.tsx`

**Fields**:
1. **Basic Information**
   - Title (TextInput, required, max 200 chars)
   - Description (Textarea, required, max 5000 chars)
   - Requirements (Textarea, required, max 3000 chars)

2. **Job Details**
   - Job Type (Select: full-time, part-time, internship, contract)
   - Location (Select: remote, on-site, hybrid)
   - Location Details (TextInput, optional, max 200 chars)

3. **Compensation**
   - Salary Min (NumberInput, optional, min 0)
   - Salary Max (NumberInput, optional, min 0, must be >= min)
   - Currency (Select, default: NGN)

4. **Additional Information**
   - Deadline (DatePicker, optional, must be future date)
   - Skills (SkillsCombobox, array)
   - Department (Select from departments, optional)

5. **Status**
   - Status (Select: draft, active, closed, expired)
   - Default: draft

**Component Structure**:
```typescript
// components/forms/job/job-form.tsx
interface JobFormProps {
  initialData?: JobInput
  onSubmit: (data: JobInput) => void | Promise<void>
  onCancel?: () => void
  isLoading?: boolean
  mode?: 'create' | 'edit'
}

- React Hook Form with Zod resolver
- Multi-section form with validation
- Skills combobox (reuse from profile)
- Department select (reuse from profile)
- Date picker for deadline
- Salary range validation
```

**Dependencies**:
- `lib/validations/job.ts`
- `components/custom/text-input.tsx`
- `components/custom/textarea.tsx`
- `components/custom/select.tsx`
- `components/custom/number-input.tsx`
- `components/forms/profile/skills-combobox.tsx`
- `lib/api/hooks/public.ts` (useDepartments)

**5.3.2: Job Form Sections**
**Files**:
- `components/forms/job/job-form-basic.tsx` - Basic info section
- `components/forms/job/job-form-details.tsx` - Job details section
- `components/forms/job/job-form-compensation.tsx` - Compensation section
- `components/forms/job/job-form-additional.tsx` - Additional info section

#### Task 5.4: Job Display Components ⏳ TODO

**5.4.1: Job Card Component**
**File**: `components/jobs/job-card.tsx`

**Display**:
- Job title
- Company name (from postedBy)
- Job type badge
- Location badge
- Salary range (if available)
- Skills (first 3, with +X more)
- Posted date
- View count
- Application count
- Status badge (if owner)
- Quick actions (if owner)

**Component Structure**:
```typescript
// components/jobs/job-card.tsx
interface JobCardProps {
  job: JobWithDetails
  onEdit?: (id: string) => void
  onDelete?: (id: string) => void
  onView?: (id: string) => void
  showActions?: boolean
}

- Card component
- Badge components
- Avatar for company
- Action dropdown
```

**5.4.2: Job List Component**
**File**: `components/jobs/job-list.tsx`

**Features**:
- Grid or table layout
- Empty state
- Loading state
- Error state
- Pagination

**Component Structure**:
```typescript
// components/jobs/job-list.tsx
interface JobListProps {
  jobs: JobWithDetails[]
  isLoading?: boolean
  onJobClick?: (id: string) => void
  showActions?: boolean
}

- Grid/Table layout
- JobCard components
- Empty state
- Loading skeleton
```

**5.4.3: Job Detail Component**
**File**: `components/jobs/job-detail.tsx`

**Display**:
- Full job information
- Posted by section with avatar
- Statistics (views, applications)
- Skills list
- Application deadline countdown
- Action buttons (role-based)

**Component Structure**:
```typescript
// components/jobs/job-detail.tsx
interface JobDetailProps {
  job: JobWithDetails
  onEdit?: () => void
  onDelete?: () => void
  onApply?: () => void
  showActions?: boolean
}

- Card sections
- Rich text display
- Badges
- Action buttons
```

**5.4.4: Job Filters Component**
**File**: `components/jobs/job-filters.tsx`

**Filters**:
- Status (multi-select)
- Job Type (multi-select)
- Location (multi-select)
- Date range
- Search query

**Component Structure**:
```typescript
// components/jobs/job-filters.tsx
interface JobFiltersProps {
  filters: JobFilters
  onFiltersChange: (filters: JobFilters) => void
  onReset: () => void
}

- Filter inputs
- Active filters display
- Reset button
```

---

### Week 6: Job Discovery & Search

#### Task 6.1: Enhanced Job Discovery API ⏳ TODO

**File**: `app/api/jobs/route.ts` (enhance existing)

**Enhancements**:
- Full-text search using MongoDB text index
- Advanced filtering:
  - Keywords (title, description, requirements)
  - Job type (array)
  - Location (array)
  - Salary range (min, max)
  - Skills (array)
  - Department
  - Date range (createdAt)
- Sorting options:
  - Relevance (if search)
  - Date (newest, oldest)
  - Salary (high to low, low to high)
  - Views (most viewed)
  - Applications (most applied)
- Pagination with cursor or offset

**Implementation**:
```typescript
// Enhanced GET /api/jobs
- Parse query parameters
- Build MongoDB query with $text search
- Apply filters with $and, $or
- Sort results
- Paginate with skip/limit
- Return results with metadata
```

**Dependencies**:
- MongoDB text index on Job model (already exists)
- Query builder utility

#### Task 6.2: Job Discovery Pages ⏳ TODO

**6.2.1: Browse Jobs Page (Students)**
**File**: `app/(dashboard)/jobs/browse/page.tsx`

**Features**:
- Search bar
- Filter sidebar
- Job grid/list
- Sort dropdown
- Pagination
- Save job functionality
- Quick apply (if profile complete)

**Component Structure**:
```typescript
// app/(dashboard)/jobs/browse/page.tsx
- Search input
- JobFilters component
- JobList component
- Sort dropdown
- Pagination component
- Save job mutation
```

**Dependencies**:
- `components/jobs/job-search.tsx`
- `components/jobs/job-filters.tsx`
- `components/jobs/job-list.tsx`
- `lib/api/hooks/job.ts` (useJobs with filters)
- `lib/api/hooks/saved-jobs.ts` (useSaveJob)

**6.2.2: Job Detail Page (Public View)**
**File**: `app/(dashboard)/jobs/[id]/page.tsx` (enhance existing)

**Enhancements**:
- Apply button (students only)
- Save job button
- Share job button
- Related jobs section
- Company profile link
- Application instructions display

**Dependencies**:
- `components/jobs/job-detail.tsx`
- `components/jobs/related-jobs.tsx`
- `components/jobs/apply-button.tsx`

#### Task 6.3: Job Recommendations ⏳ TODO

**6.3.1: Recommendation Algorithm**
**File**: `lib/utils/job-recommendations.ts`

**Algorithm**:
1. Match user skills with job skills (weight: 40%)
2. Match user department with job department (weight: 20%)
3. Consider job type preferences (weight: 10%)
4. Consider location preferences (weight: 10%)
5. Recency boost (weight: 10%)
6. Application count penalty (weight: 10%)

**Implementation**:
```typescript
// lib/utils/job-recommendations.ts
export function calculateJobScore(
  job: IJob,
  userProfile: StudentProfile,
  preferences?: UserPreferences
): number {
  // Calculate weighted score
  // Return score 0-100
}

export function getRecommendedJobs(
  jobs: IJob[],
  userProfile: StudentProfile,
  limit: number = 10
): IJob[] {
  // Calculate scores
  // Sort by score
  // Return top N
}
```

**6.3.2: Recommended Jobs API**
**File**: `app/api/jobs/recommended/route.ts`

**Endpoint**: GET `/api/jobs/recommended`

**Implementation**:
- Get user profile
- Get active jobs
- Calculate recommendation scores
- Return top N jobs

**6.3.3: Recommendation Component**
**File**: `components/jobs/recommended-jobs.tsx`

**Display**:
- Section title
- Job cards (horizontal scroll or grid)
- "View all" link
- Loading state

---

### Week 7: Application System

#### Task 7.1: Application API Routes ⏳ TODO

**7.1.1: Create Application**
**File**: `app/api/applications/route.ts` - POST

**Requirements**:
- Validate user is student
- Validate job exists and is active
- Check if already applied
- Validate profile completion (required fields)
- Create application with status "pending"
- Increment job applicationCount
- Send notification to employer
- Return created application

**7.1.2: List Applications**
**File**: `app/api/applications/route.ts` - GET

**Requirements**:
- For students: Get their applications
- For employers: Get applications for their jobs
- Filter by status, job, date
- Sort by date, status
- Pagination

**7.1.3: Application Detail**
**File**: `app/api/applications/[id]/route.ts` - GET

**Requirements**:
- Get application with job and applicant details
- Role-based access (applicant or job owner)

**7.1.4: Update Application Status**
**File**: `app/api/applications/[id]/status/route.ts` - PATCH

**Requirements**:
- Only job owner or admin can update
- Validate status transition
- Send notification to applicant
- Update application

**7.1.5: Withdraw Application**
**File**: `app/api/applications/[id]/route.ts` - DELETE

**Requirements**:
- Only applicant can withdraw
- Update status to "withdrawn"
- Decrement job applicationCount
- Send notification to employer

**7.1.6: Get Applications for Job**
**File**: `app/api/applications/job/[jobId]/route.ts` - GET

**Requirements**:
- Only job owner can access
- Filter and sort applications
- Include applicant profile data

#### Task 7.2: Application Pages ⏳ TODO

**7.2.1: Application List (Students)**
**File**: `app/(dashboard)/applications/page.tsx`

**Features**:
- List all user applications
- Filter by status
- Sort by date
- Application cards with status
- Withdraw button
- View job link

**7.2.2: Application Detail**
**File**: `app/(dashboard)/applications/[id]/page.tsx`

**Features**:
- Application details
- Job information
- Status timeline
- Messages/notes
- Withdraw option (students)

**7.2.3: Apply to Job Page**
**File**: `app/(dashboard)/jobs/[id]/apply/page.tsx`

**Features**:
- Application form
- Resume selection (from profile)
- Cover letter (optional)
- Additional documents upload
- Submit application
- Profile completion check

#### Task 7.3: Application Review (Employers) ⏳ TODO

**7.3.1: Applications for Job Page**
**File**: `app/(dashboard)/jobs/[id]/applications/page.tsx`

**Features**:
- List all applications for job
- Filter by status
- Sort options
- Applicant cards with profile preview
- Bulk actions (shortlist, reject)
- Export applications

**7.3.2: Application Review Component**
**File**: `components/applications/application-review.tsx`

**Features**:
- Applicant profile
- Resume download
- Cover letter display
- Status update dropdown
- Notes/feedback
- Actions (shortlist, reject, accept)

---

### Week 8: Dashboards

#### Task 8.1: Student Dashboard Enhancements ⏳ TODO

**File**: `app/(dashboard)/dashboard/page.tsx` (enhance existing)

**New Widgets**:
- Recommended jobs (top 6)
- Recent applications (last 5)
- Application status overview (chart)
- Saved jobs (last 5)
- Profile completion (existing)

**API Routes**:
- `app/api/dashboard/recommended-jobs/route.ts`
- `app/api/dashboard/recent-applications/route.ts`
- `app/api/dashboard/stats/route.ts`

#### Task 8.2: Employer Dashboard ⏳ TODO

**File**: `app/(dashboard)/dashboard/page.tsx` (role-based view)

**Widgets**:
- Active job postings (list)
- Recent applications (last 10)
- Application statistics (chart)
- Job performance metrics
- Quick actions (Post job, Review applications)

**API Routes**:
- `app/api/dashboard/employer-stats/route.ts`
- `app/api/dashboard/recent-applications/route.ts`

---

## Phase 3: Enhanced Features (Weeks 9-12)

### Week 9: Advanced Search & Filtering

#### Task 9.1: Enhanced Search Implementation
- MongoDB Atlas Search or text index queries
- Search autocomplete
- Search suggestions
- Recent searches
- Saved search filters

#### Task 9.2: Advanced Filtering UI
- Multi-select filters
- Range filters (salary, date)
- Filter persistence (URL params)
- Filter count badges
- Clear all filters

### Week 10: Messaging & Notifications

#### Task 10.1: Notification System
- Notification API
- Notification types
- Notification center UI
- Real-time notifications (optional: WebSockets)

#### Task 10.2: Email Notifications
- Email templates
- Email service integration
- Email queue system
- Email preferences management

### Week 11: Admin Features

#### Task 11.1: Admin Dashboard
- Platform statistics
- User management (enhance existing)
- Job moderation
- Analytics charts

### Week 12: Settings & Preferences

#### Task 12.1: Settings System
- Account settings
- Notification preferences
- Privacy settings
- Data export
- Account deletion

---

## Phase 4: Polish & Optimization (Weeks 13-16)

### Week 13: Performance Optimization
- Image optimization
- Code splitting
- Lazy loading
- Database query optimization
- Caching strategies

### Week 14: Security Hardening
- Input validation
- XSS protection
- CSRF protection
- Rate limiting
- Security audit

### Week 15: Testing & QA
- Unit tests
- Integration tests
- E2E tests
- Accessibility testing

### Week 16: Documentation & Deployment
- API documentation
- Component documentation
- Deployment guide
- Final polish

---

## Technical Specifications

### File Structure

```
app/
├── (auth)/                    # Authentication routes
│   ├── login/
│   ├── register/
│   ├── forgot-password/
│   └── reset-password/
├── (dashboard)/               # Protected dashboard routes
│   ├── page.tsx              # Dashboard (role-based)
│   ├── profile/              # Profile management
│   ├── jobs/                 # Job management
│   │   ├── page.tsx          # Job listing (employers)
│   │   ├── new/              # Create job
│   │   ├── browse/           # Browse jobs (students)
│   │   └── [id]/             # Job detail
│   │       ├── page.tsx      # View job
│   │       ├── edit/         # Edit job
│   │       ├── apply/        # Apply to job
│   │       └── applications/ # View applications
│   ├── applications/          # Application management
│   │   ├── page.tsx          # Application list
│   │   └── [id]/             # Application detail
│   ├── configuration/         # Admin configuration
│   └── change-password/      # Password change
├── api/
│   ├── auth/                 # Authentication endpoints
│   ├── jobs/                  # Job endpoints
│   │   ├── route.ts          # GET, POST
│   │   ├── [id]/             # GET, PUT, DELETE
│   │   ├── recommended/      # Recommended jobs
│   │   └── [id]/applications/ # Job applications
│   ├── applications/          # Application endpoints
│   ├── users/                # User endpoints
│   └── dashboard/            # Dashboard endpoints
components/
├── forms/
│   ├── profile/              # Profile forms
│   └── job/                  # Job forms
│       ├── job-form.tsx      # Main form
│       └── job-form-*.tsx    # Form sections
├── jobs/                      # Job components
│   ├── job-card.tsx
│   ├── job-list.tsx
│   ├── job-detail.tsx
│   ├── job-filters.tsx
│   ├── job-search.tsx
│   └── recommended-jobs.tsx
├── applications/              # Application components
└── ui/                        # shadcn/ui components
lib/
├── api/
│   ├── hooks/
│   │   ├── job.ts            # Job hooks ✅
│   │   ├── application.ts   # Application hooks
│   │   └── saved-jobs.ts    # Saved jobs hooks
│   └── client.ts             # API client
├── validations/
│   ├── job.ts                # Job schemas ✅
│   └── application.ts        # Application schemas
└── utils/
    └── job-recommendations.ts # Recommendation algorithm
```

### API Response Patterns

**Success Response**:
```typescript
{
  data: T,
  message?: string,
  pagination?: {
    page: number,
    limit: number,
    total: number,
    totalPages: number
  }
}
```

**Error Response**:
```typescript
{
  error: string,
  code?: string,
  details?: any
}
```

### Component Patterns

**Form Components**:
- Use React Hook Form
- Zod validation
- ThemedButton for actions
- Custom inputs (TextInput, Select, etc.)
- Error display
- Loading states

**List Components**:
- Use React Query hooks
- Loading skeletons
- Empty states
- Error states
- Pagination
- Filtering

**Card Components**:
- Responsive grid
- Hover effects
- Action dropdowns
- Status badges
- Avatar components

---

## Code Patterns & Conventions

### TypeScript
- Strict mode enabled
- No `any` types
- Proper interface definitions
- Type inference where possible

### React
- Functional components only
- Hooks for state management
- React Query for server state
- React Hook Form for forms

### Styling
- Tailwind CSS utility classes
- shadcn/ui components
- Consistent spacing (4px grid)
- Responsive design (mobile-first)

### API Routes
- RESTful conventions
- Proper HTTP methods
- Error handling with handleApiError
- Authentication checks
- Role-based authorization

### Database
- Mongoose ODM
- Proper indexing
- Query optimization
- Population for relationships

---

## Next Steps

1. **Immediate**: Complete Job Management Pages (Task 5.2)
2. **Next**: Create Job Form Components (Task 5.3)
3. **Then**: Build Job Display Components (Task 5.4)
4. **After**: Implement Job Discovery & Search (Week 6)
5. **Finally**: Build Application System (Week 7)

---

## Progress Tracking

- [ ] Week 5: Job Posting System
  - [x] Task 5.1: Job API Routes
  - [ ] Task 5.2: Job Management Pages
  - [ ] Task 5.3: Job Form Components
  - [ ] Task 5.4: Job Display Components
- [ ] Week 6: Job Discovery & Search
- [ ] Week 7: Application System
- [ ] Week 8: Dashboards

---

**Last Updated**: Current Date
**Version**: 1.0.0

