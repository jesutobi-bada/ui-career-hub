// Export all models from a single file for easier imports
export { default as User } from "./User"
export { default as StudentProfile } from "./StudentProfile"
export { default as AlumniProfile } from "./AlumniProfile"
export { default as Job } from "./Job"
export { default as Application } from "./Application"
export { default as SavedJob } from "./SavedJob"
export { default as Notification } from "./Notification"
export { default as Department } from "./Department"
export { default as Skill } from "./Skill"
export { default as Report } from "./Report"
export { default as ActivityLog } from "./ActivityLog"
export { default as Feedback } from "./Feedback"

// NextAuth models
export { default as Account } from "./Account"
export { default as Session } from "./Session"
export { default as VerificationToken } from "./VerificationToken"

// Re-export types
export type {
  IUser,
  IStudentProfile,
  IAlumniProfile,
  IJob,
  IApplication,
  ISavedJob,
  INotification,
  IDepartment,
  ISkill,
  IReport,
  IActivityLog,
  IFeedback,
  IAccount,
  ISession,
  IVerificationToken,
} from "@/types/models"

