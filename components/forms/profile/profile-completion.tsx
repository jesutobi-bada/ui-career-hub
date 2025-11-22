"use client"

import * as React from "react"
import { CheckCircle2, Circle } from "lucide-react"
import { cn } from "@/lib/utils"
import { Progress } from "@/components/ui/progress"

export interface ProfileCompletionProps {
  completion: number // 0-100
  requiredFields: string[]
  completedFields: string[]
  className?: string
}

export function ProfileCompletion({
  completion,
  requiredFields,
  completedFields,
  className,
}: ProfileCompletionProps) {
  return (
    <div className={cn("w-full space-y-4", className)}>
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-medium">Profile Completion</h3>
          <span className="text-sm font-semibold text-muted-foreground">
            {Math.round(completion)}%
          </span>
        </div>
        <Progress value={completion} className="h-2" />
      </div>

      <div className="space-y-2">
        <p className="text-xs font-medium text-muted-foreground">Required Fields</p>
        <div className="space-y-1.5">
          {requiredFields.map((field) => {
            const isCompleted = completedFields.includes(field)
            return (
              <div
                key={field}
                className="flex items-center gap-2 text-sm"
              >
                {isCompleted ? (
                  <CheckCircle2 className="h-4 w-4 text-green-600" />
                ) : (
                  <Circle className="h-4 w-4 text-muted-foreground" />
                )}
                <span
                  className={cn(
                    isCompleted
                      ? "text-foreground"
                      : "text-muted-foreground"
                  )}
                >
                  {field}
                </span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

