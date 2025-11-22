# TextInput Component

A customizable text input component with icon support, validation states, and accessibility features.

## Features

- ✅ Multiple size variants (sm, default, lg)
- ✅ Variant states (default, error, success)
- ✅ Optional left/right icons
- ✅ Label and helper text support
- ✅ Error message display
- ✅ Full accessibility support
- ✅ Built with class-variance-authority and clsx
- ✅ Full TypeScript support

## Usage

```tsx
import { TextInput } from "@/components/custom"
import { Mail, User } from "lucide-react"

// Basic
<TextInput placeholder="Enter text..." />

// With label
<TextInput label="Email" placeholder="you@example.com" />

// With icon
<TextInput leftIcon={Mail} placeholder="Email address" />

// With error
<TextInput
  label="Email"
  error="Please enter a valid email"
  variant="error"
/>

// With helper text
<TextInput
  label="Username"
  helperText="Choose a unique username"
/>
```

## Props

See Storybook stories for complete prop documentation.

