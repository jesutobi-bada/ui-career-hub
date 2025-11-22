import type { Meta, StoryObj } from "@storybook/react"

import { SearchInput } from "./search-input"

const meta = {
  title: "Custom/SearchInput",
  component: SearchInput,
  parameters: {
    layout: "centered",
    nextjs: {
      appDirectory: true,
      navigation: {
        pathname: "/jobs",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    variant: {
      control: "select",
      options: ["default", "error"],
    },
    size: {
      control: "select",
      options: ["sm", "default", "lg"],
    },
    debounceMs: {
      control: "number",
    },
    showClearButton: {
      control: "boolean",
    },
  },
} satisfies Meta<typeof SearchInput>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    placeholder: "Search jobs...",
  },
}

export const WithLabel: Story = {
  args: {
    label: "Search",
    placeholder: "Search for jobs, companies...",
  },
}

export const Sizes: Story = {
  render: () => (
    <div className="flex flex-col gap-4 w-80">
      <SearchInput size="sm" placeholder="Small search" />
      <SearchInput size="default" placeholder="Default search" />
      <SearchInput size="lg" placeholder="Large search" />
    </div>
  ),
}

export const CustomDebounce: Story = {
  args: {
    placeholder: "Search with 500ms debounce",
    debounceMs: 500,
  },
}

export const CustomParamName: Story = {
  args: {
    placeholder: "Search with custom param",
    paramName: "q",
  },
}

export const WithoutClearButton: Story = {
  args: {
    placeholder: "Search without clear button",
    showClearButton: false,
  },
}

export const FullExample: Story = {
  args: {
    label: "Job Search",
    placeholder: "Search by title, company, or keywords...",
    debounceMs: 300,
    showClearButton: true,
  },
}

