"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ThemedButton } from "@/components/custom";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  MoreVertical,
  Eye,
  Edit,
  Trash2,
  Bookmark,
  BookmarkCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { IJob } from "@/types/models";

interface JobWithDetails extends Omit<IJob, "postedById"> {
  id: string;
  postedById:
    | string
      | {
        id: string;
        firstName: string;
        lastName: string;
        email: string;
        image: string | null;
        companyName?: string | null;
        companyLogo?: string | null;
        profilePictureUrl?: string | null;
        position?: string | null;
        website?: string | null;
      };
}

interface JobCardProps {
  job: JobWithDetails;
  onView?: (id: string) => void;
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
  onApply?: (id: string) => void;
  onBookmark?: (id: string) => void;
  showActions?: boolean;
  showCompanyInfo?: boolean;
  isSaved?: boolean;
}

export function JobCard({
  job,
  onView,
  onEdit,
  onDelete,
  // onApply,
  onBookmark,
  showActions = false,
  showCompanyInfo,
  isSaved = false,
}: JobCardProps) {
  const router = useRouter();

  // Get employer user ID for profile navigation
  const employerId =
    typeof job.postedById === "string" ? job.postedById : job.postedById.id;

  // Get company/employer name - prioritize profile data over account data
  // For organizations: always use companyName
  // For individuals: use firstName + lastName
  const companyName =
    typeof job.postedById === "string"
      ? "Company"
      : job.postedById.companyName // Organization profile takes priority
        ? job.postedById.companyName
        : `${job.postedById.firstName} ${job.postedById.lastName}`; // Fallback to personal name only if no company name

  // Get employer avatar with priority: companyLogo > profilePictureUrl > image > initials
  const getEmployerAvatar = () => {
    if (typeof job.postedById === "string") return null;

    // Priority order: companyLogo > profilePictureUrl > image
    return (
      job.postedById.companyLogo ||
      job.postedById.profilePictureUrl ||
      job.postedById.image ||
      null
    );
  };

  // Get initials for fallback
  // For organizations: use company name initials
  // For individuals: use firstName + lastName initials
  const getInitials = () => {
    if (typeof job.postedById === "string") return companyName[0] || "C";
    
    // If company name exists, use company name initials (for organizations)
    if (job.postedById.companyName) {
      const companyInitials = job.postedById.companyName
        .split(" ")
        .map((word: string) => word[0])
        .join("")
        .toUpperCase()
        .slice(0, 2); // Max 2 letters
      return companyInitials || companyName[0] || "C";
    }
    
    // Fallback to person's name initials (for individuals)
    const firstName = job.postedById.firstName || "";
    const lastName = job.postedById.lastName || "";
    return `${firstName[0] || ""}${lastName[0] || ""}`.toUpperCase() || companyName[0] || "C";
  };

  const employerAvatar = getEmployerAvatar();

  // Format job type for display
  const formatJobType = (jobType: string) => {
    return jobType
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  // Format location for display
  const formatLocation = (location: string) => {
    return location
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  // Get brief description (first 150 characters)
  const getBriefDescription = (description: string) => {
    if (description.length <= 150) return description;
    return description.substring(0, 150).trim() + "...";
  };

  // Handle employer profile navigation
  const handleEmployerClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (employerId) {
      router.push(`/employers/${employerId}`);
    }
  };

  const handleView = () => {
    if (onView) {
      onView(job.id);
    }
  };

  return (
    <Card
      className={cn(
        "hover:shadow-md transition-shadow p-0",
        job.status === "draft" && "opacity-75"
      )}
    >
      <CardContent className="p-4 sm:p-5">
        {/* Top Row: Company Logo (left) and Bookmark (right) */}
        <div className="flex items-start justify-between mb-3 sm:mb-4">
          {showCompanyInfo && (
            <div
              className="flex gap-1 flex-col cursor-pointer hover:opacity-80 transition-opacity"
              onClick={handleEmployerClick}
            >
              <Avatar className="h-10 w-10 border border-primary">
                <AvatarImage
                  src={employerAvatar || undefined}
                  alt={companyName}
                />
                <AvatarFallback className="bg-white text-primary font-semibold">
                  {getInitials()}
                </AvatarFallback>
              </Avatar>
              {/* Company Name - Clickable */}
              {showCompanyInfo && (
                <div className="mb-3" onClick={handleEmployerClick}>
                  <span className="text-sm font-medium text-primary underline cursor-pointer hover:text-primary/80 transition-colors">
                    {companyName}
                  </span>
                </div>
              )}
            </div>
          )}
          <div className="flex items-center gap-2 shrink-0">
            {onBookmark && (
              <ThemedButton
                size="icon"
                onClick={(e) => {
                  e.stopPropagation();
                  if (onBookmark) onBookmark(job.id);
                }}
                variant={isSaved ? "default" : "outline"}
                leftIcon={isSaved ? BookmarkCheck : Bookmark}
                className={cn(
                  "h-9.5 w-9.5 shadow-none border border-primary",
                  isSaved && "text-white"
                )}
              />
            )}
            {showActions && (onEdit || onDelete) && (
              <DropdownMenu>
                <DropdownMenuTrigger
                  asChild
                  onClick={(e) => e.stopPropagation()}
                >
                  <ThemedButton
                    variant="ghost"
                    size="icon"
                    className="shrink-0 h-8 w-8"
                  >
                    <MoreVertical className="h-4 w-4" />
                  </ThemedButton>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {onView && (
                    <DropdownMenuItem
                      onClick={(e) => {
                        e.stopPropagation();
                        onView(job.id);
                      }}
                    >
                      <Eye className="mr-2 h-4 w-4" />
                      View
                    </DropdownMenuItem>
                  )}
                  {onEdit && (
                    <DropdownMenuItem
                      onClick={(e) => {
                        e.stopPropagation();
                        onEdit(job.id);
                      }}
                    >
                      <Edit className="mr-2 h-4 w-4" />
                      Edit
                    </DropdownMenuItem>
                  )}
                  {onDelete && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onClick={(e) => {
                          e.stopPropagation();
                          onDelete(job.id);
                        }}
                        className="text-destructive"
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete
                      </DropdownMenuItem>
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </div>

        {/* Job Title */}
        <h3
          className={cn(
            "text-lg sm:text-xl font-semibold mb-2 sm:mb-3 text-foreground",
            onView && "cursor-pointer hover:text-primary transition-colors"
          )}
          onClick={handleView}
        >
          {job.title}
        </h3>

        {/* Job Description */}
        <p className="text-xs sm:text-sm text-muted-foreground mb-3 sm:mb-4 line-clamp-2 sm:line-clamp-3">
          {getBriefDescription(job.description)}
        </p>

        {/* Job Type and Location Pills */}
        <div className="flex items-center gap-2 mb-4 sm:mb-6 flex-wrap">
          <Badge variant="secondary" className="text-xs">{formatJobType(job.jobType)}</Badge>
          <Badge variant="secondary" className="text-xs">{formatLocation(job.location)}</Badge>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 sm:gap-3">
          {onView && (
            <ThemedButton
              onClick={(e) => {
                e.stopPropagation();
                onView(job.id);
              }}
              width="full"
              className="mt-auto text-sm sm:text-base"
            >
              Details
            </ThemedButton>
          )}
          {/* {onApply && job.status === "active" && (
            <ThemedButton
              onClick={(e) => { e.stopPropagation(); onApply(job.id) }}
              className="flex-1 bg-black dark:bg-white text-white dark:text-black hover:bg-gray-900 dark:hover:bg-gray-100"
            >
              Apply Now
            </ThemedButton>
          )} */}
        </div>
      </CardContent>
    </Card>
  );
}
