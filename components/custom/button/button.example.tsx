/**
 * Example usage of the Custom Button component
 * This file demonstrates various use cases
 */

import { ThemedButton } from "@/components/custom"
import { Mail, Send, Download, Plus, Trash2, Check, X, Save } from "lucide-react"

export function ButtonExamples() {
  return (
    <div className="space-y-8 p-8">
      {/* Basic Buttons */}
      <section>
        <h2 className="mb-4 text-2xl font-bold">Basic Buttons</h2>
        <div className="flex flex-wrap gap-4">
          <ThemedButton>Default Button</ThemedButton>
          <ThemedButton variant="destructive">Delete</ThemedButton>
          <ThemedButton variant="outline">Outline</ThemedButton>
          <ThemedButton variant="secondary">Secondary</ThemedButton>
          <ThemedButton variant="ghost">Ghost</ThemedButton>
          <ThemedButton variant="link">Link Button</ThemedButton>
        </div>
      </section>

      {/* Sizes */}
      <section>
        <h2 className="mb-4 text-2xl font-bold">Sizes</h2>
        <div className="flex flex-wrap items-center gap-4">
          <ThemedButton size="xs">Extra Small</ThemedButton>
          <ThemedButton size="sm">Small</ThemedButton>
          <ThemedButton size="default">Default</ThemedButton>
          <ThemedButton size="lg">Large</ThemedButton>
          <ThemedButton size="xl">Extra Large</ThemedButton>
        </div>
      </section>

      {/* Width Variants */}
      <section>
        <h2 className="mb-4 text-2xl font-bold">Width Variants</h2>
        <div className="space-y-4 max-w-md">
          <ThemedButton width="auto">Auto Width</ThemedButton>
          <ThemedButton width="full">Full Width</ThemedButton>
          <ThemedButton width="fit">Fit Content</ThemedButton>
        </div>
      </section>

      {/* With Icons */}
      <section>
        <h2 className="mb-4 text-2xl font-bold">Buttons with Icons</h2>
        <div className="flex flex-wrap gap-4">
          <ThemedButton leftIcon={Mail}>Send Email</ThemedButton>
          <ThemedButton rightIcon={Send}>Send Message</ThemedButton>
          <ThemedButton icon={Download} iconPosition="left">
            Download File
          </ThemedButton>
          <ThemedButton icon={Plus} iconPosition="right">
            Add New
          </ThemedButton>
        </div>
      </section>

      {/* Icon Only */}
      <section>
        <h2 className="mb-4 text-2xl font-bold">Icon Only Buttons</h2>
        <div className="flex flex-wrap gap-4">
          <ThemedButton icon={Plus} size="icon" />
          <ThemedButton icon={Trash2} size="icon-sm" variant="destructive" />
          <ThemedButton icon={Check} size="icon-lg" variant="success" />
          <ThemedButton icon={X} size="icon" variant="outline" />
        </div>
      </section>

      {/* States */}
      <section>
        <h2 className="mb-4 text-2xl font-bold">Button States</h2>
        <div className="flex flex-wrap gap-4">
          <ThemedButton>Normal</ThemedButton>
          <ThemedButton disabled>Disabled</ThemedButton>
          <ThemedButton loading>Loading...</ThemedButton>
          <ThemedButton loading leftIcon={Mail}>
            Loading with Icon
          </ThemedButton>
        </div>
      </section>

      {/* Variants */}
      <section>
        <h2 className="mb-4 text-2xl font-bold">All Variants</h2>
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
      </section>

      {/* Real-world Examples */}
      <section>
        <h2 className="mb-4 text-2xl font-bold">Real-world Examples</h2>
        <div className="space-y-4">
          {/* Form Actions */}
          <div className="flex gap-4">
            <ThemedButton variant="default" leftIcon={Save} size="lg">
              Save Changes
            </ThemedButton>
            <ThemedButton variant="outline" size="lg">
              Cancel
            </ThemedButton>
          </div>

          {/* Delete Confirmation */}
          <div className="flex gap-4">
            <ThemedButton variant="destructive" leftIcon={Trash2} size="lg">
              Delete Account
            </ThemedButton>
            <ThemedButton variant="outline" size="lg">
              Cancel
            </ThemedButton>
          </div>

          {/* Full Width CTA */}
          <ThemedButton width="full" size="lg" leftIcon={Send}>
            Submit Application
          </ThemedButton>

          {/* Loading State */}
          <ThemedButton width="full" loading leftIcon={Mail}>
            Sending Email...
          </ThemedButton>
        </div>
      </section>
    </div>
  )
}

