# SearchInput Component

A search input component that integrates with Next.js URL search parameters, includes debouncing, and provides a clean search experience.

## Features

- ✅ URL search params integration (syncs with `?search=` param)
- ✅ Debounced input (configurable delay, default 300ms)
- ✅ Clear button (optional)
- ✅ Search icon
- ✅ Configurable param name
- ✅ Optional onChange callback
- ✅ Works with Next.js App Router
- ✅ Full TypeScript support

## Usage

```tsx
import { SearchInput } from "@/components/custom"

// Basic (syncs with ?search= param)
<SearchInput placeholder="Search jobs..." />

// Custom param name
<SearchInput paramName="q" placeholder="Search..." />

// Custom debounce delay
<SearchInput debounceMs={500} placeholder="Search..." />

// With callback
<SearchInput
  placeholder="Search..."
  onSearchChange={(value) => console.log(value)}
/>

// Without clear button
<SearchInput showClearButton={false} />
```

## Props

- `paramName` - URL parameter name (default: "search")
- `debounceMs` - Debounce delay in milliseconds (default: 300)
- `onSearchChange` - Callback when search value changes
- `showClearButton` - Show/hide clear button (default: true)

See Storybook stories for complete prop documentation.

