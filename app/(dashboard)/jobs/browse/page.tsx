"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import { JobList } from "@/components/jobs/job-list";
import { useJobs } from "@/lib/api/hooks/job";
import {
  useSavedJobs,
  useIsJobSaved,
  useSaveJob,
  useUnsaveJob,
} from "@/lib/api/hooks/saved-jobs";
import { useDepartments, useSkills } from "@/lib/api/hooks/public";
import { SplashScreen } from "@/components/ui/splash-screen";
import { Search, Filter, X, SlidersHorizontal } from "lucide-react";
import { TextInput } from "@/components/custom";
import { ThemedButton } from "@/components/custom";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";  
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";

export default function BrowseJobsPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [searchQuery, setSearchQuery] = React.useState("");
  const [jobType, setJobType] = React.useState<string>("");
  const [location, setLocation] = React.useState<string>("");
  const [department, setDepartment] = React.useState<string>("");
  const [selectedSkills, setSelectedSkills] = React.useState<string[]>([]);
  const [salaryMin, setSalaryMin] = React.useState<string>("");
  const [salaryMax, setSalaryMax] = React.useState<string>("");
  const [sortBy, setSortBy] = React.useState<string>("date");
  const [page, setPage] = React.useState(1);
  const [isFilterOpen, setIsFilterOpen] = React.useState(false);

  const { data: departmentsData } = useDepartments();
  const { data: skillsData } = useSkills("", 50);
  const departments = departmentsData?.departments || [];
  const skills = skillsData?.skills || [];

  // Get saved jobs for bookmark status
  const { data: savedJobsData } = useSavedJobs({
    enabled: status === "authenticated",
  });
  const savedJobIds = React.useMemo(() => {
    return new Set((savedJobsData?.jobs || []).map((job: any) => job.id));
  }, [savedJobsData]);

  const saveJob = useSaveJob();
  const unsaveJob = useUnsaveJob();

  const { data: jobsData, isLoading } = useJobs({
    search: searchQuery || undefined,
    jobType: jobType || undefined,
    location: location || undefined,
    department: department || undefined,
    skills: selectedSkills.length > 0 ? selectedSkills.join(",") : undefined,
    salaryMin: salaryMin || undefined,
    salaryMax: salaryMax || undefined,
    sortBy: sortBy,
    page: page,
    limit: 12,
    enabled: status === "authenticated" && session?.user?.role === "student",
  });

  // Handle redirect for non-students
  React.useEffect(() => {
    if (status === "authenticated" && session?.user?.role !== "student") {
      router.push("/dashboard");
    }
  }, [status, session, router]);

  // Show splash screen while session is loading
  if (status === "loading") {
    return <SplashScreen message="Loading..." />;
  }

  // Don't render if not student (will be redirected)
  if (session?.user?.role !== "student") {
    return null;
  }

  const jobs = jobsData?.jobs || [];
  const pagination = jobsData?.pagination;
  const hasFilters = !!(
    jobType ||
    location ||
    department ||
    selectedSkills.length > 0 ||
    salaryMin ||
    salaryMax
  );

  const handleClearFilters = () => {
    setJobType("");
    setLocation("");
    setDepartment("");
    setSelectedSkills([]);
    setSalaryMin("");
    setSalaryMax("");
    setPage(1);
  };

  const handleSkillToggle = (skill: string) => {
    setSelectedSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
    setPage(1);
  };

  const handleJobClick = (id: string) => {
    router.push(`/jobs/${id}`);
  };

  const handleBookmark = (id: string) => {
    if (savedJobIds.has(id)) {
      unsaveJob.mutate(id);
    } else {
      saveJob.mutate({ jobId: id });
    }
  };

  const activeFiltersCount = [
    jobType,
    location,
    department,
    selectedSkills.length,
    salaryMin,
    salaryMax,
  ].filter((f) => (Array.isArray(f) ? f.length > 0 : !!f)).length;

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-bold">Browse Jobs</h1>
        <p className="text-sm sm:text-base text-muted-foreground">
          Discover job opportunities that match your skills and interests
        </p>
      </div>

      {/* Search and Filters */}
      <div className="space-y-4">
        {/* Search Bar */}
        <div className="flex gap-2">
          <div className="flex-1">
            <TextInput
              placeholder="Search by job title, description, or keywords..."
              leftIcon={Search}
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <Sheet open={isFilterOpen} onOpenChange={setIsFilterOpen}>
            <SheetTrigger asChild>
              <ThemedButton variant="outline" leftIcon={SlidersHorizontal}>
                Filters
                {activeFiltersCount > 0 && (
                  <Badge variant="default" className="ml-2">
                    {activeFiltersCount}
                  </Badge>
                )}
              </ThemedButton>
            </SheetTrigger>
            <SheetContent className="w-[90vw] sm:w-[400px] md:w-[540px]">
              <SheetHeader>
                <SheetTitle>Filter Jobs</SheetTitle>
              </SheetHeader>
              <ScrollArea className="flex-1">
                <div className="px-4 sm:px-6 py-4 sm:py-6 space-y-4 sm:space-y-6">
                  <div className="flex items-center gap-2">
                                      {/* Job Type */}
                  <div className="space-y-2 flex-1">
                    <Label>Job Type</Label>
                    <Select
                      value={jobType || undefined}
                      onValueChange={(value) => {
                        setJobType(value === "all" ? "" : value);
                        setPage(1);
                      }}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="All job types" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All job types</SelectItem>
                        <SelectItem value="full-time">Full-time</SelectItem>
                        <SelectItem value="part-time">Part-time</SelectItem>
                        <SelectItem value="internship">Internship</SelectItem>
                        <SelectItem value="contract">Contract</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Location */}
                  <div className="space-y-2 flex-1">
                    <Label>Location</Label>
                    <Select
                      value={location || undefined}
                      onValueChange={(value) => {
                        setLocation(value === "all" ? "" : value);
                        setPage(1);
                      }}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="All locations" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All locations</SelectItem>
                        <SelectItem value="remote">Remote</SelectItem>
                        <SelectItem value="on-site">On-site</SelectItem>
                        <SelectItem value="hybrid">Hybrid</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  </div>

                  {/* Department */}
                  <div className="space-y-2">
                    <Label>Department</Label>
                    <Select
                      value={department || undefined}
                      onValueChange={(value) => {
                        setDepartment(value === "all" ? "" : value);
                        setPage(1);
                      }}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="All departments" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All departments</SelectItem>
                        {departments.map((dept) => (
                          <SelectItem
                            key={dept.id || (dept as any)._id}
                            value={dept.name}
                          >
                            {dept.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Skills */}
                  <div className="space-y-2">
                    <Label>Skills</Label>
                    <ScrollArea className="h-48 border rounded-md">
                      <div className="p-3 space-y-2">
                        {skills.length === 0 ? (
                          <p className="text-sm text-muted-foreground">
                            No skills available
                          </p>
                        ) : (
                          skills.map((skill) => (
                            <div
                              key={skill.id || (skill as any)._id}
                              className="flex items-center space-x-2 cursor-pointer hover:bg-accent p-2 rounded"
                              onClick={() => handleSkillToggle(skill.name)}
                            >
                              <input
                                type="checkbox"
                                checked={selectedSkills.includes(
                                  skill.name.toLowerCase()
                                )}
                                onChange={() => handleSkillToggle(skill.name)}
                                className="rounded"
                              />
                              <Label className="cursor-pointer flex-1">
                                {skill.name}
                              </Label>
                            </div>
                          ))
                        )}
                      </div>
                    </ScrollArea>
                    {selectedSkills.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-2">
                        {selectedSkills.map((skill) => (
                          <Badge
                            key={skill}
                            variant="secondary"
                            className="cursor-pointer"
                            onClick={() => handleSkillToggle(skill)}
                          >
                            {skill}
                            <X className="ml-1 h-3 w-3" />
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Salary Range */}
                  <div className="space-y-2">
                    <Label>Salary Range (NGN)</Label>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <Label className="text-xs text-muted-foreground">
                          Min
                        </Label>
                        <TextInput
                          type="number"
                          placeholder="Min"
                          value={salaryMin}
                          onChange={(e) => {
                            setSalaryMin(e.target.value);
                            setPage(1);
                          }}
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs text-muted-foreground">
                          Max
                        </Label>
                        <TextInput
                          type="number"
                          placeholder="Max"
                          value={salaryMax}
                          onChange={(e) => {
                            setSalaryMax(e.target.value);
                            setPage(1);
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Clear Filters */}
                  {hasFilters && (
                    <ThemedButton
                      onClick={handleClearFilters}
                      className="w-full"
                    >
                      Clear All Filters
                    </ThemedButton>
                  )}
                </div>
              </ScrollArea>
            </SheetContent>
          </Sheet>
        </div>

        {/* Sort and Active Filters */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-4">
          <div className="flex-1 min-w-0">
            {hasFilters && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs sm:text-sm text-muted-foreground">
                  Active filters:
                </span>
                {jobType && (
                  <Badge
                    variant="secondary"
                    className="cursor-pointer"
                    onClick={() => {
                      setJobType("");
                      setPage(1);
                    }}
                  >
                    {jobType}
                    <X className="ml-1 h-3 w-3" />
                  </Badge>
                )}
                {location && (
                  <Badge
                    variant="secondary"
                    className="cursor-pointer"
                    onClick={() => {
                      setLocation("");
                      setPage(1);
                    }}
                  >
                    {location}
                    <X className="ml-1 h-3 w-3" />
                  </Badge>
                )}
                {department && (
                  <Badge
                    variant="secondary"
                    className="cursor-pointer"
                    onClick={() => {
                      setDepartment("");
                      setPage(1);
                    }}
                  >
                    {department}
                    <X className="ml-1 h-3 w-3" />
                  </Badge>
                )}
                {salaryMin && salaryMax && (
                  <Badge
                    variant="secondary"
                    className="cursor-pointer"
                    onClick={() => {
                      setSalaryMin("");
                      setSalaryMax("");
                      setPage(1);
                    }}
                  >
                    Salary: {salaryMin} - {salaryMax}
                    <X className="ml-1 h-3 w-3" />
                  </Badge>
                )}
              </div>
            )}
          </div>
          <div className="w-full sm:w-48">
            <Select
              value={sortBy}
              onValueChange={(value) => {
                setSortBy(value);
                setPage(1);
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="relevance">Most Relevant</SelectItem>
                <SelectItem value="date">Newest First</SelectItem>
                <SelectItem value="date-asc">Oldest First</SelectItem>
                <SelectItem value="salary-asc">Salary: Low to High</SelectItem>
                <SelectItem value="salary-desc">Salary: High to Low</SelectItem>
                <SelectItem value="views">Most Viewed</SelectItem>
                <SelectItem value="applications">Most Applications</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Jobs List */}
      <div className="space-y-4 sm:space-y-6 pt-4 sm:pt-5">
        <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
          <h2 className="text-lg sm:text-xl font-semibold">Available Jobs</h2>
          <p className="text-xs sm:text-sm text-muted-foreground">
            {pagination ? (
              <>
                Showing {(page - 1) * 12 + 1} -{" "}
                {Math.min(page * 12, pagination.total)} of {pagination.total}{" "}
                jobs
              </>
            ) : (
              "Search for jobs to see results"
            )}
          </p>
        </div>
        <JobList
          jobs={jobs as any}
          isLoading={isLoading}
          onJobClick={handleJobClick}
          onJobBookmark={handleBookmark}
          savedJobIds={savedJobIds}
          layout="grid"
          showCompanyInfo={true}
          emptyMessage={
            searchQuery || hasFilters
              ? "No jobs found matching your filters"
              : "No jobs available"
          }
        />
      </div>

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-6">
          <ThemedButton
            variant="outline"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1 || isLoading}
          >
            Previous
          </ThemedButton>
          <div className="flex items-center gap-2">
            {Array.from(
              { length: Math.min(5, pagination.totalPages) },
              (_, i) => {
                let pageNum: number;
                if (pagination.totalPages <= 5) {
                  pageNum = i + 1;
                } else if (page <= 3) {
                  pageNum = i + 1;
                } else if (page >= pagination.totalPages - 2) {
                  pageNum = pagination.totalPages - 4 + i;
                } else {
                  pageNum = page - 2 + i;
                }
                return (
                  <Button
                    key={pageNum}
                    variant={page === pageNum ? "default" : "outline"}
                    onClick={() => setPage(pageNum)}
                    disabled={isLoading}
                  >
                    {pageNum}
                  </Button>
                );
              }
            )}
          </div>
          <ThemedButton
            variant="outline"
            onClick={() =>
              setPage((p) => Math.min(pagination.totalPages, p + 1))
            }
            disabled={page === pagination.totalPages || isLoading}
          >
            Next
          </ThemedButton>
        </div>
      )}
    </div>
  );
}
