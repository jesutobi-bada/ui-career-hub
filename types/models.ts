import { Document, Types } from "mongoose"

// User Roles
export type UserRole = "student" | "alumni" | "admin" | "super-admin"

// Job Types
export type JobType = "full-time" | "part-time" | "internship" | "contract"

// Location Types
export type LocationType = "remote" | "on-site" | "hybrid"

// Employer Types
export type EmployerType = "individual" | "organization"

// Job Status
export type JobStatus = "draft" | "active" | "closed" | "expired"

// Application Status
export type ApplicationStatus =
  | "pending"
  | "under-review"
  | "shortlisted"
  | "rejected"
  | "awaiting-acceptance" // Offer sent by employer, waiting for student response
  | "offer-accepted" // Student accepted the offer
  | "offer-rejected" // Student rejected the offer

// Notification Types
export type NotificationType =
  | "application-status"
  | "new-job"
  | "message"
  | "job-expiring"
  | "application-received"

// Report Types
export type ReportType = "spam" | "inappropriate" | "fraudulent" | "misleading" | "other"

// Report Status
export type ReportStatus = "pending" | "reviewed" | "resolved" | "dismissed"

// Feedback Types
export type FeedbackType = "general" | "sexual-assault" | "harassment" | "technical-issue" | "suggestion" | "complaint" | "other"

// Feedback Status
export type FeedbackStatus = "pending" | "reviewed" | "resolved" | "dismissed"

// Activity Types
export type ActivityType =
  | "user-login"
  | "user-register"
  | "profile-update"
  | "job-create"
  | "job-update"
  | "job-delete"
  | "application-submit"
  | "application-update"
  | "user-activate"
  | "user-deactivate"
  | "admin-action"
  | "report-submit"
  | "report-resolve"
  | "feedback-submit"
  | "feedback-resolve"

// Base User Interface
export interface IUser extends Document {
  _id: Types.ObjectId
  email: string
  firstName: string
  lastName: string
  password?: string // Optional for OAuth users
  role: UserRole
  isActive?: boolean // Added for admin accounts
  shouldChangePassword?: boolean // Added for admin accounts - force password change on first login
  deactivatedAt?: Date | null // Track when account was deactivated (for auto-deletion after 30 days)
  emailVerified: Date | null
  image: string | null
  createdAt: Date
  updatedAt: Date
}

// Student Profile Interface
export interface IStudentProfile extends Document {
  _id: Types.ObjectId
  userId: Types.ObjectId
  department: string
  graduationYear: number | null
  gpa: number | null
  bio: string | null
  skills: string[]
  portfolioLinks: string[]
  resumeUrl: string | null
  profilePictureUrl: string | null
  createdAt: Date
  updatedAt: Date
}

// Alumni Profile Interface
export interface IAlumniProfile extends Document {
  _id: Types.ObjectId
  userId: Types.ObjectId
  type: EmployerType
  companyName: string | null
  companyLogoUrl: string | null
  position: string | null
  bio: string | null
  website: string | null
  profilePictureUrl: string | null
  createdAt: Date
  updatedAt: Date
}


// Job Interface
export interface IJob extends Document {
  _id: Types.ObjectId
  title: string
  description: string
  requirements: string
  jobType: JobType
  location: LocationType
  locationDetails: string | null
  salaryMin: number | null
  salaryMax: number | null
  currency: string
  deadline: Date | null
  status: JobStatus
  postedById: Types.ObjectId
  skills: string[]
  department: string | null
  views: number
  applicationCount: number
  createdAt: Date
  updatedAt: Date
}

// Application Interface
export interface IApplication extends Document {
  _id: Types.ObjectId
  jobId: Types.ObjectId
  applicantId: Types.ObjectId
  status: ApplicationStatus
  coverLetter: string | null
  resumeUrl: string | null
  documents: string[]
  offerSalary: number | null // Salary offer from employer (optional)
  offerCurrency: string | null // Currency for the offer (optional)
  submittedAt: Date
  updatedAt: Date
}

// Saved Job Interface
export interface ISavedJob extends Document {
  _id: Types.ObjectId
  userId: Types.ObjectId
  jobId: Types.ObjectId
  createdAt: Date
}

// Job View Interface (for tracking unique views)
export interface IJobView extends Document {
  _id: Types.ObjectId
  userId: Types.ObjectId
  jobId: Types.ObjectId
  createdAt: Date
}

// Notification Interface
export interface INotification extends Document {
  _id: Types.ObjectId
  userId: Types.ObjectId
  type: NotificationType
  title: string
  message: string
  read: boolean
  link: string | null
  createdAt: Date
}

// Department Interface
export interface IDepartment extends Document {
  _id: Types.ObjectId
  name: string
  code: string
  description: string | null
  isActive: boolean
  createdBy: Types.ObjectId
  createdAt: Date
  updatedAt: Date
}

// Skill Interface
export interface ISkill extends Document {
  _id: Types.ObjectId
  name: string
  category: string | null
  usageCount: number
  isActive: boolean
  createdBy: Types.ObjectId
  createdAt: Date
  updatedAt: Date
}

// Account Interface (for NextAuth OAuth)
export interface IAccount extends Document {
  _id: Types.ObjectId
  userId: Types.ObjectId
  type: string
  provider: string
  providerAccountId: string
  refresh_token: string | null
  access_token: string | null
  expires_at: number | null
  token_type: string | null
  scope: string | null
  id_token: string | null
  session_state: string | null
}

// Session Interface (for NextAuth)
export interface ISession extends Document {
  _id: Types.ObjectId
  sessionToken: string
  userId: Types.ObjectId
  expires: Date
}

// Verification Token Interface (for NextAuth)
export interface IVerificationToken extends Document {
  _id: Types.ObjectId
  identifier: string
  token: string
  expires: Date
}

// Report Interface
export interface IReport extends Document {
  _id: Types.ObjectId
  jobId: Types.ObjectId
  reportedBy: Types.ObjectId
  type: ReportType
  reason: string
  description: string | null
  status: ReportStatus
  reviewedBy: Types.ObjectId | null
  reviewedAt: Date | null
  resolution: string | null
  createdAt: Date
  updatedAt: Date
}

// Activity Log Interface
export interface IActivityLog extends Document {
  _id: Types.ObjectId
  userId: Types.ObjectId | null
  type: ActivityType
  action: string
  details: Record<string, any> | null
  ipAddress: string | null
  userAgent: string | null
  createdAt: Date
}

// Feedback Interface
export interface IFeedback extends Document {
  _id: Types.ObjectId
  submittedBy: Types.ObjectId | null // null for anonymous feedback
  type: FeedbackType
  subject: string
  message: string
  email: string | null // Optional email for anonymous users
  status: FeedbackStatus
  reviewedBy: Types.ObjectId | null
  reviewedAt: Date | null
  response: string | null // Admin response to the feedback
  priority: "low" | "medium" | "high" | "urgent"
  createdAt: Date
  updatedAt: Date
}

