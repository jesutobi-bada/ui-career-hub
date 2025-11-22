import type { Meta, StoryObj } from "@storybook/react"
import { Mail, Send, Download, Plus, Trash2, Check, X } from "lucide-react"

import { ThemedButton } from "./button"

const meta = {
  title: "Custom/ThemedButton",
  component: ThemedButton,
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
    loading: {
      control: "boolean",
    },
    disabled: {
      control: "boolean",
    },
  },
} satisfies Meta<typeof ThemedButton>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    children: "Button",
  },
}

export const Variants: Story = {
  render: () => (
    <div className="flex flex-wrap gap-4">
      <ThemedButton variant="default">Default</ThemedButton>
      <ThemedButton variant="destructive">Destructive</ThemedButton>
      <ThemedButton variant="outline">Outline</ThemedButton>
      <ThemedButton variant="secondary">Secondary</ThemedButton>
      <ThemedButton variant="ghost">Ghost</ThemedButton>
      <ThemedButton variant="link">Link</ThemedButton>
      <ThemedButton variant="success">Success</ThemedButton>
      <ThemedButton variant="warning">Warning</ThemedButton>
    </div>
  ),
}

export const Sizes: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-4">
      <ThemedButton size="xs">Extra Small</ThemedButton>
      <ThemedButton size="sm">Small</ThemedButton>
      <ThemedButton size="default">Default</ThemedButton>
      <ThemedButton size="lg">Large</ThemedButton>
      <ThemedButton size="xl">Extra Large</ThemedButton>
    </div>
  ),
}

export const WidthVariants: Story = {
  render: () => (
    <div className="flex flex-col gap-4 w-64">
      <ThemedButton width="auto">Auto Width</ThemedButton>
      <ThemedButton width="full">Full Width</ThemedButton>
      <ThemedButton width="fit">Fit Width</ThemedButton>
    </div>
  ),
}

export const WithIcons: Story = {
  render: () => (
    <div className="flex flex-wrap gap-4">
      <ThemedButton leftIcon={Mail}>Send Email</ThemedButton>
      <ThemedButton rightIcon={Send}>Send Message</ThemedButton>
      <ThemedButton icon={Download} iconPosition="left">
        Download
      </ThemedButton>
      <ThemedButton icon={Plus} iconPosition="right">
        Add Item
      </ThemedButton>
      <ThemedButton icon={Plus} size="icon" />
      <ThemedButton icon={Trash2} size="icon-sm" variant="destructive" />
      <ThemedButton icon={Check} size="icon-lg" variant="success" />
    </div>
  ),
}

export const States: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-4">
        <ThemedButton>Normal</ThemedButton>
        <ThemedButton disabled>Disabled</ThemedButton>
        <ThemedButton loading>Loading</ThemedButton>
        <ThemedButton loading leftIcon={Mail}>
          Loading with Icon
        </ThemedButton>
      </div>
      <div className="flex flex-wrap gap-4">
        <ThemedButton variant="outline">Focus Me</ThemedButton>
        <ThemedButton variant="outline" className="ring-2 ring-ring">
          Focused
        </ThemedButton>
        <ThemedButton variant="outline" className="scale-[0.98] bg-accent">
          Active
        </ThemedButton>
      </div>
    </div>
  ),
}

export const LoadingStates: Story = {
  render: () => (
    <div className="flex flex-wrap gap-4">
      <ThemedButton loading>Loading...</ThemedButton>
      <ThemedButton loading variant="destructive">
        Deleting...
      </ThemedButton>
      <ThemedButton loading variant="outline">
        Processing...
      </ThemedButton>
      <ThemedButton loading leftIcon={Send}>
        Sending...
      </ThemedButton>
    </div>
  ),
}

export const IconOnly: Story = {
  render: () => (
    <div className="flex flex-wrap gap-4">
      <ThemedButton icon={Plus} size="icon" />
      <ThemedButton icon={Trash2} size="icon-sm" variant="destructive" />
      <ThemedButton icon={Check} size="icon-lg" variant="success" />
      <ThemedButton icon={Mail} size="icon" variant="outline" />
      <ThemedButton icon={Download} size="icon" variant="secondary" />
    </div>
  ),
}

export const Interactive: Story = {
  args: {
    children: "Click me",
    variant: "default",
    size: "default",
  },
}

