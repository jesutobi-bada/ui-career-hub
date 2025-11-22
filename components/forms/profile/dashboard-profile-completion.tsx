"use client"

import * as React from "react"
import { CheckCircle2, Circle, ArrowRight } from "lucide-react"
import { cn } from "@/lib/utils"
import { Progress } from "@/components/ui/progress"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ThemedLink } from "@/components/custom"

export interface DashboardProfileCompletionProps {
  completion: number // 0-100
  requiredFields: string[]
  completedFields: string[]
  className?: string
}

export function DashboardProfileCompletion({
  completion,
  requiredFields,
  completedFields,
  className,
}: DashboardProfileCompletionProps) {
  const isComplete = completion === 100

  return (
    <Card className={cn("w-full", className)}>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Profile Completion</span>
          <span className="text-lg font-bold text-primary">
            {Math.round(completion)}%
          </span>
        </CardTitle>
        <CardDescription>
          {isComplete
            ? "Your profile is complete! You're all set for better job matches."
            : "Complete your profile to get better tailored job suggestions and improve your application success rate."}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Progress value={completion} className="h-3" />
        </div>

        <div className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground">Profile Sections</p>
          <div className="space-y-1.5">
            {requiredFields.map((field) => {
              const isCompleted = completedFields.includes(field)
              return (
                <div
                  key={field}
                  className="flex items-center gap-2 text-sm"
                >
                  {isCompleted ? (
                    <CheckCircle2 className="h-4 w-4 text-green-600 flex-shrink-0" />
                  ) : (
                    <Circle className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                  )}
                  <span
                    className={cn(
                      "flex-1",
                      isCompleted
                        ? "text-foreground line-through"
                        : "text-foreground"
                    )}
                  >
                    {field}
                  </span>
                </div>
              )
            })}
          </div>
        </div>

        {!isComplete && (
          <ThemedLink
            href="/profile"
            variant="default"
            className="w-full"
            rightIcon={ArrowRight}
          >
            Complete Profile
          </ThemedLink>
        )}
      </CardContent>
    </Card>
  )
}

