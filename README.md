# UI Career Hub - University of Ibadan

A fullstack job discovery and management platform for University of Ibadan alumni and students.

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your database credentials and API keys

# Start development server
npm run dev

# Run Storybook (in another terminal)
npm run storybook
```

## 📁 Project Structure

- `app/` - Next.js App Router pages and API routes
  - `(auth)/` - Authentication pages (login, register, password reset, email verification)
  - `(dashboard)/` - Protected dashboard pages
    - `admin/` - Admin dashboard, reports, activity logs, configuration
    - `jobs/` - Job management (create, edit, browse, analytics, applications)
    - `applications/` - Application management
    - `profile/` - User profile management
    - `settings/` - Account settings
  - `api/` - RESTful API endpoints
- `components/` - React components
  - `ui/` - shadcn/ui components
  - `forms/` - Form components (job, profile)
  - `jobs/` - Job-related components
  - `admin/` - Admin dashboard components
  - `auth/` - Authentication components
  - `custom/` - Custom reusable components
- `lib/` - Utilities and configurations
  - `api/` - API client, hooks, and types
  - `auth/` - NextAuth configuration and adapters
  - `db/` - MongoDB connection and Mongoose models
  - `cloudinary/` - File upload utilities
  - `email/` - Email service configuration
  - `utils/` - Helper functions
  - `validations/` - Zod validation schemas
- `hooks/` - Custom React hooks
- `stores/` - Zustand state management
- `types/` - TypeScript type definitions
- `scripts/` - Utility scripts (create admin, populate data)
- `stories/` - Storybook component stories
- `providers/` - React context providers

## 🛠️ Tech Stack

- **Framework**: Next.js 15.1.0 with App Router
- **Frontend**: React 19, TypeScript, Tailwind CSS v4
- **UI Components**: shadcn/ui, Radix UI, Framer Motion, Lucide React
- **State Management**: Zustand, TanStack Query (React Query)
- **Forms**: React Hook Form, Zod, Hookform Resolvers
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: NextAuth.js v5 (Credentials, Google OAuth, LinkedIn OAuth)
- **File Storage**: Cloudinary
- **Email Service**: Nodemailer
- **Charts**: Recharts
- **Testing**: Storybook, Vitest, Playwright
- **Code Quality**: ESLint, Prettier, Husky (Git hooks)

## 📝 Scripts

- `npm run dev` - Start development server with Turbopack
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run format` - Format code with Prettier
- `npm run type-check` - Run TypeScript type checking
- `npm run storybook` - Start Storybook development server
- `npm run build-storybook` - Build Storybook for production
- `npm run create-admin` - Create an admin user
- `npm run populate-departments` - Populate departments data
- `npm run populate-skills` - Populate skills data

## 👥 User Roles

- **Students**: Browse jobs, apply for positions, manage applications, save jobs
- **Alumni/Employers**: Post jobs, manage applications, view analytics, manage job postings
- **Admin**: Full system access, user management, platform configuration, reports, activity logs

## ✨ Key Features

### Authentication & Security
- Email/password authentication
- OAuth authentication (Google, LinkedIn)
- Email verification
- Password reset with OTP
- Role-based access control
- Session management
- Secure file uploads

### Job Management
- Create, edit, delete, and duplicate job postings
- Job status management (Draft, Active, Closed, Expired)
- Advanced job search and filtering
- Job analytics and insights
- Bulk job operations
- Saved jobs/bookmarks

### Application System
- Apply for jobs with resume and cover letter
- Application status tracking
- Application review and management
- Export applications data
- Application analytics

### User Profiles
- Student profiles (academic info, skills, resume)
- Alumni/Employer profiles (company info, professional background)
- Profile picture upload
- Resume/CV management
- Portfolio links

### Admin Dashboard
- Platform statistics and analytics
- User management (activate/deactivate, create admins)
- Department and skills management
- Activity logs
- Reports and exports
- System configuration

### Mobile Responsive
- Fully responsive design
- Mobile-optimized navigation
- Touch-friendly interfaces
- Horizontal scrolling for charts and tables

## 🔐 Environment Variables

See `.env.example` for required environment variables. Key variables include:

- `MONGODB_URI` - MongoDB connection string
- `NEXTAUTH_URL` - Application URL
- `NEXTAUTH_SECRET` - NextAuth secret key
- `CLOUDINARY_*` - Cloudinary credentials for file storage
- `EMAIL_*` - Email service configuration (Nodemailer)
- `GOOGLE_CLIENT_ID/SECRET` - Google OAuth (optional)
- `LINKEDIN_CLIENT_ID/SECRET` - LinkedIn OAuth (optional)

See [ENVIRONMENT_SETUP.md](./ENVIRONMENT_SETUP.md) for detailed setup instructions.

## 📚 Documentation

- [EXECUTION_PLAN.md](./EXECUTION_PLAN.md) - Detailed project documentation and implementation plan
- [ENVIRONMENT_SETUP.md](./ENVIRONMENT_SETUP.md) - Environment variables setup guide
- [AUTHENTICATION_FLOW.md](./AUTHENTICATION_FLOW.md) - Authentication flow documentation
- [ADMIN_CREATION_GUIDE.md](./ADMIN_CREATION_GUIDE.md) - Guide for creating admin users
- [DEPARTMENT_POPULATION_GUIDE.md](./DEPARTMENT_POPULATION_GUIDE.md) - Guide for populating departments
- [SKILLS_POPULATION_GUIDE.md](./SKILLS_POPULATION_GUIDE.md) - Guide for populating skills

## 🧪 Testing

The project uses Storybook for component development and testing. Run `npm run storybook` to view and test UI components in isolation.

## 🔧 Development

### Prerequisites

- Node.js >= 20.0.0
- npm >= 10.0.0
- MongoDB database
- Cloudinary account (for file uploads)
- Email service (for notifications)

### Setup Steps

1. Clone the repository
2. Install dependencies: `npm install`
3. Copy `.env.example` to `.env` and fill in your credentials
4. Start MongoDB (local or use MongoDB Atlas)
5. Run `npm run dev` to start the development server
6. (Optional) Run `npm run populate-departments` and `npm run populate-skills` to seed initial data
7. (Optional) Run `npm run create-admin` to create an admin user

## 📄 License

This project is private and proprietary.

## 🤝 Contributing

This is a private project. For questions or issues, please contact the project maintainers.
