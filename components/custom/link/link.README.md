# ThemedLink Component

An enhanced, fully-featured link component built on top of Next.js Link with additional features and smooth animations.

## Features

- ✅ Styled like ThemedButton (same visual appearance for button variants)
- ✅ Multiple variants: default, destructive, outline, secondary, ghost, link, success, warning, muted, accent
- ✅ Link variant for traditional link appearance (underline on hover)
- ✅ Multiple size variants (xs, sm, default, lg, xl, icon sizes)
- ✅ Width variants (auto, full, fit)
- ✅ Optional icon support (left, right, or flexible positioning)
- ✅ Automatic external link detection
- ✅ All standard states (focus, active, hover)
- ✅ Smooth animations and transitions
- ✅ Built with class-variance-authority and clsx
- ✅ Full TypeScript support
- ✅ Accessible (ARIA attributes)
- ✅ Next.js Link integration for internal links
- ✅ Automatic external link handling with security attributes
- ✅ asChild prop support for composition

## Usage

### Basic Usage

```tsx
import { ThemedLink } from "@/components/custom"

// Internal link (uses Next.js Link)
<ThemedLink href="/dashboard">Dashboard</ThemedLink>

// External link (auto-detected)
<ThemedLink href="https://example.com">External Site</ThemedLink>

// Explicit external link
<ThemedLink href="https://example.com" external>
  External Link
</ThemedLink>
```

### Variants

ThemedLink has the same variants as ThemedButton, plus a special `link` variant for traditional link styling:

```tsx
// Button-style variants (styled like buttons)
<ThemedLink href="#" variant="default">Default (Button Style)</ThemedLink>
<ThemedLink href="#" variant="destructive">Destructive</ThemedLink>
<ThemedLink href="#" variant="outline">Outline</ThemedLink>
<ThemedLink href="#" variant="secondary">Secondary</ThemedLink>
<ThemedLink href="#" variant="ghost">Ghost</ThemedLink>
<ThemedLink href="#" variant="success">Success</ThemedLink>
<ThemedLink href="#" variant="warning">Warning</ThemedLink>

// Traditional link variant (underline on hover)
<ThemedLink href="#" variant="link">Traditional Link</ThemedLink>

// Text-only variants
<ThemedLink href="#" variant="muted">Muted</ThemedLink>
<ThemedLink href="#" variant="accent">Accent</ThemedLink>
```

### Sizes

```tsx
<ThemedLink href="#" size="xs">Extra Small</ThemedLink>
<ThemedLink href="#" size="sm">Small</ThemedLink>
<ThemedLink href="#" size="default">Default</ThemedLink>
<ThemedLink href="#" size="lg">Large</ThemedLink>
<ThemedLink href="#" size="xl">Extra Large</ThemedLink>

// Icon-only sizes
<ThemedLink href="#" size="icon" icon={Mail} />
<ThemedLink href="#" size="icon-sm" icon={Mail} />
<ThemedLink href="#" size="icon-lg" icon={Mail} />
```

### With Icons

```tsx
import { Mail, ArrowRight, ExternalLink } from "lucide-react"

// Left icon
<ThemedLink href="/contact" leftIcon={Mail}>
  Contact Us
</ThemedLink>

// Right icon
<ThemedLink href="/next" rightIcon={ArrowRight}>
  Continue
</ThemedLink>

// Icon with position
<ThemedLink href="/download" icon={Download} iconPosition="left">
  Download
</ThemedLink>
<ThemedLink href="/external" icon={ExternalLink} iconPosition="right">
  External
</ThemedLink>
```

### Underline Control

```tsx
// Hover to underline (default)
<ThemedLink href="#" underline={false}>
  Hover to underline
</ThemedLink>

// Always underlined
<ThemedLink href="#" underline={true}>
  Always underlined
</ThemedLink>

// Never underline
<ThemedLink href="#" underline="never">
  Never underline
</ThemedLink>
```

### External Links

```tsx
// Auto-detected (starts with http/https)
<ThemedLink href="https://github.com">
  GitHub
</ThemedLink>

// Explicit external
<ThemedLink href="/external" external>
  External Link
</ThemedLink>

// External links automatically get:
// - target="_blank"
// - rel="noopener noreferrer"
```

### Width Variants

```tsx
<ThemedLink href="#" width="auto">Auto Width</ThemedLink>
<ThemedLink href="#" width="full">Full Width</ThemedLink>
<ThemedLink href="#" width="fit">Fit Content</ThemedLink>
```

### Real-world Examples

```tsx
// Navigation menu
<nav className="flex gap-4">
  <ThemedLink href="/dashboard" variant="ghost">
    Dashboard
  </ThemedLink>
  <ThemedLink href="/jobs" variant="ghost">
    Jobs
  </ThemedLink>
</nav>

// Call to action
<ThemedLink href="/jobs/new" size="lg" leftIcon={ArrowRight}>
  Post a Job
</ThemedLink>

// Footer links
<ThemedLink href="/about" variant="muted" size="sm">
  About
</ThemedLink>

// Social media links
<ThemedLink
  href="https://github.com"
  external
  variant="muted"
  leftIcon={Github}
>
  GitHub
</ThemedLink>
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `href` | `string` | **required** | Link destination |
| `variant` | `"default" \| "destructive" \| "secondary" \| "muted" \| "accent" \| "success" \| "warning" \| "ghost"` | `"default"` | Link style variant |
| `size` | `"xs" \| "sm" \| "default" \| "lg" \| "xl"` | `"default"` | Link size |
| `width` | `"auto" \| "full" \| "fit"` | `"auto"` | Link width |
| `underline` | `boolean \| "always" \| "never"` | `false` | Underline behavior |
| `external` | `boolean` | `false` | Force external link (auto-detected if href starts with http) |
| `leftIcon` | `LucideIcon` | `undefined` | Icon on the left side |
| `rightIcon` | `LucideIcon` | `undefined` | Icon on the right side |
| `icon` | `LucideIcon` | `undefined` | Icon (position controlled by `iconPosition`) |
| `iconPosition` | `"left" \| "right"` | `"left"` | Position of the `icon` prop |
| `className` | `string` | `undefined` | Additional CSS classes |

## External Link Detection

The component automatically detects external links:
- Links starting with `http://` or `https://`
- Links starting with `//` (protocol-relative)
- Links with `external={true}` prop

External links automatically get:
- `target="_blank"` - Opens in new tab
- `rel="noopener noreferrer"` - Security attributes

## Animations

The link includes smooth animations for:
- Hover effects (underline, color change)
- Focus ring (smooth ring animation)
- Active state (scale down to 0.98)
- All transitions use `duration-200 ease-in-out`

## Accessibility

- Proper ARIA attributes
- Keyboard navigation support
- Focus visible states
- Screen reader friendly
- External links properly marked

## Type Export

```tsx
import type { ThemedLinkProps } from "@/components/custom"
```

## Examples

See `link.stories.tsx` for comprehensive examples and Storybook stories.

