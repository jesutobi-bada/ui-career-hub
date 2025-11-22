"use client"

import { useState, useEffect, Suspense } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import Link from "next/link"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { resetPasswordSchema, type ResetPasswordInput } from "@/lib/validations/auth"
import { ThemedButton } from "@/components/custom"
import { TextInput } from "@/components/custom"
import { PasswordStrength } from "@/components/auth/password-strength"
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp"
import { Lock, CheckCircle2, XCircle, RefreshCw } from "lucide-react"
import { showToast } from "@/lib/toast"
import { useVerifyResetOtp, useResetPassword, useResendResetOtp } from "@/lib/api/hooks/auth"

function ResetPasswordForm() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const email = searchParams.get("email")
  const [otp, setOtp] = useState("")
  const [otpVerified, setOtpVerified] = useState(false)
  const [success, setSuccess] = useState(false)
  
  const verifyOtpMutation = useVerifyResetOtp()
  const resetPasswordMutation = useResetPassword()
  const resendOtpMutation = useResendResetOtp()

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      email: email || "",
      otp: "",
    },
  })

  // Update OTP in form when it changes
  useEffect(() => {
    if (otp) {
      setValue("otp", otp)
    }
  }, [otp, setValue])

  const password = watch("password")

  useEffect(() => {
    if (!email) {
      showToast.error(
        "Email required",
        "Please request a password reset from the forgot password page"
      )
    }
  }, [email])

  const verifyOtp = async (otpCode: string) => {
    if (!email || otpCode.length !== 6) return

    verifyOtpMutation.mutate(
      { email, otp: otpCode },
      {
        onSuccess: () => {
          setOtpVerified(true)
          // Success toast is handled automatically by useApiMutation
        },
        // Error toast is handled automatically by useApiMutation
      }
    )
  }

  const handleOtpComplete = (value: string) => {
    if (value.length === 6) {
      verifyOtp(value)
    }
  }

  const resendOtp = async () => {
    if (!email) return

    resendOtpMutation.mutate(
      { email },
      {
        onSuccess: () => {
          setOtp("")
          setOtpVerified(false)
          // Success toast is handled automatically by useApiMutation
        },
        // Error toast is handled automatically by useApiMutation
      }
    )
  }

  const onSubmit = async (data: ResetPasswordInput) => {
    if (!otpVerified) {
      showToast.error("Please verify OTP first", "Enter the 6-digit code sent to your email")
      return
    }

    resetPasswordMutation.mutate(data, {
      onSuccess: () => {
        setSuccess(true)
        // Redirect to login after 3 seconds
        setTimeout(() => {
          router.push("/login")
        }, 3000)
      },
      // Error toast is handled automatically by useApiMutation
    })
  }

  if (!email) {
    return (
      <div className="w-full space-y-6">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold">Invalid Reset Request</h1>
        </div>
        <div className="space-y-4">
          <div className="rounded-lg bg-destructive/10 p-4 text-center">
            <XCircle className="mx-auto h-8 w-8 text-destructive mb-2" />
            <p className="text-sm text-destructive">
              Email address is required. Please request a password reset from the forgot password page.
            </p>
          </div>
          <ThemedButton asChild className="w-full">
            <Link href="/forgot-password">Request Password Reset</Link>
          </ThemedButton>
        </div>
      </div>
    )
  }

  if (success) {
    return (
      <div className="w-full space-y-6">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold">Password Reset Successful</h1>
        </div>
        <div className="space-y-4">
          <div className="flex flex-col items-center justify-center space-y-4 py-8">
            <CheckCircle2 className="h-12 w-12 text-green-600" />
            <p className="text-center text-sm text-muted-foreground">
              Your password has been reset successfully. Redirecting to sign in...
            </p>
            <ThemedButton asChild className="w-full">
              <Link href="/login">Go to Sign In</Link>
            </ThemedButton>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold">Reset Password</h1>
        <p className="text-sm text-muted-foreground">
          {otpVerified
            ? "Enter your new password below"
            : `Enter the 6-digit code sent to ${email}`}
        </p>
      </div>
      <div className="space-y-4">
        {!otpVerified ? (
          <>
            <div className="flex flex-col items-center space-y-4">
              <InputOTP
                maxLength={6}
                value={otp}
                onChange={setOtp}
                onComplete={handleOtpComplete}
                disabled={verifyOtpMutation.isPending}
              >
                <InputOTPGroup>
                  <InputOTPSlot index={0} />
                  <InputOTPSlot index={1} />
                  <InputOTPSlot index={2} />
                  <InputOTPSlot index={3} />
                  <InputOTPSlot index={4} />
                  <InputOTPSlot index={5} />
                </InputOTPGroup>
              </InputOTP>

              {verifyOtpMutation.isPending && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span>Verifying...</span>
                </div>
              )}
            </div>

            <div className="space-y-3">
              <ThemedButton
                onClick={() => verifyOtp(otp)}
                className="w-full"
                disabled={otp.length !== 6 || verifyOtpMutation.isPending}
                loading={verifyOtpMutation.isPending}
              >
                {verifyOtpMutation.isPending ? "Verifying..." : "Verify OTP"}
              </ThemedButton>

              <div className="text-center text-sm text-muted-foreground">
                <p>Didn't receive the code?</p>
                <ThemedButton
                  variant="ghost"
                  size="sm"
                  onClick={resendOtp}
                  disabled={resendOtpMutation.isPending}
                  loading={resendOtpMutation.isPending}
                  leftIcon={RefreshCw}
                  className="mt-2"
                >
                  {resendOtpMutation.isPending ? "Sending..." : "Resend OTP"}
                </ThemedButton>
              </div>

              <ThemedButton asChild variant="outline" className="w-full">
                <Link href="/forgot-password">Back to Forgot Password</Link>
              </ThemedButton>
            </div>
          </>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <input type="hidden" {...register("email")} />
            <input type="hidden" {...register("otp")} />

            <div className="space-y-2">
              <TextInput
                label="New Password"
                type="password"
                placeholder="Enter your new password"
                leftIcon={Lock}
                error={errors.password?.message}
                {...register("password")}
              />
              {password && <PasswordStrength password={password} />}
            </div>

            <div className="space-y-2">
              <TextInput
                label="Confirm New Password"
                type="password"
                placeholder="Confirm your new password"
                leftIcon={Lock}
                error={errors.confirmPassword?.message}
                {...register("confirmPassword")}
              />
            </div>

            <ThemedButton
              type="submit"
              className="w-full"
              loading={resetPasswordMutation.isPending}
              disabled={resetPasswordMutation.isPending}
            >
              {resetPasswordMutation.isPending ? "Resetting password..." : "Reset Password"}
            </ThemedButton>

            <ThemedButton asChild variant="ghost" className="w-full">
              <Link href="/login">Back to Sign In</Link>
            </ThemedButton>
          </form>
        )}
      </div>
    </div>
  )
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={
      <div className="w-full space-y-6">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold">Reset Password</h1>
          <p className="text-sm text-muted-foreground">
            Loading...
          </p>
        </div>
        <div className="space-y-4">
          <div className="animate-pulse space-y-4">
            <div className="h-10 bg-muted rounded-md"></div>
            <div className="h-10 bg-muted rounded-md"></div>
            <div className="h-10 bg-muted rounded-md"></div>
          </div>
        </div>
      </div>
    }>
      <ResetPasswordForm />
    </Suspense>
  )
}
