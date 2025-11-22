"use client"

import { useState, useEffect, Suspense } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import Link from "next/link"
import { ThemedButton, ThemedLink } from "@/components/custom"
import { CheckCircle2, XCircle, Mail, RefreshCw, Loader2 } from "lucide-react"
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp"
import { showToast } from "@/lib/toast"
import { useVerifyEmail, useResendOtp } from "@/lib/api/hooks/auth"
import { useSession } from "next-auth/react"
import { useQueryClient } from "@tanstack/react-query"

function VerifyEmailForm() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const email = searchParams.get("email")
  const [otp, setOtp] = useState("")
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle")
  const [message, setMessage] = useState<string>("")
  
  const verifyEmailMutation = useVerifyEmail()
  const resendOtpMutation = useResendOtp()
  const { data: session, status: sessionStatus, update: updateSession } = useSession()
  const queryClient = useQueryClient()

  // Redirect to dashboard if already logged in
  useEffect(() => {
    if (sessionStatus === "authenticated" && session?.user) {
      router.push("/dashboard")
    }
  }, [sessionStatus, session, router])

  useEffect(() => {
    if (!email) {
      setStatus("error")
      setMessage("Email address is required for verification.")
    }
  }, [email])

  const verifyEmail = async (otpCode: string) => {
    if (!email || otpCode.length !== 6) return

    setMessage("")

    verifyEmailMutation.mutate(
      { email, otp: otpCode },
      {
        onSuccess: async () => {
          setStatus("success")
          setMessage("Email verified successfully! Redirecting to complete your profile...")
          
          // Update session to reflect new authentication state
          await updateSession()
          
          // Invalidate and refetch profile data
          await queryClient.invalidateQueries({ queryKey: ["profile"] })
          
          // Refresh the router to ensure all server components get updated
          router.refresh()
          
          // Redirect to onboarding immediately (session is created by API)
          // This kicks off the onboarding flow for both students and employers
          setTimeout(() => {
            router.push("/onboarding")
          }, 500)
        },
        onError: (error: any) => {
          setStatus("error")
          const errorMessage = error?.response?.data?.error || 
                             error?.message || 
                             "Verification failed. Please try again."
          setMessage(errorMessage)
          // Error toast is handled automatically by useApiMutation
        },
      }
    )
  }

  const resendOtp = async () => {
    if (!email) return

    setMessage("")

    resendOtpMutation.mutate(
      { email },
      {
        onSuccess: () => {
          setOtp("") // Clear the OTP input
          setMessage("")
          // Success toast is handled automatically by useApiMutation
        },
        onError: (error: any) => {
          const errorMessage = error?.response?.data?.error || 
                             error?.message || 
                             "Failed to resend OTP. Please try again."
          setMessage(errorMessage)
          // Error toast is handled automatically by useApiMutation
        },
      }
    )
  }

  const handleOtpComplete = (value: string) => {
    if (value.length === 6) {
      verifyEmail(value)
    }
  }

  if (!email) {
    return (
      <div className="w-full space-y-6">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold">Verify Your Email</h1>
          <p className="text-sm text-muted-foreground">
            Email address is required for verification.
          </p>
        </div>
        <div className="space-y-4">
          <div className="rounded-lg bg-destructive/10 p-4 text-center">
            <XCircle className="mx-auto h-8 w-8 text-destructive mb-2" />
            <p className="text-sm text-destructive">
              Invalid verification link. Please register again.
            </p>
          </div>
          <ThemedLink asChild className="w-full" href="/register">
            Back to Registration
          </ThemedLink>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold">Verify Your Email</h1>
        <p className="text-sm text-muted-foreground">
          Enter the 6-digit code sent to <strong>{email}</strong>
        </p>
      </div>

      <div className="space-y-4">
        {status === "success" ? (
          <div className="flex flex-col items-center justify-center space-y-4 py-8">
            <CheckCircle2 className="h-12 w-12 text-green-600" />
            <p className="text-center text-sm text-muted-foreground">{message}</p>
            <ThemedButton
              onClick={() => router.push("/onboarding")}
              className="w-full"
              variant="default"
              size="lg"
            >
              Complete Your Profile
            </ThemedButton>
          </div>
        ) : (
          <>
            <div className="flex flex-col items-center space-y-4">
              <InputOTP
                maxLength={6}
                value={otp}
                onChange={setOtp}
                onComplete={handleOtpComplete}
                disabled={verifyEmailMutation.isPending}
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
            </div>

            <div className="space-y-3">
              <ThemedButton
                onClick={() => verifyEmail(otp)}
                className="w-full"
                size="lg"
                disabled={otp.length !== 6 || verifyEmailMutation.isPending}
                loading={verifyEmailMutation.isPending}
              >
                {verifyEmailMutation.isPending ? "Verifying..." : "Verify Email"}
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
                >
                  {resendOtpMutation.isPending ? "Sending..." : "Resend OTP"}
                </ThemedButton>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={
      <div className="w-full space-y-6">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold">Verify Your Email</h1>
          <p className="text-sm text-muted-foreground">
            Loading...
          </p>
        </div>
        <div className="space-y-4">
          <div className="animate-pulse space-y-4">
            <div className="h-10 bg-muted rounded-md"></div>
            <div className="h-10 bg-muted rounded-md"></div>
          </div>
        </div>
      </div>
    }>
      <VerifyEmailForm />
    </Suspense>
  )
}
