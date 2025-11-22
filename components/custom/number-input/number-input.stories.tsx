import type { Meta, StoryObj } from "@storybook/react"
import { DollarSign, Percent, Users } from "lucide-react"

import { NumberInput } from "./number-input"

const meta = {
  title: "Custom/NumberInput",
  component: NumberInput,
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
    allowDecimals: {
      control: "boolean",
    },
    currency: {
      control: "text",
    },
  },
} satisfies Meta<typeof NumberInput>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    placeholder: "Enter number...",
  },
}

export const WithCurrency: Story = {
  args: {
    label: "Salary",
    placeholder: "0",
    currency: "USD",
  },
}

export const WithIcons: Story = {
  render: () => (
    <div className="flex flex-col gap-4 w-80">
      <NumberInput leftIcon={DollarSign} label="Price" currency="USD" />
      <NumberInput leftIcon={Percent} label="Discount" allowDecimals />
      <NumberInput leftIcon={Users} label="Team Size" />
    </div>
  ),
}

export const Sizes: Story = {
  render: () => (
    <div className="flex flex-col gap-4 w-80">
      <NumberInput size="sm" placeholder="Small" />
      <NumberInput size="default" placeholder="Default" />
      <NumberInput size="lg" placeholder="Large" />
    </div>
  ),
}

export const WithDecimals: Story = {
  args: {
    label: "Price",
    placeholder: "0.00",
    allowDecimals: true,
    currency: "USD",
  },
}

export const WithMinMax: Story = {
  args: {
    label: "Age",
    placeholder: "18",
    min: 18,
    max: 100,
    helperText: "Must be between 18 and 100",
  },
}

export const FormattingExamples: Story = {
  render: () => (
    <div className="flex flex-col gap-4 w-80">
      <NumberInput
        label="Large Number (with commas)"
        placeholder="0"
        defaultValue={1234567}
      />
      <NumberInput
        label="Strips Leading Zeros"
        placeholder="0"
        helperText="0300 becomes 300"
      />
      <NumberInput
        label="Currency Format"
        currency="NGN"
        placeholder="0"
      />
    </div>
  ),
}

export const WithError: Story = {
  args: {
    label: "Amount",
    currency: "USD",
    error: "Please enter a valid amount",
  },
}

export const RealWorldExamples: Story = {
  render: () => (
    <div className="flex flex-col gap-6 w-80">
      <div>
        <h3 className="mb-2 text-sm font-semibold">Salary Range</h3>
        <div className="flex gap-2">
          <NumberInput
            placeholder="Min"
            currency="USD"
            min={0}
            className="flex-1"
          />
          <NumberInput
            placeholder="Max"
            currency="USD"
            min={0}
            className="flex-1"
          />
        </div>
      </div>
      <NumberInput
        label="Years of Experience"
        min={0}
        max={50}
        helperText="Enter years of professional experience"
      />
      <NumberInput
        label="Hourly Rate"
        currency="USD"
        allowDecimals
        min={0}
        helperText="Rate per hour"
      />
    </div>
  ),
}

