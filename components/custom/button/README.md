# ThemedButton Component

An enhanced, fully-featured button component built on top of shadcn/ui with additional features and smooth animations.

## Features

- ✅ Multiple size variants (xs, sm, default, lg, xl, icon sizes)
- ✅ Width variants (auto, full, fit)
- ✅ Optional icon support (left, right, or icon-only)
- ✅ Loading state with spinner animation
- ✅ All standard states (disabled, focus, active, outline)
- ✅ Smooth animations and transitions
- ✅ Built with class-variance-authority and clsx
- ✅ Full TypeScript support
- ✅ Accessible (ARIA attributes)

## Usage

### Basic Usage

```tsx
import { ThemedButton } from "@/components/custom"

// Simple button
<ThemedButton>Click me</ThemedButton>

// With variant
<ThemedButton variant="destructive">Delete</ThemedButton>
```

### Sizes

```tsx
<ThemedButton size="xs">Extra Small</ThemedButton>
<ThemedButton size="sm">Small</ThemedButton>
<ThemedButton size="default">Default</ThemedButton>
<ThemedButton size="lg">Large</ThemedButton>
<ThemedButton size="xl">Extra Large</ThemedButton>
```

### Width Variants

```tsx
<ThemedButton width="auto">Auto Width</ThemedButton>
<ThemedButton width="full">Full Width</ThemedButton>
<ThemedButton width="fit">Fit Content</ThemedButton>
```

### With Icons

```tsx
import { Mail, Send, Download } from "lucide-react"

// Left icon
<ThemedButton leftIcon={Mail}>Send Email</ThemedButton>

// Right icon
<ThemedButton rightIcon={Send}>Send Message</ThemedButton>

// Icon with position
<ThemedButton icon={Download} iconPosition="left">Download</ThemedButton>
<ThemedButton icon={Download} iconPosition="right">Download</ThemedButton>

// Icon only buttons
<ThemedButton icon={Mail} size="icon" />
<ThemedButton icon={Trash2} size="icon-sm" variant="destructive" />
<ThemedButton icon={Check} size="icon-lg" variant="success" />
```

### States

```tsx
// Disabled
<ThemedButton disabled>Disabled Button</ThemedButton>

// Loading
<ThemedButton loading>Loading...</ThemedButton>
<ThemedButton loading leftIcon={Mail}>Sending...</ThemedButton>

// Focus (handled automatically with focus-visible)
<ThemedButton>Focus me</ThemedButton>

// Active (handled automatically with active state)
<ThemedButton>Click me</ThemedButton>
```

### Variants

```tsx
<ThemedButton variant="default">Default</ThemedButton>
<ThemedButton variant="destructive">Destructive</ThemedButton>
<ThemedButton variant="outline">Outline</ThemedButton>
<ThemedButton variant="secondary">Secondary</ThemedButton>
<ThemedButton variant="ghost">Ghost</ThemedButton>
<ThemedButton variant="link">Link</ThemedButton>
<ThemedButton variant="success">Success</ThemedButton>
<ThemedButton variant="warning">Warning</ThemedButton>
```

### Advanced Usage

```tsx
// Full example with all props
<ThemedButton
  variant="default"
  size="lg"
  width="full"
  leftIcon={Mail}
  loading={isLoading}
  disabled={isDisabled}
  onClick={handleClick}
  className="custom-class"
>
  Send Email
</ThemedButton>

// As child (for use with Next.js Link, etc.)
<ThemedButton asChild>
  <Link href="/dashboard">Go to Dashboard</Link>
</ThemedButton>
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `variant` | `"default" \| "destructive" \| "outline" \| "secondary" \| "ghost" \| "link" \| "success" \| "warning"` | `"default"` | Button style variant |
| `size` | `"xs" \| "sm" \| "default" \| "lg" \| "xl" \| "icon" \| "icon-sm" \| "icon-lg"` | `"default"` | Button size |
| `width` | `"auto" \| "full" \| "fit"` | `"auto"` | Button width |
| `loading` | `boolean` | `false` | Shows loading spinner |
| `disabled` | `boolean` | `false` | Disables the button |
| `leftIcon` | `LucideIcon` | `undefined` | Icon on the left side |
| `rightIcon` | `LucideIcon` | `undefined` | Icon on the right side |
| `icon` | `LucideIcon` | `undefined` | Icon (position controlled by `iconPosition`) |
| `iconPosition` | `"left" \| "right"` | `"left"` | Position of the `icon` prop |
| `asChild` | `boolean` | `false` | Render as child component (for Next.js Link, etc.) |
| `className` | `string` | `undefined` | Additional CSS classes |

## Type Export

```tsx
import type { ThemedButtonProps } from "@/components/custom"
```

## Animations

The button includes smooth animations for:
- Hover effects (shadow, background color)
- Active state (scale down to 0.98)
- Focus ring (smooth ring animation)
- Loading spinner (rotating animation)
- All transitions use `duration-200 ease-in-out`

## Accessibility

- Proper ARIA attributes
- Keyboard navigation support
- Focus visible states
- Disabled state handling
- Screen reader friendly

## Examples

See `button.stories.tsx` for comprehensive examples and Storybook stories.

