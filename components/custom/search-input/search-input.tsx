"use client"

import * as React from "react"
import { useRouter, useSearchParams, usePathname } from "next/navigation"
import { cva, type VariantProps } from "class-variance-authority"
import { Search, X } from "lucide-react"

import { cn } from "@/lib/utils"
import { useDebounce } from "@/hooks/use-debounce"
import { ThemedButton } from "../button/button"

const searchInputVariants = cva(
  "file:text-foreground placeholder:text-xs lg:placeholder:text-sm placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground dark:bg-input/30 flex w-full rounded-md border bg-transparent px-3 py-1 text-base shadow-xs transition-[color,box-shadow] outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
  {
    variants: {
      variant: {
        default: "border-input focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]",
        error: "border-destructive focus-visible:border-destructive focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40",
      },
      size: {
        sm: "h-8 px-2.5 text-sm pl-9",
        default: "h-9 px-3 pl-10",
        lg: "h-11 px-4 text-base pl-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface SearchInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size" | "onChange">,
    VariantProps<typeof searchInputVariants> {
  paramName?: string
  debounceMs?: number
  onSearchChange?: (value: string) => void
  label?: string
  placeholder?: string
  showClearButton?: boolean
}

const SearchInput = React.forwardRef<HTMLInputElement, SearchInputProps>(
  (
    {
      className,
      variant,
      size,
      paramName = "search",
      debounceMs = 300,
      onSearchChange,
      label,
      placeholder = "Search...",
      showClearButton = true,
      id,
      ...props
    },
    ref
  ) => {
    const router = useRouter()
    const pathname = usePathname()
    const searchParams = useSearchParams()
    const [searchValue, setSearchValue] = React.useState(
      searchParams?.get(paramName) || ""
    )
    const debouncedSearch = useDebounce(searchValue, debounceMs)
    const inputId = id || `search-input-${Math.random().toString(36).substr(2, 9)}`

    // Update URL when debounced value changes
    React.useEffect(() => {
      // Skip if router is not available (e.g., in Storybook without proper setup)
      if (!router || !searchParams) {
        onSearchChange?.(debouncedSearch.trim())
        return
      }

      const params = new URLSearchParams(searchParams.toString())
      
      if (debouncedSearch.trim()) {
        params.set(paramName, debouncedSearch.trim())
      } else {
        params.delete(paramName)
      }

      const newUrl = `${pathname}?${params.toString()}`
      router.replace(newUrl, { scroll: false })

      // Call optional onChange callback
      onSearchChange?.(debouncedSearch.trim())
    }, [debouncedSearch, paramName, pathname, router, searchParams, onSearchChange])

    // Sync with URL params on mount or when param changes externally
    React.useEffect(() => {
      if (!searchParams) return
      const paramValue = searchParams.get(paramName) || ""
      // Only update if the URL param actually changed (not from our own updates)
      // Use a ref to track if we're updating from user input vs URL change
      setSearchValue((prev) => {
        if (prev !== paramValue) {
          return paramValue
        }
        return prev
      })
    }, [searchParams?.toString(), paramName]) // Use toString() to detect actual changes

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      setSearchValue(e.target.value)
    }

    const handleClear = () => {
      setSearchValue("")
      if (router && searchParams) {
        const params = new URLSearchParams(searchParams.toString())
        params.delete(paramName)
        router.replace(`${pathname}?${params.toString()}`, { scroll: false })
      }
      onSearchChange?.("")
    }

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
          <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
            <Search className="size-4" aria-hidden="true" />
          </div>
          <input
            ref={ref}
            id={inputId}
            type="search"
            data-slot="search-input"
            value={searchValue}
            onChange={handleChange}
            placeholder={placeholder}
            className={cn(
              searchInputVariants({ variant, size }),
              showClearButton && searchValue && "pr-10",
              className
            )}
            {...props}
          />
          {showClearButton && searchValue && (
            <div className="absolute right-2 top-1/2 -translate-y-1/2">
              <ThemedButton
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={handleClear}
                aria-label="Clear search"
                className="h-6 w-6"
              >
                <X className="size-3" />
              </ThemedButton>
            </div>
          )}
        </div>
      </div>
    )
  }
)

SearchInput.displayName = "SearchInput"

export { SearchInput, searchInputVariants }

