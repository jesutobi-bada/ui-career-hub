"use client"

import * as React from "react"
import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { TextInput } from "@/components/custom"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { ThemedButton } from "@/components/custom"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { MessageSquare, Send, AlertCircle } from "lucide-react"
import { showToast } from "@/lib/toast"
import { api } from "@/lib/api"
import GoBackButton from "../../../components/custom/go-back"

const feedbackSchema = z.object({
  type: z.enum(["general", "sexual-assault", "harassment", "technical-issue", "suggestion", "complaint", "other"]).default("general"),
  subject: z.string().min(1, "Subject is required").max(200, "Subject cannot exceed 200 characters"),
  message: z.string().min(1, "Message is required").max(5000, "Message cannot exceed 5000 characters"),
  email: z.string().email("Invalid email").max(100, "Email too long").optional().or(z.literal("")),
})

type FeedbackInput = z.infer<typeof feedbackSchema>

export default function ContactPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = React.useState(false)

  // Redirect admins away from contact page
  React.useEffect(() => {
    if (status === "loading") return

    if (status === "authenticated") {
      const isAdmin = session?.user?.role === "admin" || session?.user?.role === "super-admin"
      if (isAdmin) {
        router.push("/admin")
      }
    }
  }, [session, status, router])

  if (status === "loading") {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  const isAdmin = session?.user?.role === "admin" || session?.user?.role === "super-admin"
  if (isAdmin) {
    return null
  }

  const {
    register,
    handleSubmit,
    control,
    watch,
    reset,
    formState: { errors },
  } = useForm<FeedbackInput>({
    resolver: zodResolver(feedbackSchema),
    defaultValues: {
      type: "general",
      subject: "",
      message: "",
      email: session?.user?.email || "",
    },
  })

  const feedbackType = watch("type")

  const onSubmit = async (data: FeedbackInput) => {
    try {
      setIsSubmitting(true)

      const response = await api.post<{ message: string; feedback: { id: string } }>("/feedback", {
        type: data.type,
        subject: data.subject,
        message: data.message,
        email: data.email || undefined,
      })

      showToast.success("Feedback submitted", "Thank you for your feedback. We'll review it soon.")
      
      // Reset form
      reset({
        type: "general",
        subject: "",
        message: "",
        email: session?.user?.email || "",
      })
    } catch (error: any) {
      showToast.error(
        "Failed to submit feedback",
        error?.response?.data?.error || "An error occurred. Please try again."
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  const getFeedbackTypeDescription = (type: string) => {
    const descriptions: Record<string, string> = {
      general: "General inquiries, questions, or comments",
      "sexual-assault": "Report incidents of sexual assault or misconduct",
      harassment: "Report harassment, bullying, or discrimination",
      "technical-issue": "Report bugs, errors, or technical problems",
      suggestion: "Suggest improvements or new features",
      complaint: "File a complaint about service or experience",
      other: "Other types of feedback",
    }
    return descriptions[type] || ""
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col gap-3 sm:gap-4">
        <GoBackButton href="/dashboard" />
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Contact Us</h1>
          <p className="text-sm sm:text-base text-muted-foreground mt-1">
            We'd love to hear from you. Send us your feedback, questions, or concerns.
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            Submit Feedback
          </CardTitle>
          <CardDescription>
            Your feedback helps us improve the platform. All submissions are reviewed by our team.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 sm:space-y-6">
            <div className="space-y-2">
              <Label htmlFor="type" className={errors.type ? "text-destructive" : ""}>
                Feedback Type <span className="text-destructive">*</span>
              </Label>
              <Controller
                name="type"
                control={control}
                render={({ field }) => (
                  <Select
                    value={field.value}
                    onValueChange={(value) => field.onChange(value as FeedbackInput["type"])}
                  >
                    <SelectTrigger className={errors.type ? "border-destructive" : ""}>
                      <SelectValue placeholder="Select feedback type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="general">General</SelectItem>
                      <SelectItem value="sexual-assault">Sexual Assault</SelectItem>
                      <SelectItem value="harassment">Harassment</SelectItem>
                      <SelectItem value="technical-issue">Technical Issue</SelectItem>
                      <SelectItem value="suggestion">Suggestion</SelectItem>
                      <SelectItem value="complaint">Complaint</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.type && (
                <p className="text-sm text-destructive">{errors.type.message}</p>
              )}
              {feedbackType && (
                <p className="text-xs sm:text-sm text-muted-foreground">
                  {getFeedbackTypeDescription(feedbackType)}
                </p>
              )}
            </div>

            {(feedbackType === "sexual-assault" || feedbackType === "harassment") && (
              <div className="flex items-start gap-2 p-3 sm:p-4 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-lg">
                <AlertCircle className="h-4 w-4 sm:h-5 sm:w-5 text-amber-600 dark:text-amber-400 mt-0.5 flex-shrink-0" />
                <div className="text-xs sm:text-sm text-amber-800 dark:text-amber-200">
                  <p className="font-semibold mb-1">Important:</p>
                  <p>
                    If you're reporting a serious incident, please also contact appropriate authorities.
                    Your feedback will be reviewed with high priority by our team.
                  </p>
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="subject" className={errors.subject ? "text-destructive" : ""}>
                Subject <span className="text-destructive">*</span>
              </Label>
              <TextInput
                id="subject"
                {...register("subject")}
                placeholder="Brief description of your feedback"
                className={errors.subject ? "border-destructive" : ""}
              />
              {errors.subject && (
                <p className="text-sm text-destructive">{errors.subject.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="message" className={errors.message ? "text-destructive" : ""}>
                Message <span className="text-destructive">*</span>
              </Label>
              <Textarea
                id="message"
                {...register("message")}
                placeholder="Please provide details about your feedback..."
                rows={8}
                className={errors.message ? "border-destructive" : ""}
              />
              {errors.message && (
                <p className="text-sm text-destructive">{errors.message.message}</p>
              )}
            </div>

            {!session?.user && (
              <div className="space-y-2">
                <Label htmlFor="email" className={errors.email ? "text-destructive" : ""}>
                  Email (Optional)
                </Label>
                <TextInput
                  id="email"
                  type="email"
                  {...register("email")}
                  placeholder="your.email@example.com"
                  className={errors.email ? "border-destructive" : ""}
                />
                {errors.email && (
                  <p className="text-sm text-destructive">{errors.email.message}</p>
                )}
                <p className="text-xs sm:text-sm text-muted-foreground">
                  Provide your email if you'd like us to respond to your feedback.
                </p>
              </div>
            )}

            {session?.user && (
              <div className="p-3 sm:p-4 bg-muted rounded-lg">
                <p className="text-xs sm:text-sm text-muted-foreground">
                  Submitting as: <span className="font-medium">{session.user.email}</span>
                </p>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 pt-2">
              <ThemedButton
                type="submit"
                disabled={isSubmitting}
                className="w-full sm:w-auto"
                leftIcon={Send}
              >
                {isSubmitting ? (
                  <>
                    <span className="animate-spin mr-2">⏳</span>
                    Submitting...
                  </>
                ) : (
                  "Submit Feedback"
                )}
              </ThemedButton>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>What happens next?</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 sm:space-y-4">
          <div className="flex gap-3 sm:gap-4">
            <div className="flex-shrink-0 w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-primary/10 flex items-center justify-center text-xs sm:text-sm font-semibold text-primary">
              1
            </div>
            <div>
              <h4 className="font-semibold text-sm sm:text-base mb-1">Submission Received</h4>
              <p className="text-xs sm:text-sm text-muted-foreground">
                Your feedback is received and assigned a priority based on the type.
              </p>
            </div>
          </div>
          <div className="flex gap-3 sm:gap-4">
            <div className="flex-shrink-0 w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-primary/10 flex items-center justify-center text-xs sm:text-sm font-semibold text-primary">
              2
            </div>
            <div>
              <h4 className="font-semibold text-sm sm:text-base mb-1">Review Process</h4>
              <p className="text-xs sm:text-sm text-muted-foreground">
                Our team reviews your feedback. Urgent matters (sexual assault, harassment) are prioritized.
              </p>
            </div>
          </div>
          <div className="flex gap-3 sm:gap-4">
            <div className="flex-shrink-0 w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-primary/10 flex items-center justify-center text-xs sm:text-sm font-semibold text-primary">
              3
            </div>
            <div>
              <h4 className="font-semibold text-sm sm:text-base mb-1">Response</h4>
              <p className="text-xs sm:text-sm text-muted-foreground">
                If you provided an email, we'll respond to your feedback. You can also check the status in your dashboard.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

