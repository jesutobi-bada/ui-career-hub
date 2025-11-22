# NumberInput Component

A number input component with automatic formatting, currency support, and validation features.

## Features

- ✅ Automatic comma formatting (1,234,567)
- ✅ Strips leading zeros (0300 → 300)
- ✅ Currency symbol support
- ✅ Decimal support (optional)
- ✅ Min/max constraints
- ✅ Left/right icons support
- ✅ Error and helper text
- ✅ Full TypeScript support

## Usage

```tsx
import { NumberInput } from "@/components/custom"
import { DollarSign } from "lucide-react"

// Basic
<NumberInput placeholder="Enter number..." />

// With currency
<NumberInput
  label="Salary"
  currency="USD"
  placeholder="0"
/>

// With decimals
<NumberInput
  label="Price"
  allowDecimals
  currency="USD"
/>

// With min/max
<NumberInput
  label="Age"
  min={18}
  max={100}
/>

// With icon
<NumberInput
  leftIcon={DollarSign}
  label="Amount"
  currency="USD"
/>
```

## Props

- `currency` - Currency symbol to display (e.g., "USD", "NGN")
- `allowDecimals` - Allow decimal numbers (default: false)
- `min` - Minimum value
- `max` - Maximum value
- `onChange` - Callback with parsed number value

See Storybook stories for complete prop documentation.

