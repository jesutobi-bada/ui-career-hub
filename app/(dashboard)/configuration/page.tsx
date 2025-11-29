"use client"

import * as React from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area"
import { Building2, Award, Users, ArrowLeft } from "lucide-react"
import { DepartmentsManagement } from "@/components/admin/departments-management"
import { SkillsManagement } from "@/components/admin/skills-management"
import { UsersManagement } from "@/components/admin/users-management"

export default function ConfigurationPage() {
  const { data: session } = useSession()

  // This page is protected by middleware, but double-check role
  const isAdmin = session?.user?.role === "admin" || session?.user?.role === "super-admin"
  if (!isAdmin) {
    return (
      <div className="container mx-auto py-8">
        <Card>
          <CardContent className="pt-6">
            <p className="text-center text-muted-foreground">
              You don't have permission to access this page.
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="container mx-auto py-2 sm:py-8 px-2 sm:px-6 space-y-3 sm:space-y-6">
      <Link href="/admin">
        <Button variant="ghost" className="gap-2 -ml-2">
          <ArrowLeft className="h-4 w-4" />
          Go back
        </Button>
      </Link>
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-bold">Configuration</h1>
        <p className="text-sm sm:text-base text-muted-foreground">
          Manage departments and skills for the platform
        </p>
      </div>

      <Tabs defaultValue="departments" className="space-y-6">
        <ScrollArea className="w-full whitespace-nowrap">
          <div className="flex w-max space-x-1">
            <TabsList className="inline-flex w-max">
              <TabsTrigger value="departments" className="text-xs sm:text-sm whitespace-nowrap">
                <Building2 className="h-4 w-4 mr-2" />
                Departments
              </TabsTrigger>
              <TabsTrigger value="skills" className="text-xs sm:text-sm whitespace-nowrap">
                <Award className="h-4 w-4 mr-2" />
                Skills
              </TabsTrigger>
              <TabsTrigger value="users" className="text-xs sm:text-sm whitespace-nowrap">
                <Users className="h-4 w-4 mr-2" />
                Users
              </TabsTrigger>
            </TabsList>
          </div>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>

        <TabsContent value="departments">
          <DepartmentsManagement />
        </TabsContent>

        <TabsContent value="skills">
          <SkillsManagement />
        </TabsContent>

        <TabsContent value="users">
          <UsersManagement />
        </TabsContent>
      </Tabs>
    </div>
  )
}

