"use client"

import { useEffect, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { loginSchema, type LoginInput } from "@/lib/validations/auth"
import { ThemedButton } from "@/components/custom"
import { TextInput } from "@/components/custom"
import { Mail, Lock } from "lucide-react"
import { showToast } from "@/lib/toast"
import { useLogin } from "@/lib/api/hooks/auth"
import { useQueryClient } from "@tanstack/react-query"
import { useSession } from "next-auth/react"

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const loginMutation = useLogin()
  const queryClient = useQueryClient()
  const { data: session, status, update: updateSession } = useSession()

  // Redirect to dashboard if already logged in
  useEffect(() => {
    if (status === "authenticated" && session?.user) {
      router.push("/dashboard")
    }
  }, [status, session, router])

  // Handle any auth errors from URL params
  useEffect(() => {
    const error = searchParams.get("error")
    if (error) {
      const getErrorMessage = (errorCode: string) => {
        switch (errorCode) {
          case "Configuration":
            return "There is a problem with the server configuration. Please contact support."
          case "AccessDenied":
            return "You do not have permission to sign in."
          case "Verification":
            return "The verification token has expired or has already been used."
          case "CredentialsSignin":
            return "Invalid email or password. Please check your credentials and try again."
          default:
            return "An error occurred during authentication. Please try again."
        }
      }

      showToast.error("Authentication failed", getErrorMessage(error))
      
      // Update URL to /login without error param, without navigation
      // This prevents form reset and cleans up the URL
      if (window.location.pathname !== "/login") {
        window.history.replaceState({}, "", "/login")
      } else {
        // If already on /login, just remove the error param
        const newUrl = new URL(window.location.href)
        newUrl.searchParams.delete("error")
        window.history.replaceState({}, "", newUrl.toString())
      }
    }
  }, [searchParams])

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  })

  const onSubmit = async (data: LoginInput) => {
    loginMutation.mutate(data, {
      onSuccess: async () => {
        // Immediately invalidate and refetch profile data
        await queryClient.invalidateQueries({ queryKey: ["profile"] })
        
        // Trigger session refresh to get the latest session data
        await updateSession()
        
        // Refresh the router to ensure all server components get updated
        router.refresh()
        
        // Check profile completion and redirect accordingly
        // We'll check this on the dashboard layout or onboarding page
        // For now, redirect to dashboard - the layout will handle onboarding redirect
        router.push("/dashboard")
      },
    })
  }

  return (
    <div className="w-full space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold">Welcome back</h1>
        <p className="text-sm text-muted-foreground">
          Sign in to your account to continue
        </p>
      </div>
      <div className="space-y-4">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <TextInput
              label="Email"
              type="email"
              placeholder="you@example.com"
              leftIcon={Mail}
              error={errors.email?.message}
              {...register("email")}
            />
          </div>

          <div className="space-y-2">
            <TextInput
              label="Password"
              type="password"
              placeholder="Enter your password"
              leftIcon={Lock}
              error={errors.password?.message}
              {...register("password")}
            />
          </div>

          <div className="flex items-center justify-between">
            <Link
              href="/forgot-password"
              className="text-sm text-primary hover:underline"
            >
              Forgot password?
            </Link>
          </div>

          <ThemedButton
            type="submit"
            className="w-full"
            loading={loginMutation.isPending}
            disabled={loginMutation.isPending}
          >
            {loginMutation.isPending ? "Signing in..." : "Sign in"}
          </ThemedButton>
        </form>

        <div className="text-center text-sm">
          Don't have an account?{" "}
          <Link href="/register" className="text-primary hover:underline font-semibold">
            Sign up
          </Link>
        </div>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="w-full space-y-6">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold">Welcome back</h1>
          <p className="text-sm text-muted-foreground">
            Sign in to your account to continue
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
      <LoginForm />
    </Suspense>
  )
}

