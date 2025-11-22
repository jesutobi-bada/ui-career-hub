"use client"

import { useMemo } from "react"
import { cn } from "@/lib/utils"

interface PasswordStrengthProps {
  password: string
  className?: string
}

type StrengthLevel = "weak" | "fair" | "good" | "strong"

export function PasswordStrength({ password, className }: PasswordStrengthProps) {
  const strength = useMemo(() => calculateStrength(password), [password])

  if (!password) return null

  const strengthConfig = {
    weak: {
      label: "Weak",
      color: "bg-red-500",
      textColor: "text-red-600",
      width: "w-1/4",
    },
    fair: {
      label: "Fair",
      color: "bg-orange-500",
      textColor: "text-orange-600",
      width: "w-2/4",
    },
    good: {
      label: "Good",
      color: "bg-yellow-500",
      textColor: "text-yellow-600",
      width: "w-3/4",
    },
    strong: {
      label: "Strong",
      color: "bg-green-500",
      textColor: "text-green-600",
      width: "w-full",
    },
  }

  const config = strengthConfig[strength]

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-center justify-between text-xs">
        <span className="text-muted-foreground">Password strength</span>
        <span className={cn("font-medium", config.textColor)}>{config.label}</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
        <div
          className={cn(
            "h-full transition-all duration-300 ease-in-out",
            config.color,
            config.width
          )}
        />
      </div>
      <PasswordRequirements password={password} />
    </div>
  )
}

function PasswordRequirements({ password }: { password: string }) {
  const requirements = [
    {
      label: "At least 8 characters",
      met: password.length >= 8,
    },
    {
      label: "One uppercase letter",
      met: /[A-Z]/.test(password),
    },
    {
      label: "One lowercase letter",
      met: /[a-z]/.test(password),
    },
    {
      label: "One number",
      met: /\d/.test(password),
    },
    {
      label: "One special character",
      met: /[!@#$%^&*(),.?":{}|<>]/.test(password),
    },
  ]

  return (
    <ul className="space-y-1 text-xs">
      {requirements.map((req, index) => (
        <li
          key={index}
          className={cn(
            "flex items-center gap-2",
            req.met ? "text-green-600" : "text-muted-foreground"
          )}
        >
          <span className={cn(req.met ? "text-green-600" : "text-muted-foreground")}>
            {req.met ? "✓" : "○"}
          </span>
          <span>{req.label}</span>
        </li>
      ))}
    </ul>
  )
}

function calculateStrength(password: string): StrengthLevel {
  if (!password) return "weak"

  let score = 0

  // Length check
  if (password.length >= 8) score++
  if (password.length >= 12) score++

  // Character variety checks
  if (/[a-z]/.test(password)) score++
  if (/[A-Z]/.test(password)) score++
  if (/\d/.test(password)) score++
  if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) score++

  // Determine strength level
  if (score <= 2) return "weak"
  if (score === 3) return "fair"
  if (score === 4) return "good"
  return "strong"
}

