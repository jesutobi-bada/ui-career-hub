"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { registerSchema, type RegisterInput } from "@/lib/validations/auth"
import { ThemedButton } from "@/components/custom"
import { TextInput } from "@/components/custom"
import { PasswordStrength } from "@/components/auth/password-strength"
import { Mail, Lock, User } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { showToast } from "@/lib/toast"
import { useRegister } from "@/lib/api/hooks/auth"
import { useSession } from "next-auth/react"

export default function RegisterPage() {
  const router = useRouter()
  const registerMutation = useRegister()
  const { data: session, status } = useSession()

  // Redirect to dashboard if already logged in
  useEffect(() => {
    if (status === "authenticated" && session?.user) {
      router.push("/dashboard")
    }
  }, [status, session, router])

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      role: "student",
    },
  })

  const role = watch("role")
  const password = watch("password")

  const onSubmit = async (data: RegisterInput) => {
    registerMutation.mutate(data, {
      onSuccess: () => {
        // Redirect to verification page immediately
        router.push("/verify-email?email=" + encodeURIComponent(data.email))
      },
      onError: (error: any) => {
        // Error toast is handled automatically by useApiMutation
        console.error("Registration error:", error)
      },
    })
  }

  return (
    <div className="w-full space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold">Create an account</h1>
        <p className="text-sm text-muted-foreground">
          Enter your information to get started
        </p>
      </div>
      <div className="space-y-4">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <TextInput
                label="First Name"
                type="text"
                placeholder="John"
                leftIcon={User}
                error={errors.firstName?.message}
                {...register("firstName")}
              />
            </div>
            <div className="space-y-2">
              <TextInput
                label="Last Name"
                type="text"
                placeholder="Doe"
                leftIcon={User}
                error={errors.lastName?.message}
                {...register("lastName")}
              />
            </div>
          </div>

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
            <Label htmlFor="role">Account Type</Label>
            <Select
              value={role}
              onValueChange={(value) => setValue("role", value as "student" | "alumni")}
            >
              <SelectTrigger id="role" className="w-full">
                <SelectValue placeholder="Select account type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="student">Student</SelectItem>
                <SelectItem value="alumni">Alumni/Employer</SelectItem>
              </SelectContent>
            </Select>
            {errors.role && (
              <p className="text-sm text-destructive">{errors.role.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <TextInput
              label="Password"
              type="password"
              placeholder="Create a strong password"
              leftIcon={Lock}
              error={errors.password?.message}
              {...register("password")}
            />
            {password && <PasswordStrength password={password} />}
          </div>

          <div className="space-y-2">
            <TextInput
              label="Confirm Password"
              type="password"
              placeholder="Confirm your password"
              leftIcon={Lock}
              error={errors.confirmPassword?.message}
              {...register("confirmPassword")}
            />
          </div>

          <ThemedButton
            type="submit"
            className="w-full"
            loading={registerMutation.isPending}
            disabled={registerMutation.isPending}
            size="lg"
          >
            {registerMutation.isPending ? "Creating account..." : "Create account"}
          </ThemedButton>
        </form>

        <div className="text-center text-sm">
          Already have an account?{" "}
          <Link href="/login" className="text-primary hover:underline font-semibold">
            Sign in
          </Link>
        </div>
      </div>
    </div>
  )
}

