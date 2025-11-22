"use client"

import * as React from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useDashboardContext } from "@/providers/dashboard-provider"
import { useStudentProfile, useAlumniProfile } from "@/lib/api/hooks/profile"
import { StudentProfileForm } from "@/components/forms/profile/student-profile-form"
import { AlumniProfileForm } from "@/components/forms/profile/alumni-profile-form"
import { ProfileCompletion } from "@/components/forms/profile/profile-completion"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { User, Settings } from "lucide-react"
import { AccountSettings } from "@/components/account/account-settings"

export default function ProfilePage() {
  const { data: session } = useSession()
  const router = useRouter()
  const { profileData } = useDashboardContext()

  // Redirect admins and super-admins away from profile page
  React.useEffect(() => {
    if (session?.user?.role === "admin" || session?.user?.role === "super-admin") {
      router.push("/dashboard")
    }
  }, [session, router])

  // Don't render anything for admins (will redirect)
  if (session?.user?.role === "admin" || session?.user?.role === "super-admin") {
    return null
  }

  const { data: studentData, isLoading: isLoadingStudent } = useStudentProfile(
    session?.user?.role === "student"
  )
  const { data: alumniData, isLoading: isLoadingAlumni } = useAlumniProfile(
    session?.user?.role === "alumni"
  )

  const [activeTab, setActiveTab] = React.useState("profile")

  // Calculate profile completion
  const calculateCompletion = React.useMemo(() => {
    if (!profileData) return { completion: 0, requiredFields: [], completedFields: [] }

    const user = profileData.user
    const profile = profileData.profile

    if (user.role === "student") {
      const requiredFields = [
        "Department",
        "Graduation Year",
        "Skills",
        "Resume",
      ]
      const completedFields: string[] = []

      if (profile?.department) completedFields.push("Department")
      if (profile?.graduationYear) completedFields.push("Graduation Year")
      if (profile && "skills" in profile && Array.isArray(profile.skills) && profile.skills.length > 0) completedFields.push("Skills")
      if (profile && "resumeUrl" in profile && profile.resumeUrl) completedFields.push("Resume")

      const completion = (completedFields.length / requiredFields.length) * 100

      return { completion, requiredFields, completedFields }
    } else if (user.role === "alumni") {
      const requiredFields = ["Company Name", "Position", "Bio"]
      const completedFields: string[] = []

      if (profile?.companyName) completedFields.push("Company Name")
      if (profile?.position) completedFields.push("Position")
      if (profile?.bio) completedFields.push("Bio")

      const completion = (completedFields.length / requiredFields.length) * 100

      return { completion, requiredFields, completedFields }
    }

    return { completion: 0, requiredFields: [], completedFields: [] }
  }, [profileData])

  const handleSuccess = () => {
    // Refetch profile data
    // This will be handled by React Query's cache invalidation
  }

  // Show loading state while fetching role-specific profile data
  if (isLoadingStudent || isLoadingAlumni) {
    return (
      <div className="container mx-auto py-8">
        <Card>
          <CardContent className="pt-6">
            <p className="text-center text-muted-foreground">Loading profile...</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!profileData) {
    return (
      <div className="container mx-auto py-8">
        <Card>
          <CardContent className="pt-6">
            <p className="text-center text-muted-foreground">Failed to load profile</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  const { user, profile } = profileData

  return (
    <div className="container mx-auto py-8 space-y-6">
      <div className="space-y-1">
        <h1 className="text-3xl font-bold">Profile</h1>
        <p className="text-muted-foreground">
          Manage your profile information and settings
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList>
              <TabsTrigger value="profile">
                <User className="h-4 w-4 mr-2" />
                Profile
              </TabsTrigger>
              <TabsTrigger value="settings">
                <Settings className="h-4 w-4 mr-2" />
                Settings
              </TabsTrigger>
            </TabsList>

            <TabsContent value="profile" className="space-y-6 mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>
                    {user.role === "student" ? "Student Profile" : "Alumni Profile"}
                  </CardTitle>
                  <CardDescription>
                    {user.role === "student"
                      ? "Complete your student profile to help employers find you"
                      : "Complete your alumni profile to post jobs and connect with students"}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {user.role === "student" ? (
                    <StudentProfileForm
                      initialData={profile as any}
                      onSuccess={handleSuccess}
                    />
                  ) : user.role === "alumni" ? (
                    <AlumniProfileForm
                      initialData={profile as any}
                      onSuccess={handleSuccess}
                    />
                  ) : null}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="settings" className="space-y-6 mt-6">
              <AccountSettings />
            </TabsContent>
          </Tabs>
        </div>

        {/* Sidebar */}
        <div className="space-y-6 lg:pt-[52px]">
          {/* Profile Completion */}
          <Card>
            <CardHeader>
              <CardTitle>Profile Completion</CardTitle>
            </CardHeader>
            <CardContent>
              <ProfileCompletion
                completion={calculateCompletion.completion}
                requiredFields={calculateCompletion.requiredFields}
                completedFields={calculateCompletion.completedFields}
              />
            </CardContent>
          </Card>

          {/* Quick Info */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Info</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Email:</span>
                <span className="font-medium">{user.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Role:</span>
                <span className="font-medium capitalize">{user.role}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Email Verified:</span>
                <span className="font-medium">
                  {user.emailVerified ? "Yes" : "No"}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

