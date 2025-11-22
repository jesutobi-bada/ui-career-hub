import type { Meta, StoryObj } from "@storybook/react"
import { ExternalLink, ArrowRight, Mail, Download, Github, Twitter } from "lucide-react"

import { ThemedLink } from "./link"

const meta = {
  title: "Custom/ThemedLink",
  component: ThemedLink,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  argTypes: {
    variant: {  
      control: "select",
      options: [
        "default",
        "destructive",
        "outline",
        "secondary",
        "ghost",
        "link",
        "success",
        "warning",
        "muted",
        "accent",
      ],
    },
    size: {
      control: "select",
      options: ["xs", "sm", "default", "lg", "xl", "icon", "icon-sm", "icon-lg"],
    },
    width: {
      control: "select",
      options: ["auto", "full", "fit"],
    },
    external: {
      control: "boolean",
    },
  },
} satisfies Meta<typeof ThemedLink>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    href: "#",
    children: "Link",
  },
}

export const Variants: Story = {
  args: { href: "#", children: "Link" },
  render: () => (
    <div className="flex flex-wrap gap-4">
      <ThemedLink href="#" variant="default">
        Default (Button Style)
      </ThemedLink>
      <ThemedLink href="#" variant="destructive">
        Destructive
      </ThemedLink>
      <ThemedLink href="#" variant="outline">
        Outline
      </ThemedLink>
      <ThemedLink href="#" variant="secondary">
        Secondary
      </ThemedLink>
      <ThemedLink href="#" variant="ghost">
        Ghost
      </ThemedLink>
      <ThemedLink href="#" variant="link">
        Link (Traditional)
      </ThemedLink>
      <ThemedLink href="#" variant="success">
        Success
      </ThemedLink>
      <ThemedLink href="#" variant="warning">
        Warning
      </ThemedLink>
      <ThemedLink href="#" variant="muted">
        Muted
      </ThemedLink>
      <ThemedLink href="#" variant="accent">
        Accent
      </ThemedLink>
    </div>
  ),
}

export const Sizes: Story = {
  args: { href: "#", children: "Link" },
  render: () => (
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
      <ThemedLink href="#" size="icon" icon={Mail}>Icon</ThemedLink>
      <ThemedLink href="#" size="icon-sm" icon={Mail}>Icon SM</ThemedLink>
      <ThemedLink href="#" size="icon-lg" icon={Mail}>Icon LG</ThemedLink>
    </div>
  ),
}

export const WithIcons: Story = {
  args: { href: "#", children: "Link" },
  render: () => (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-4">
        <ThemedLink href="#" leftIcon={Mail}>
          Send Email
        </ThemedLink>
        <ThemedLink href="#" rightIcon={ArrowRight}>
          Continue Reading
        </ThemedLink>
        <ThemedLink href="#" icon={Download} iconPosition="left">
          Download
        </ThemedLink>
        <ThemedLink href="#" icon={ExternalLink} iconPosition="right">
          External Link
        </ThemedLink>
      </div>
      <div className="flex flex-wrap gap-4">
        <ThemedLink href="#" leftIcon={Github} external>
          GitHub
        </ThemedLink>
        <ThemedLink href="#" leftIcon={Twitter} external>
          Twitter
        </ThemedLink>
      </div>
    </div>
  ),
}

export const LinkVariant: Story = {
  args: { href: "#", children: "Link" },
  render: () => (
    <div className="flex flex-col gap-4">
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
          Button-style links:
        </p>
        <div className="flex flex-wrap gap-4">
          <ThemedLink href="#" variant="default">
            Button Style
          </ThemedLink>
          <ThemedLink href="#" variant="outline">
            Outline Style
          </ThemedLink>
        </div>
      </div>
    </div>
  ),
}

export const ExternalLinks: Story = {
  args: { href: "#", children: "Link" },
  render: () => (
    <div className="flex flex-col gap-4">
      <ThemedLink href="https://example.com" external>
        External Link (explicit)
      </ThemedLink>
      <ThemedLink href="https://github.com" rightIcon={ExternalLink}>
        Auto-detected External
      </ThemedLink>
      <ThemedLink href="//example.com" rightIcon={ExternalLink}>
        Protocol-relative External
      </ThemedLink>
    </div>
  ),
}

export const WidthVariants: Story = {
  args: { href: "#", children: "Link" },
  render: () => (
    <div className="flex flex-col gap-4 w-64">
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
  ),
}

export const RealWorldExamples: Story = {
  args: { href: "#", children: "Link" },
  render: () => (
    <div className="flex flex-col gap-6 p-8">
      <div>
        <h3 className="mb-2 font-semibold">Navigation Links</h3>
        <div className="flex gap-4">
          <ThemedLink href="/dashboard" variant="ghost">
            Dashboard
          </ThemedLink>
          <ThemedLink href="/jobs" variant="ghost">
            Jobs
          </ThemedLink>
          <ThemedLink href="/profile" variant="ghost">
            Profile
          </ThemedLink>
        </div>
      </div>
      <div>
        <h3 className="mb-2 font-semibold">Action Links</h3>
        <div className="flex flex-wrap gap-4">
          <ThemedLink href="/jobs/new" leftIcon={ArrowRight} variant="default">
            Post a Job
          </ThemedLink>
          <ThemedLink href="/applications" rightIcon={ArrowRight}>
            View Applications
          </ThemedLink>
        </div>
      </div>
      <div>
        <h3 className="mb-2 font-semibold">Social Links</h3>
        <div className="flex gap-4">
          <ThemedLink
            href="https://github.com"
            leftIcon={Github}
            external
            variant="muted"
          >
            GitHub
          </ThemedLink>
          <ThemedLink
            href="https://twitter.com"
            leftIcon={Twitter}
            external
            variant="muted"
          >
            Twitter
          </ThemedLink>
        </div>
      </div>
    </div>
  ),
}

export const Interactive: Story = {
  args: {
    href: "#",
    children: "Click me",
    variant: "default",
    size: "default",
  },
}

