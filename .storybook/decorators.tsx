import React from "react"
import type { Decorator } from "@storybook/react"

/**
 * Decorator to handle Next.js router mocking for components that use Next.js hooks
 */
export const withNextRouter: Decorator = (Story, context) => {
  // The @storybook/nextjs-vite framework should handle this automatically
  // This is a fallback decorator if needed
  return <Story {...context} />
}

