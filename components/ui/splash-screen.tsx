"use client"

import * as React from "react"
import { Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"

interface SplashScreenProps {
  message?: string
  className?: string
}

export function SplashScreen({ message = "Loading...", className }: SplashScreenProps) {
  return (
    <div
      className={cn(
        "fixed inset-0 z-50 flex flex-col items-center justify-center bg-background",
        className
      )}
    >
      <div className="flex flex-col items-center gap-4">
        {/* Logo/Brand */}
        <div className="flex flex-col items-center gap-2">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
            UI Career Hub
          </h1>
          <p className="text-sm text-muted-foreground">
            Connecting students to opportunities
          </p>
        </div>

        {/* Loading Spinner */}
        <div className="flex flex-col items-center gap-3 mt-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">{message}</p>
        </div>
      </div>
    </div>
  )
}


