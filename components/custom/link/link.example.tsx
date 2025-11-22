/**
 * Example usage of the ThemedLink component
 * This file demonstrates various use cases
 */

import { ThemedLink } from "@/components/custom"
import {
  ExternalLink,
  ArrowRight,
  Mail,
  Download,
  Github,
  Twitter,
  Linkedin,
  FileText,
} from "lucide-react"

export function LinkExamples() {
  return (
    <div className="space-y-8 p-8">
      {/* Basic Links */}
      <section>
        <h2 className="mb-4 text-2xl font-bold">Basic Links</h2>
        <div className="flex flex-wrap gap-4">
          <ThemedLink href="/dashboard" variant="default">
            Default (Button Style)
          </ThemedLink>
          <ThemedLink href="/jobs" variant="destructive">
            Destructive
          </ThemedLink>
          <ThemedLink href="/profile" variant="outline">
            Outline
          </ThemedLink>
          <ThemedLink href="/settings" variant="secondary">
            Secondary
          </ThemedLink>
          <ThemedLink href="/about" variant="link">
            Link (Traditional)
          </ThemedLink>
        </div>
      </section>

      {/* Sizes */}
      <section>
        <h2 className="mb-4 text-2xl font-bold">Sizes</h2>
        <div className="flex flex-wrap items-center gap-4">
          <ThemedLink href="#" size="xs">
            Extra Small
          </ThemedLink>
          <ThemedLink href="#" size="sm">
            Small
          </ThemedLink>
          <ThemedLink href="#" size="default">
            Default
          </ThemedLink>
          <ThemedLink href="#" size="lg">
            Large
          </ThemedLink>
          <ThemedLink href="#" size="xl">
            Extra Large
          </ThemedLink>
        </div>
      </section>

      {/* With Icons */}
      <section>
        <h2 className="mb-4 text-2xl font-bold">Links with Icons</h2>
        <div className="flex flex-wrap gap-4">
          <ThemedLink href="/contact" leftIcon={Mail}>
            Contact Us
          </ThemedLink>
          <ThemedLink href="/next-page" rightIcon={ArrowRight}>
            Continue
          </ThemedLink>
          <ThemedLink href="/download" icon={Download} iconPosition="left">
            Download PDF
          </ThemedLink>
          <ThemedLink href="/external" icon={ExternalLink} iconPosition="right">
            External Site
          </ThemedLink>
        </div>
      </section>

      {/* Link Variant vs Button Variants */}
      <section>
        <h2 className="mb-4 text-2xl font-bold">Link Variant vs Button Variants</h2>
        <div className="space-y-4">
          <div>
            <p className="mb-2 text-sm text-muted-foreground">
              Traditional link style (underline on hover):
            </p>
            <ThemedLink href="#" variant="link">
              This looks like a traditional link
            </ThemedLink>
          </div>
          <div>
            <p className="mb-2 text-sm text-muted-foreground">
              Button-style links (styled like buttons):
            </p>
            <div className="flex flex-wrap gap-4">
              <ThemedLink href="#" variant="default">
                Default Button Style
              </ThemedLink>
              <ThemedLink href="#" variant="outline">
                Outline Button Style
              </ThemedLink>
              <ThemedLink href="#" variant="secondary">
                Secondary Button Style
              </ThemedLink>
              <ThemedLink href="#" variant="ghost">
                Ghost Button Style
              </ThemedLink>
            </div>
          </div>
        </div>
      </section>

      {/* External Links */}
      <section>
        <h2 className="mb-4 text-2xl font-bold">External Links</h2>
        <div className="flex flex-wrap gap-4">
          <ThemedLink href="https://github.com" external leftIcon={Github}>
            GitHub
          </ThemedLink>
          <ThemedLink href="https://twitter.com" external leftIcon={Twitter}>
            Twitter
          </ThemedLink>
          <ThemedLink
            href="https://linkedin.com"
            external
            leftIcon={Linkedin}
          >
            LinkedIn
          </ThemedLink>
        </div>
      </section>

      {/* Width Variants */}
      <section>
        <h2 className="mb-4 text-2xl font-bold">Width Variants</h2>
        <div className="space-y-4 max-w-md">
          <ThemedLink href="#" width="auto">
            Auto Width
          </ThemedLink>
          <ThemedLink href="#" width="full">
            Full Width
          </ThemedLink>
          <ThemedLink href="#" width="fit">
            Fit Content
          </ThemedLink>
        </div>
      </section>

      {/* Real-world Examples */}
      <section>
        <h2 className="mb-4 text-2xl font-bold">Real-world Examples</h2>
        <div className="space-y-6">
          {/* Navigation */}
          <div>
            <h3 className="mb-2 text-lg font-semibold">Navigation Menu</h3>
            <nav className="flex gap-4">
              <ThemedLink href="/dashboard" variant="ghost">
                Dashboard
              </ThemedLink>
              <ThemedLink href="/jobs" variant="ghost">
                Jobs
              </ThemedLink>
              <ThemedLink href="/applications" variant="ghost">
                Applications
              </ThemedLink>
              <ThemedLink href="/profile" variant="ghost">
                Profile
              </ThemedLink>
            </nav>
          </div>

          {/* Call to Action */}
          <div>
            <h3 className="mb-2 text-lg font-semibold">Call to Action</h3>
            <div className="flex flex-wrap gap-4">
              <ThemedLink href="/jobs/new" size="lg" leftIcon={ArrowRight}>
                Post a Job
              </ThemedLink>
              <ThemedLink href="/resume" size="lg" rightIcon={FileText}>
                Upload Resume
              </ThemedLink>
            </div>
          </div>

          {/* Footer Links */}
          <div>
            <h3 className="mb-2 text-lg font-semibold">Footer Links</h3>
            <div className="flex flex-wrap gap-4">
              <ThemedLink href="/about" variant="muted" size="sm">
                About
              </ThemedLink>
              <ThemedLink href="/privacy" variant="muted" size="sm">
                Privacy Policy
              </ThemedLink>
              <ThemedLink href="/terms" variant="muted" size="sm">
                Terms of Service
              </ThemedLink>
              <ThemedLink href="/contact" variant="muted" size="sm">
                Contact
              </ThemedLink>
            </div>
          </div>

          {/* Social Links */}
          <div>
            <h3 className="mb-2 text-lg font-semibold">Social Media Links</h3>
            <div className="flex gap-4">
              <ThemedLink
                href="https://github.com"
                external
                variant="muted"
                leftIcon={Github}
              >
                GitHub
              </ThemedLink>
              <ThemedLink
                href="https://twitter.com"
                external
                variant="muted"
                leftIcon={Twitter}
              >
                Twitter
              </ThemedLink>
              <ThemedLink
                href="https://linkedin.com"
                external
                variant="muted"
                leftIcon={Linkedin}
              >
                LinkedIn
              </ThemedLink>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

