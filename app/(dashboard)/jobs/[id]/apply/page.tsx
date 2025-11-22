"use client";

import * as React from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  Card,
  CardContent,  
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft } from "lucide-react";
import { ThemedButton } from "@/components/custom";
import { ApplicationForm } from "@/components/forms/job/application-form";
import { useJob } from "@/lib/api/hooks/job";
import { useHasApplied } from "@/lib/api/hooks/application";
import { useDashboardContext } from "@/providers/dashboard-provider";


export default function ApplyJobPage() {
  const params = useParams();
  const router = useRouter();
  const { data: session, status: sessionStatus } = useSession();
  const jobId = (params?.id as string) || "";
  const { profileData } = useDashboardContext();

  const { data: jobData, isLoading: isLoadingJob } = useJob(jobId);
  const { data: hasAppliedData, isLoading: isLoadingHasApplied } =
    useHasApplied(jobId, {
      enabled: session?.user?.role === "student" && !!jobId,
    });

  const hasApplied = hasAppliedData?.hasApplied || false;

  // Get resume URL from student profile
  const resumeUrl = React.useMemo(() => {
    if (profileData?.profile && "resumeUrl" in profileData.profile) {
      return (profileData.profile as any).resumeUrl || null;
    }
    return null;
  }, [profileData]);

  const handleSuccess = () => {
    router.push(`/applications`);
  };

  const handleCancel = () => {
    router.back();
  };

  // Show loading state
  if (sessionStatus === "loading" || isLoadingJob || isLoadingHasApplied) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-4">
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-32 w-full" />
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Check if user is a student
  if (session?.user?.role !== "student") {
    return (
      <div className="space-y-6">
        <Card>
          <CardContent className="pt-6">
            <p className="text-center text-muted-foreground">
              Only students can apply for jobs.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Check if job exists
  if (!jobData?.job) {
    return (
      <div className="space-y-6">
        <Card>
          <CardContent className="pt-6">
            <p className="text-center text-muted-foreground">Job not found</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const job = jobData.job;

  // Check if job is active
  if (job.status !== "active") {
    return (
      <div className="space-y-6">
        <ThemedButton
          variant="ghost"
          onClick={() => router.back()}
          className="mb-4"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </ThemedButton>
        <Card>
          <CardContent className="pt-6">
            <p className="text-center text-muted-foreground">
              This job is no longer accepting applications.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Check if already applied
  if (hasApplied) {
    return (
      <div className="space-y-6">
        <ThemedButton
          variant="ghost"
          onClick={() => router.back()}
          className="mb-4"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </ThemedButton>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center space-y-4">
              <p className="text-muted-foreground">
                You have already applied for this job.
              </p>
              <ThemedButton onClick={() => router.push("/applications")}>
                View My Applications
              </ThemedButton>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Section with Back Button */}
      
        <div className="flex items-center gap-2">
          
            <ThemedButton
              variant="ghost"
              onClick={() => router.back()}
              size="icon"
              leftIcon={ArrowLeft}
            />
            <h1 className="text-3xl font-bold">Applying for: {job.title}</h1>
        </div>
        

      {/* Application Form */}
      <Card>
        <CardContent className="pt-6">
          <ApplicationForm
            jobId={jobId}
            jobTitle={job.title}
            defaultResumeUrl={resumeUrl}
            onSuccess={handleSuccess}
            onCancel={handleCancel}
          />
        </CardContent>
      </Card>
    </div>
  );
}
