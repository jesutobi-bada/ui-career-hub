"use client"

import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import { Loader2 } from "lucide-react"
import type { LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all duration-200 ease-in-out disabled:pointer-events-none disabled:opacity-50 outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-ring active:scale-[0.98] [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-sm hover:bg-primary/90 hover:shadow-md active:bg-primary/95",
        destructive:
          "bg-destructive text-white shadow-sm hover:bg-destructive/90 hover:shadow-md active:bg-destructive/95 focus-visible:ring-destructive/20",
        outline:
          "border-2 border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground hover:border-accent-foreground/20 active:bg-accent/90",
        secondary:
          "bg-secondary text-secondary-foreground shadow-sm hover:bg-secondary/80 hover:shadow-md active:bg-secondary/90",
        ghost:
          "hover:bg-accent hover:text-accent-foreground active:bg-accent/80",
        link: "text-primary underline-offset-4 hover:underline active:text-primary/80",
        success:
          "bg-green-600 text-white shadow-sm hover:bg-green-700 hover:shadow-md active:bg-green-800 focus-visible:ring-green-500/20",
        warning:
          "bg-yellow-600 text-white shadow-sm hover:bg-yellow-700 hover:shadow-md active:bg-yellow-800 focus-visible:ring-yellow-500/20",
      },
      size: {
        xs: "h-7 px-2.5 text-xs gap-1.5 [&_svg]:size-3",
        sm: "h-8 px-3 text-sm gap-1.5 [&_svg]:size-3.5",
        default: "h-9 px-4 text-sm gap-2 [&_svg]:size-4",
        lg: "h-11 px-6 text-base gap-2.5 [&_svg]:size-5",
        xl: "h-12 px-8 text-lg gap-3 [&_svg]:size-6",
        icon: "size-9 p-0 [&_svg]:size-4",
        "icon-sm": "size-8 p-0 [&_svg]:size-3.5",
        "icon-lg": "size-11 p-0 [&_svg]:size-5",
      },
      width: {
        auto: "w-auto",
        full: "w-full",
        fit: "w-fit",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
      width: "auto",
    },
  }
)

export interface ThemedButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
  loading?: boolean
  leftIcon?: LucideIcon
  rightIcon?: LucideIcon
  icon?: LucideIcon
  iconPosition?: "left" | "right"
}

const ThemedButton = React.forwardRef<HTMLButtonElement, ThemedButtonProps>(
  (
    {
      className,
      variant,
      size,
      width,
      asChild = false,
      disabled,
      loading = false,
      leftIcon: LeftIcon,
      rightIcon: RightIcon,
      icon: Icon,
      iconPosition = "left",
      children,
      ...props
    },
    ref
  ) => {
    const Comp = asChild ? Slot : "button"
    const isDisabled = disabled || loading

    // Determine which icon to show
    const LeftIconComponent = loading
      ? Loader2
      : Icon && iconPosition === "left"
        ? Icon
        : LeftIcon
    const RightIconComponent = Icon && iconPosition === "right" ? Icon : RightIcon

    // When asChild is true, we can't render multiple children (Slot expects one child)
    // So we wrap everything in a single fragment/span, or don't render icons
    if (asChild) {
      // For asChild, we only pass props and let the child handle content
      // If icons are needed, they should be part of the child component
      return (
        <Comp
          ref={ref}
          className={cn(buttonVariants({ variant, size, width, className }))}
          disabled={isDisabled}
          aria-disabled={isDisabled}
          {...props}
        >
          {children}
        </Comp>
      )
    }

    return (
      <Comp
        ref={ref}
        className={cn(buttonVariants({ variant, size, width, className }))}
        disabled={isDisabled}
        aria-disabled={isDisabled}
        {...props}
      >
        {LeftIconComponent && (
          <LeftIconComponent
            className={cn(
              "transition-transform",
              loading && "animate-spin"
            )}
            aria-hidden="true"
          />
        )}
        {children && <span>{children}</span>}
        {RightIconComponent && !loading && (
          <RightIconComponent className="transition-transform" aria-hidden="true" />
        )}
      </Comp>
    )
  }
)

ThemedButton.displayName = "ThemedButton"

export { ThemedButton, buttonVariants }

