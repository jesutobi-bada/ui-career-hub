"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import type { LucideIcon } from "lucide-react"
import { Eye, EyeOff } from "lucide-react"

import { cn } from "@/lib/utils"

const textInputVariants = cva(
  "file:text-foreground placeholder:text-xs lg:placeholder:text-sm placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground dark:bg-input/30 flex w-full rounded-md border bg-transparent px-3 py-1 text-base transition-[color,box-shadow] outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
  {
    variants: {
      variant: {
        default: "border-input focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]",
        error: "border-destructive focus-visible:border-destructive focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40",
        success: "border-green-600 focus-visible:border-green-600 focus-visible:ring-green-500/20",
      },
      size: {
        sm: "h-8 px-2.5 text-sm",
        default: "h-9 px-3",
        lg: "h-11 px-4 text-base",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface TextInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size">,
    VariantProps<typeof textInputVariants> {
  leftIcon?: LucideIcon
  rightIcon?: LucideIcon
  label?: string
  error?: string
  helperText?: string
}

const TextInput = React.forwardRef<HTMLInputElement, TextInputProps>(
  (
    {
      className,
      variant,
      size,
      leftIcon: LeftIcon,
      rightIcon: RightIcon,
      label,
      error,
      helperText,
      id,
      type,
      ...props
    },
    ref
  ) => {
    const generatedId = React.useId()
    const inputId = id || generatedId
    const hasError = !!error || variant === "error"
    const displayVariant = hasError ? "error" : variant
    
    // Password visibility toggle state
    const [showPassword, setShowPassword] = React.useState(false)
    const isPasswordType = type === "password"
    const actualType = isPasswordType && showPassword ? "text" : type || "text"
    
    // Determine if we should show password toggle
    const showPasswordToggle = isPasswordType && !RightIcon

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="mb-1.5 block text-sm font-medium text-foreground"
          >
            {label}
          </label>
        )}
        <div className="relative">
          {LeftIcon && (
            <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
              <LeftIcon className="size-4" aria-hidden="true" />
            </div>
          )}
          <input
            ref={ref}
            id={inputId}
            type={actualType}
            data-slot="text-input"
            className={cn(
              textInputVariants({ variant: displayVariant, size }),
              LeftIcon && "pl-9",
              (RightIcon || showPasswordToggle) && "pr-9",
              className
            )}
            aria-invalid={hasError}
            aria-describedby={
              error ? `${inputId}-error` : helperText ? `${inputId}-helper` : undefined
            }
            {...props}
          />
          {RightIcon && (
            <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
              <RightIcon className="size-4" aria-hidden="true" />
            </div>
          )}
          {showPasswordToggle && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                setShowPassword(!showPassword)
              }}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 rounded-sm cursor-pointer"
              aria-label={showPassword ? "Hide password" : "Show password"}
              tabIndex={0}
            >
              {showPassword ? (
                <EyeOff className="size-4" aria-hidden="true" />
              ) : (
                <Eye className="size-4" aria-hidden="true" />
              )}
            </button>
          )}
        </div>
        {error && (
          <p
            id={`${inputId}-error`}
            className="mt-1.5 text-sm text-destructive"
            role="alert"
          >
            {error}
          </p>
        )}
        {helperText && !error && (
          <p id={`${inputId}-helper`} className="mt-1.5 text-sm text-muted-foreground">
            {helperText}
          </p>
        )}
      </div>
    )
  }
)

TextInput.displayName = "TextInput"

export { TextInput, textInputVariants }

