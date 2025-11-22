"use client"

import * as React from "react"
import Link from "next/link"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import type { LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"

const linkVariants = cva(
  "inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all duration-200 ease-in-out outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-ring active:scale-[0.98] [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-sm hover:bg-primary/90 hover:shadow-md active:bg-primary/95",
        destructive:
          "bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90 hover:shadow-md active:bg-destructive/95 focus-visible:ring-destructive/20",
        outline:
          "border-2 border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground hover:border-accent-foreground/20 active:bg-accent/90",
        secondary:
          "bg-secondary text-secondary-foreground shadow-sm hover:bg-secondary/80 hover:shadow-md active:bg-secondary/90",
        ghost:
          "hover:bg-accent hover:text-accent-foreground active:bg-accent/80",
        link: "text-primary underline-offset-4 hover:underline active:text-primary/80 bg-transparent shadow-none hover:shadow-none",
        success:
          "bg-green-600 text-white shadow-sm hover:bg-green-700 hover:shadow-md active:bg-green-800 focus-visible:ring-green-500/20",
        warning:
          "bg-yellow-600 text-white shadow-sm hover:bg-yellow-700 hover:shadow-md active:bg-yellow-800 focus-visible:ring-yellow-500/20",
        muted: "text-muted-foreground hover:text-muted-foreground/80 bg-transparent shadow-none hover:shadow-none",
        accent: "text-accent-foreground hover:text-accent-foreground/80 bg-transparent shadow-none hover:shadow-none",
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

export interface ThemedLinkProps
  extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href">,
    VariantProps<typeof linkVariants> {
  href: string
  external?: boolean
  leftIcon?: LucideIcon
  rightIcon?: LucideIcon
  icon?: LucideIcon
  iconPosition?: "left" | "right"
  children: React.ReactNode
  asChild?: boolean
}

const ThemedLink = React.forwardRef<HTMLAnchorElement, ThemedLinkProps>(
  (
    {
      className,
      variant,
      size,
      width,
      href,
      external = false,
      asChild = false,
      leftIcon: LeftIcon,
      rightIcon: RightIcon,
      icon: Icon,
      iconPosition = "left",
      children,
      ...props
    },
    ref
  ) => {
    // Determine which icon to show
    const LeftIconComponent = Icon && iconPosition === "left" ? Icon : LeftIcon
    const RightIconComponent = Icon && iconPosition === "right" ? Icon : RightIcon

    // Check if external link
    const isExternal =
      external || href.startsWith("http") || href.startsWith("//")

    const linkClasses = cn(linkVariants({ variant, size, width, className }))

    const linkContent = (
      <>
        {LeftIconComponent && (
          <LeftIconComponent
            className="transition-transform"
            aria-hidden="true"
          />
        )}
        {children && <span>{children}</span>}
        {RightIconComponent && (
          <RightIconComponent
            className="transition-transform"
            aria-hidden="true"
          />
        )}
      </>
    )

    // If asChild, use Slot to pass props to child
    if (asChild) {
      const Comp = Slot
      return (
        <Comp ref={ref} className={linkClasses} {...props}>
          {linkContent}
        </Comp>
      )
    }

    if (isExternal) {
      return (
        <a
          ref={ref}
          href={href}
          className={linkClasses}
          target="_blank"
          rel="noopener noreferrer"
          {...props}
        >
          {linkContent}
        </a>
      )
    }

    return (
      <Link
        ref={ref}
        href={href}
        className={linkClasses}
        {...props}
      >
        {linkContent}
      </Link>
    )
  }
)

ThemedLink.displayName = "ThemedLink"

export { ThemedLink, linkVariants }

