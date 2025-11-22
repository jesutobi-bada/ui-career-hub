import type { Meta, StoryObj } from "@storybook/react"
import { Mail, User, Lock, Search } from "lucide-react"

import { TextInput } from "./text-input"

const meta = {
  title: "Custom/TextInput",
  component: TextInput,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  argTypes: {
    variant: {
      control: "select",
      options: ["default", "error", "success"],
    },
    size: {
      control: "select",
      options: ["sm", "default", "lg"],
    },
    disabled: {
      control: "boolean",
    },
  },
} satisfies Meta<typeof TextInput>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    placeholder: "Enter text...",
  },
}

export const WithLabel: Story = {
  args: {
    label: "Email Address",
    placeholder: "you@example.com",
    type: "email",
  },
}

export const WithIcons: Story = {
  render: () => (
    <div className="flex flex-col gap-4 w-80">
      <TextInput leftIcon={Mail} placeholder="Email" />
      <TextInput rightIcon={User} placeholder="Username" />
      <TextInput leftIcon={Lock} type="password" placeholder="Password" />
      <TextInput leftIcon={Search} placeholder="Search..." />
    </div>
  ),
}

export const Sizes: Story = {
  render: () => (
    <div className="flex flex-col gap-4 w-80">
      <TextInput size="sm" placeholder="Small input" />
      <TextInput size="default" placeholder="Default input" />
      <TextInput size="lg" placeholder="Large input" />
    </div>
  ),
}

export const Variants: Story = {
  render: () => (
    <div className="flex flex-col gap-4 w-80">
      <TextInput variant="default" placeholder="Default variant" />
      <TextInput variant="error" placeholder="Error variant" />
      <TextInput variant="success" placeholder="Success variant" />
    </div>
  ),
}

export const WithError: Story = {
  args: {
    label: "Email",
    placeholder: "you@example.com",
    error: "Please enter a valid email address",
  },
}

export const WithHelperText: Story = {
  args: {
    label: "Username",
    placeholder: "johndoe",
    helperText: "Choose a unique username",
  },
}

export const States: Story = {
  render: () => (
    <div className="flex flex-col gap-4 w-80">
      <TextInput placeholder="Normal state" />
      <TextInput placeholder="Disabled state" disabled />
      <TextInput placeholder="Readonly state" readOnly value="Readonly value" />
    </div>
  ),
}

export const FullExample: Story = {
  args: {
    label: "Full Name",
    placeholder: "John Doe",
    helperText: "Enter your full legal name",
    leftIcon: User,
  },
}

