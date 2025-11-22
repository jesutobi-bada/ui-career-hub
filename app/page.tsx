"use client"

import Link from "next/link"
import { Briefcase, Users, TrendingUp, Shield, Search, FileText, CheckCircle2, ArrowRight, Sparkles, Building2, Target, Zap } from "lucide-react"
import { ThemedLink } from "@/components/custom"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      {/* Navigation */}
      <nav className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2 font-bold text-xl">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Briefcase className="h-5 w-5" />
            </div>
            <span>UI Career Hub</span>
          </Link>
          <div className="flex items-center gap-4">
            <ThemedLink href="/login" variant="ghost">
              Sign In
            </ThemedLink>
            <ThemedLink href="/register" variant="default">
              Get Started
            </ThemedLink>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b bg-gradient-to-br from-primary/5 via-background to-primary/5 py-20 md:py-32">
        <div className="absolute inset-0 bg-grid-pattern opacity-[0.02]"></div>
        <div className="container relative z-10 px-4">
          <div className="mx-auto max-w-4xl text-center">
            <Badge className="mb-4" variant="secondary">
              <Sparkles className="mr-2 h-3 w-3" />
              Your Career Journey Starts Here
            </Badge>
            <h1 className="mb-6 text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl lg:text-7xl">
              Connect Students with{" "}
              <span className="bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                Opportunities
              </span>
            </h1>
            <p className="mb-8 text-lg text-muted-foreground sm:text-xl md:max-w-2xl md:mx-auto">
              A platform designed to connect University of Ibadan students with job opportunities
              from the alumni community, helping you discover careers and advance your professional journey.
            </p>
            <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
              <ThemedLink href="/register" variant="default" size="lg" rightIcon={ArrowRight}>
                Get Started Free
              </ThemedLink>
              <ThemedLink href="/login" variant="outline" size="lg">
                Sign In
              </ThemedLink>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 md:py-32">
        <div className="container px-4">
          <div className="mx-auto mb-16 max-w-2xl text-center">
            <h2 className="mb-4 text-3xl font-bold tracking-tight sm:text-4xl">
              Everything You Need to Succeed
            </h2>
            <p className="text-lg text-muted-foreground">
              Powerful features designed to help students find opportunities and employers find talent
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: Briefcase,
                title: "Job Discovery",
                description: "Browse curated job opportunities tailored to your skills and interests.",
              },
              {
                icon: Users,
                title: "Alumni Community",
                description: "Access opportunities posted by alumni employers and build your professional network.",
              },
              {
                icon: TrendingUp,
                title: "Career Growth",
                description: "Track applications and manage your career journey in one place.",
              },
              {
                icon: Shield,
                title: "Secure Platform",
                description: "Your data is protected with enterprise-grade security.",
              },
            ].map((feature, index) => (
              <Card key={index} className="border-2 transition-all hover:shadow-lg hover:border-primary/20">
                <CardHeader>
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <feature.icon className="h-6 w-6" />
                  </div>
                  <CardTitle>{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-base">{feature.description}</CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="border-t bg-muted/30 py-20 md:py-32">
        <div className="container px-4">
          <div className="mx-auto mb-16 max-w-2xl text-center">
            <h2 className="mb-4 text-3xl font-bold tracking-tight sm:text-4xl">
              How It Works
            </h2>
            <p className="text-lg text-muted-foreground">
              Simple steps to connect students with opportunities
            </p>
          </div>
          <div className="grid gap-8 md:grid-cols-3">
            {[
              {
                step: "01",
                icon: FileText,
                title: "Create Your Profile",
                description: "Sign up as a student or alumni and complete your profile with your skills, experience, and preferences.",
              },
              {
                step: "02",
                icon: Search,
                title: "Discover Opportunities",
                description: "Browse job postings, filter by your interests, and find positions that match your career goals.",
              },
              {
                step: "03",
                icon: CheckCircle2,
                title: "Apply & Connect",
                description: "Apply for jobs, track your applications, and connect with employers from the UI alumni community.",
              },
            ].map((item, index) => (
              <div key={index} className="relative">
                <div className="flex flex-col items-center text-center">
                  <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground text-2xl font-bold">
                    {item.step}
                  </div>
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <item.icon className="h-6 w-6" />
                  </div>
                  <h3 className="mb-2 text-xl font-semibold">{item.title}</h3>
                  <p className="text-muted-foreground">{item.description}</p>
                </div>
                {index < 2 && (
                  <div className="absolute right-0 top-8 hidden h-0.5 w-full translate-x-1/2 bg-border md:block" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 md:py-32">
        <div className="container px-4">
          <div className="grid gap-8 md:grid-cols-3">
            {[
              {
                icon: Building2,
                value: "100+",
                label: "Active Employers",
                description: "Alumni posting opportunities",
              },
              {
                icon: Target,
                value: "500+",
                label: "Job Opportunities",
                description: "Available positions",
              },
              {
                icon: Zap,
                value: "Fast",
                label: "Application Process",
                description: "Quick and efficient",
              },
            ].map((stat, index) => (
              <Card key={index} className="border-2 text-center">
                <CardHeader>
                  <div className="mb-4 flex justify-center">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
                      <stat.icon className="h-8 w-8" />
                    </div>
                  </div>
                  <CardTitle className="text-4xl font-bold">{stat.value}</CardTitle>
                  <CardDescription className="text-lg font-semibold">{stat.label}</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">{stat.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="border-t bg-gradient-to-br from-primary/10 via-background to-primary/5 py-20 md:py-32">
        <div className="container px-4">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="mb-4 text-3xl font-bold tracking-tight sm:text-4xl">
              Ready to Start Your Career Journey?
            </h2>
            <p className="mb-8 text-lg text-muted-foreground">
              Join hundreds of students and alumni already using UI Career Hub to connect and grow.
            </p>
            <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
              <ThemedLink href="/register" variant="default" size="lg" rightIcon={ArrowRight}>
                Create Your Account
              </ThemedLink>
              <ThemedLink href="/login" variant="outline" size="lg">
                Sign In
              </ThemedLink>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-muted/30 py-12">
        <div className="container px-4">
          <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Briefcase className="h-4 w-4" />
              </div>
              <span className="font-semibold">UI Career Hub</span>
            </div>
            <p className="text-sm text-muted-foreground">
              © {new Date().getFullYear()} UI Career Hub. All rights reserved.
            </p>
            <div className="flex items-center gap-4">
              <ThemedLink href="/login" variant="ghost" size="sm">
                Sign In
              </ThemedLink>
              <ThemedLink href="/register" variant="ghost" size="sm">
                Register
              </ThemedLink>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
