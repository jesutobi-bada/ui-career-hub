/**
 * Authentication API hooks using TanStack Query and Axios
 */

import { useApiPost, useApiMutation } from "../hooks"
import type {
  LoginInput,
  RegisterInput,
  EmailVerificationInput,
  ForgotPasswordInput,
  VerifyResetOtpInput,
  ResetPasswordInput,
  ResendOtpInput,
} from "@/lib/validations/auth"

// Response types
interface RegisterResponse {
  message: string
  userId: string
}

interface EmailVerificationResponse {
  message: string
  user: {
    id: string
    email: string
    firstName: string
    lastName: string
    role: string
    image?: string | null
  }
}

interface ForgotPasswordResponse {
  message: string
}

interface VerifyResetOtpResponse {
  message: string
}

interface ResetPasswordResponse {
  message: string
}

interface ResendOtpResponse {
  message: string
}

interface LoginResponse {
  message: string
  user: {
    id: string
    email: string
    name: string
    role: string
    image?: string | null
  }
}

/**
 * Login with credentials
 * Uses manual login API route to bypass NextAuth redirects
 */
export function useLogin() {
  return useApiPost<LoginResponse, LoginInput>("/auth/login", {
    disableSuccessToast: true,
    successMessage: "Welcome back!",
    successDescription: "Redirecting to your dashboard...",
    errorMessage: (error: any) => {
      const errorMsg = error?.response?.data?.error || error?.message || "Sign in failed"
      return errorMsg === "Invalid email or password"
        ? "Sign in failed"
        : errorMsg
    },
    errorDescription: (error: any) => {
      const errorMsg = error?.response?.data?.error || error?.message || ""
      return errorMsg === "Invalid email or password"
        ? "Please check your credentials and try again"
        : "Please try again or contact support if the problem persists"
    },
  })
}

/**
 * Register a new user
 */
export function useRegister() {
  return useApiPost<RegisterResponse, RegisterInput>("/auth/register", {
    disableToast: true, // Disable automatic success toast from interceptor
    successMessage: "Account created successfully",
    successDescription: "Please check your email to verify your account",
  })
}

/**
 * Verify email with OTP
 */
export function useVerifyEmail() {
  return useApiPost<EmailVerificationResponse, EmailVerificationInput>("/auth/verify-email", {
    disableToast: true,
  })
}

/**
 * Request password reset OTP
 */
export function useForgotPassword() {
  return useApiPost<ForgotPasswordResponse, ForgotPasswordInput>("/auth/forgot-password", {
    disableToast: true,
  })
}

/**
 * Verify reset password OTP
 */
export function useVerifyResetOtp() {
  return useApiPost<VerifyResetOtpResponse, VerifyResetOtpInput>("/auth/verify-reset-otp", {
    disableToast: true,
    successMessage: "OTP verified",
    successDescription: "You can now reset your password",
  })
}

/**
 * Reset password with OTP
 */
export function useResetPassword() {
  return useApiPost<ResetPasswordResponse, ResetPasswordInput>("/auth/reset-password", {
    disableToast: true,
    successMessage: "Password reset successfully",
    successDescription: "Redirecting to login page...",
  })
}

/**
 * Resend OTP for email verification
 */
export function useResendOtp() {
  return useApiPost<ResendOtpResponse, ResendOtpInput>("/auth/resend-otp", {
    disableToast: true,
    successMessage: "New OTP sent",
    successDescription: "Please check your email for the new verification code",
  })
}

/**
 * Resend reset password OTP
 */
export function useResendResetOtp() {
  return useApiPost<ResendOtpResponse, ForgotPasswordInput>("/auth/resend-reset-otp", {
    disableToast: true,
    successMessage: "New OTP sent",
    successDescription: "Please check your email for the new verification code",
  })
}

