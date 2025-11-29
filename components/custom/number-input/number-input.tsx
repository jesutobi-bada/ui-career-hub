"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import type { LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"

const numberInputVariants = cva(
  "file:text-foreground placeholder:text-xs lg:placeholder:text-sm placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground dark:bg-input/30 flex w-full rounded-md border bg-transparent px-3 py-1 text-base shadow-xs transition-[color,box-shadow] outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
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

export interface NumberInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size" | "type" | "value" | "onChange">,
    VariantProps<typeof numberInputVariants> {
  leftIcon?: LucideIcon
  rightIcon?: LucideIcon
  label?: string
  error?: string
  helperText?: string
  currency?: string
  value?: number | string
  onChange?: (value: number | null) => void
  allowDecimals?: boolean
  min?: number
  max?: number
}

const NumberInput = React.forwardRef<HTMLInputElement, NumberInputProps>(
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
      currency,
      value,
      onChange,
      allowDecimals = false,
      min,
      max,
      id,
      ...props
    },
    ref
  ) => {
    const inputId = id || `number-input-${Math.random().toString(36).substr(2, 9)}`
    const hasError = !!error || variant === "error"
    const displayVariant = hasError ? "error" : variant

    // Format number with commas
    const formatNumber = (num: number | string | null | undefined): string => {
      if (num === null || num === undefined || num === "") return ""
      
      const numStr = typeof num === "string" ? num.replace(/,/g, "") : String(num)
      if (!numStr || numStr === "-") return numStr

      // Handle decimals
      const parts = numStr.split(".")
      const integerPart = parts[0] || ""
      const decimalPart = parts[1] !== undefined ? `.${parts[1]}` : ""

      // Remove leading zeros (except for single zero or negative sign)
      let cleanedInteger = integerPart.replace(/^0+/, "") || "0"
      if (integerPart.startsWith("-")) {
        cleanedInteger = "-" + cleanedInteger.replace(/^-/, "").replace(/^0+/, "") || "0"
      }

      // Add commas to integer part
      const formattedInteger = cleanedInteger.replace(/\B(?=(\d{3})+(?!\d))/g, ",")
      
      return formattedInteger + decimalPart
    }

    // Parse formatted number back to number
    const parseNumber = (formatted: string): number | null => {
      if (!formatted || formatted === "-") return null
      const cleaned = formatted.replace(/,/g, "")
      const parsed = allowDecimals ? parseFloat(cleaned) : parseInt(cleaned, 10)
      return isNaN(parsed) ? null : parsed
    }

    const [displayValue, setDisplayValue] = React.useState(() => {
      if (value === null || value === undefined) return ""
      return formatNumber(value)
    })

    // Sync with external value changes
    React.useEffect(() => {
      if (value === null || value === undefined) {
        setDisplayValue("")
      } else {
        setDisplayValue(formatNumber(value))
      }
    }, [value])

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      let inputValue = e.target.value

      // Allow negative sign only at the start
      if (inputValue.includes("-") && !inputValue.startsWith("-")) {
        return
      }

      // Remove any non-numeric characters (except decimal point and negative sign)
      if (allowDecimals) {
        inputValue = inputValue.replace(/[^\d.-]/g, "")
        // Only allow one decimal point
        const parts = inputValue.split(".")
        if (parts.length > 2) {
          inputValue = parts[0] + "." + parts.slice(1).join("")
        }
      } else {
        inputValue = inputValue.replace(/[^\d-]/g, "")
      }

      // Format the number
      const formatted = formatNumber(inputValue)
      setDisplayValue(formatted)

      // Parse and call onChange
      const parsed = parseNumber(formatted)
      
      // Apply min/max constraints
      let finalValue = parsed
      if (finalValue !== null) {
        if (min !== undefined && finalValue < min) {
          finalValue = min
          setDisplayValue(formatNumber(min))
        }
        if (max !== undefined && finalValue > max) {
          finalValue = max
          setDisplayValue(formatNumber(max))
        }
      }

      onChange?.(finalValue)
    }

    const handleBlur = () => {
      // On blur, ensure the value is properly formatted
      const parsed = parseNumber(displayValue)
      if (parsed !== null) {
        setDisplayValue(formatNumber(parsed))
      } else if (displayValue !== "" && displayValue !== "-") {
        setDisplayValue("")
        onChange?.(null)
      }
    }

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="mb-1.5 block text-sm font-medium text-foreground"
          >
            {label}
            {currency && (
              <span className="ml-1 text-muted-foreground">({currency})</span>
            )}
          </label>
        )}
        <div className="relative">
          {currency && !LeftIcon && (
            <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm font-medium">
              {currency}
            </div>
          )}
          {LeftIcon && (
            <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
              <LeftIcon className="size-4" aria-hidden="true" />
            </div>
          )}
          <input
            ref={ref}
            id={inputId}
            type="text"
            inputMode="numeric"
            data-slot="number-input"
            value={displayValue}
            onChange={handleChange}
            onBlur={handleBlur}
            className={cn(
              numberInputVariants({ variant: displayVariant, size }),
              (LeftIcon || currency) && "pl-9",
              RightIcon && "pr-9",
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

NumberInput.displayName = "NumberInput"

export { NumberInput, numberInputVariants }

