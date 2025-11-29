"use client";

import * as React from "react";
import { useRouter, usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ThemedButton } from "@/components/custom";
import { useJobs, useDeleteJob, useUpdateJob } from "@/lib/api/hooks/job";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { toast } from "sonner";
import { SplashScreen } from "@/components/ui/splash-screen";
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Eye,
  Copy,
  CheckCircle2,
  XCircle,
  BarChart3,
  Download,
  MoreVertical,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { TextInput } from "@/components/custom";
import { Checkbox } from "@/components/ui/checkbox";

type JobStatus = "draft" | "active" | "closed" | "expired" | "all";

export default function JobsPage() {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const [statusFilter, setStatusFilter] = React.useState<JobStatus>("all");
  const [searchQuery, setSearchQuery] = React.useState("");
  const [deleteJobId, setDeleteJobId] = React.useState<string | null>(null);
  const [selectedJobs, setSelectedJobs] = React.useState<Set<string>>(
    new Set()
  );
  const [bulkAction, setBulkAction] = React.useState<string>("");
  const deleteJob = useDeleteJob();
  const updateJob = useUpdateJob();

  const { data: jobsData, isLoading } = useJobs({
    postedBy: "me",
    status: statusFilter === "all" ? undefined : statusFilter,
    enabled: status === "authenticated",
  });

  // Show splash screen while session is loading
  if (status === "loading") {
    return <SplashScreen message="Loading..." />;
  }

  // Redirect students to browse jobs page
  if (session?.user?.role === "student") {
    React.useEffect(() => {
      router.replace("/jobs/browse");
    }, [router]);
    return <SplashScreen message="Redirecting..." />;
  }

  // Redirect other non-alumni users (admin, etc.) to dashboard
  if (session?.user?.role !== "alumni") {
    React.useEffect(() => {
      router.push("/dashboard");
    }, [router]);
    return <SplashScreen message="Redirecting..." />;
  }

  // For alumni: If this component is accessed directly via /jobs route, redirect to /dashboard
  // (The jobs content is now shown on the dashboard)
  // Don't redirect if this component is being used within the dashboard
  // Also don't redirect if we're navigating to a sub-route like /jobs/new
  React.useEffect(() => {
    if (pathname === "/jobs" && session?.user?.role === "alumni") {
      router.replace("/dashboard");
    }
  }, [pathname, router, session?.user?.role]);

  const jobs = jobsData?.jobs || [];
  const filteredJobs = searchQuery
    ? jobs.filter(
        (job) =>
          job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          job.description?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : jobs;

  const handleDelete = () => {
    if (deleteJobId) {
      deleteJob.mutate(deleteJobId, {
        onSuccess: () => {
          setDeleteJobId(null);
        },
      });
    }
  };

  const queryClient = useQueryClient();

  const duplicateJob = useMutation({
    mutationFn: async (jobId: string) => {
      return axios.post(`/api/jobs/${jobId}/duplicate`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
      toast.success("Job duplicated successfully");
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || "Failed to duplicate job");
    },
  });

  const bulkActionMutation = useMutation({
    mutationFn: async ({
      action,
      jobIds,
    }: {
      action: string;
      jobIds: string[];
    }) => {
      return axios.post("/api/jobs/bulk", { jobIds, action });
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
      setSelectedJobs(new Set());
      setBulkAction("");
      toast.success(`Bulk action completed: ${JSON.stringify(data.data)}`);
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.error || "Failed to perform bulk action"
      );
    },
  });

  const handleStatusChange = (
    jobId: string,
    newStatus: "active" | "draft" | "closed" | "expired"
  ) => {
    updateJob.mutate(
      { id: jobId, status: newStatus },
      {
        onSuccess: () => {
          toast.success("Job status updated");
        },
      }
    );
  };

  const handleDuplicate = (jobId: string) => {
    duplicateJob.mutate(jobId);
  };

  const handleBulkAction = () => {
    if (selectedJobs.size === 0) {
      toast.error("Please select at least one job");
      return;
    }
    if (!bulkAction) {
      toast.error("Please select an action");
      return;
    }
    bulkActionMutation.mutate({
      action: bulkAction,
      jobIds: Array.from(selectedJobs),
    });
  };

  const toggleJobSelection = (jobId: string) => {
    const newSelected = new Set(selectedJobs);
    if (newSelected.has(jobId)) {
      newSelected.delete(jobId);
    } else {
      newSelected.add(jobId);
    }
    setSelectedJobs(newSelected);
  };

  const selectAll = () => {
    if (selectedJobs.size === filteredJobs.length) {
      setSelectedJobs(new Set());
    } else {
      setSelectedJobs(new Set(filteredJobs.map((j) => j.id)));
    }
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "active":
        return "default";
      case "draft":
        return "secondary";
      case "closed":
        return "outline";
      case "expired":
        return "destructive";
      default:
        return "secondary";
    }
  };

  const stats = React.useMemo(() => {
    const total = jobs.length;
    const active = jobs.filter((j) => j.status === "active").length;
    const draft = jobs.filter((j) => j.status === "draft").length;
    const totalViews = jobs.reduce((sum, j) => sum + (j.views || 0), 0);
    const totalApplications = jobs.reduce(
      (sum, j) => sum + (j.applicationCount || 0),
      0
    );

    return { total, active, draft, totalViews, totalApplications };
  }, [jobs]);

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
        <div className="space-y-1">
          <h1 className="text-xl sm:text-2xl font-bold">Job Postings</h1>
          <p className="text-xs sm:text-sm md:text-base text-muted-foreground">
            Manage your job postings and track their performance
          </p>
        </div>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <ThemedButton
            variant="outline"
            onClick={async () => {
              try {
                const response = await axios.get(
                  `/api/admin/exports?type=jobs&format=csv&postedBy=${session?.user?.id}`,
                  {
                    responseType: "blob",
                  }
                );
                const url = window.URL.createObjectURL(
                  new Blob([response.data])
                );
                const link = document.createElement("a");
                link.href = url;
                link.setAttribute(
                  "download",
                  `my-jobs-${new Date().toISOString().split("T")[0]}.csv`
                );
                document.body.appendChild(link);
                link.click();
                link.remove();
                toast.success("Jobs exported successfully");
              } catch (error) {
                toast.error("Failed to export jobs");
              }
            }}
            leftIcon={Download}
          >
            Export
          </ThemedButton>
          <ThemedButton asChild leftIcon={Plus} className="w-full sm:w-auto">
            <Link href="/jobs/new">Post New Job</Link>
          </ThemedButton>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-xs font-medium text-muted-foreground">
              Total Jobs
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl sm:text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-xs font-medium text-muted-foreground">
              Active Jobs
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl sm:text-2xl font-bold">{stats.active}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-xs font-medium text-muted-foreground">
              Total Views
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl sm:text-2xl font-bold">
              {stats.totalViews}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs lg:text-base font-medium text-muted-foreground">
              Applications
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl sm:text-2xl font-bold">
              {stats.totalApplications}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <CardTitle>Your Job Postings</CardTitle>
          <CardDescription>
            {filteredJobs.length} job{filteredJobs.length !== 1 ? "s" : ""}{" "}
            found
          </CardDescription>
        </div>
        {filteredJobs.length > 0 && (
          <div className="flex items-center gap-2">
            <Checkbox
              checked={
                selectedJobs.size === filteredJobs.length &&
                filteredJobs.length > 0
              }
              onCheckedChange={selectAll}
            />
            <span className="text-sm text-muted-foreground">Select all</span>
          </div>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 w-full justify-between">
        <div className="flex-1 min-w-0">
          <TextInput
            placeholder="Search jobs..."
            leftIcon={Search}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full"
          />
        </div>
        <div className="w-full lg:w-fit">
          <Select
            value={statusFilter}
            onValueChange={(value) => setStatusFilter(value as JobStatus)}
          >
            <SelectTrigger className="w-full lg:w-fit">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="draft">Draft</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="closed">Closed</SelectItem>
              <SelectItem value="expired">Expired</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Bulk Actions */}
      {selectedJobs.size > 0 && (
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
          <p className="text-sm font-medium">
            {selectedJobs.size} job{selectedJobs.size !== 1 ? "s" : ""} selected
          </p>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
            <Select value={bulkAction} onValueChange={setBulkAction}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Select action" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="activate">Activate</SelectItem>
                <SelectItem value="close">Close</SelectItem>
                <SelectItem value="draft">Move to Draft</SelectItem>
                <SelectItem value="delete">Delete</SelectItem>
              </SelectContent>
            </Select>
            <ThemedButton
              onClick={handleBulkAction}
              disabled={!bulkAction || bulkActionMutation.isPending}
            >
              {bulkActionMutation.isPending ? "Processing..." : "Apply"}
            </ThemedButton>
            <ThemedButton
              variant="outline"
              onClick={() => setSelectedJobs(new Set())}
            >
              Clear
            </ThemedButton>
          </div>
        </div>
      )}

      {/* Jobs List */}
      <>
        <>
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-32 w-full" />
              ))}
            </div>
          ) : filteredJobs.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground mb-4">
                {searchQuery || statusFilter !== "all"
                  ? "No jobs found matching your filters"
                  : "You haven't posted any jobs yet"}
              </p>
              {!searchQuery && statusFilter === "all" && (
                <ThemedButton asChild leftIcon={Plus}>
                  <Link href="/jobs/new">Post Your First Job</Link>
                </ThemedButton>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredJobs.map((job) => (
                <Card
                  key={job.id}
                  className="hover:shadow-md transition-shadow p-0"
                >
                  <CardContent className="p-4 sm:p-5">
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 sm:gap-4">
                      <div className="flex items-start gap-2 sm:gap-3 flex-1 min-w-0">
                        <Checkbox
                          checked={selectedJobs.has(job.id)}
                          onCheckedChange={() => toggleJobSelection(job.id)}
                          className="mt-1 shrink-0"
                        />
                        <div className="flex-1 space-y-2 sm:space-y-3 min-w-0">
                          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
                            <h3
                              className="text-base sm:text-lg font-semibold hover:text-primary cursor-pointer break-words"
                              onClick={() => router.push(`/jobs/${job.id}`)}
                            >
                              {job.title}
                            </h3>
                            <Badge
                              variant={getStatusBadgeVariant(job.status)}
                              className="self-start sm:self-center shrink-0 text-xs"
                            >
                              {job.status}
                            </Badge>
                          </div>
                          <p className="text-xs sm:text-sm text-muted-foreground line-clamp-2 sm:line-clamp-3 break-words">
                            {job.description}
                          </p>
                          <div className="flex flex-wrap items-center gap-x-2 sm:gap-x-3 gap-y-1 text-xs text-muted-foreground">
                            <span className="capitalize whitespace-nowrap">
                              {job.jobType.replace("-", " ")}
                            </span>
                            <span className="hidden sm:inline">•</span>
                            <span className="capitalize whitespace-nowrap">
                              {job.location.replace("-", " ")}
                            </span>
                            {job.salaryMin && (
                              <>
                                <span className="hidden sm:inline">•</span>
                                <span className="whitespace-nowrap">
                                  {job.currency}{" "}
                                  {job.salaryMin.toLocaleString()}
                                  {job.salaryMax &&
                                    ` - ${job.salaryMax.toLocaleString()}`}
                                </span>
                              </>
                            )}
                          </div>
                          <div className="flex flex-wrap items-center gap-x-2 sm:gap-x-3 gap-y-1 text-xs text-muted-foreground">
                            <span className="whitespace-nowrap">
                              {job.views || 0} views
                            </span>
                            <span className="hidden sm:inline">•</span>
                            <span className="whitespace-nowrap">
                              {job.applicationCount || 0} applications
                            </span>
                            <span className="hidden sm:inline">•</span>
                            <span className="whitespace-nowrap">
                              Posted{" "}
                              {new Date(job.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex sm:block justify-end sm:justify-start shrink-0">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <ThemedButton className="p-2 hover:bg-accent rounded-md transition-colors">
                              <MoreVertical className="h-4 w-4" />
                            </ThemedButton>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent
                            align="end"
                            className="sm:align-end"
                          >
                            <DropdownMenuItem
                              onClick={() => router.push(`/jobs/${job.id}`)}
                            >
                              <Eye className="mr-2 h-4 w-4" />
                              View
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() =>
                                router.push(`/jobs/${job.id}/edit`)
                              }
                            >
                              <Edit className="mr-2 h-4 w-4" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => handleDuplicate(job.id)}
                            >
                              <Copy className="mr-2 h-4 w-4" />
                              Duplicate
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() =>
                                router.push(`/jobs/${job.id}/analytics`)
                              }
                            >
                              <BarChart3 className="mr-2 h-4 w-4" />
                              Analytics
                            </DropdownMenuItem>
                            {job.status === "draft" && (
                              <DropdownMenuItem
                                onClick={() =>
                                  handleStatusChange(job.id, "active")
                                }
                              >
                                <CheckCircle2 className="mr-2 h-4 w-4" />
                                Publish
                              </DropdownMenuItem>
                            )}
                            {job.status === "active" && (
                              <DropdownMenuItem
                                onClick={() =>
                                  handleStatusChange(job.id, "closed")
                                }
                              >
                                <XCircle className="mr-2 h-4 w-4" />
                                Close Job
                              </DropdownMenuItem>
                            )}
                            {(job.status === "closed" ||
                              job.status === "expired") && (
                              <DropdownMenuItem
                                onClick={() =>
                                  handleStatusChange(job.id, "active")
                                }
                              >
                                <CheckCircle2 className="mr-2 h-4 w-4" />
                                Reactivate
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuItem
                              onClick={() =>
                                router.push(`/jobs/${job.id}/applications`)
                              }
                            >
                              <Eye className="mr-2 h-4 w-4" />
                              Applications ({job.applicationCount || 0})
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              onClick={() => setDeleteJobId(job.id)}
                              className="text-destructive"
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </>
      </>

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={!!deleteJobId}
        onOpenChange={(open) => !open && setDeleteJobId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the job
              posting and all associated applications.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDeleteJobId(null)}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteJob.isPending ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
