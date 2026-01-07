# Nika Browser UI Components

This directory contains the design system components for the Nika Browser platform.

## Usage

Import components from the index file:

```tsx
import { Button, Input, Card, Modal, Toast } from '@/components/ui';
```

## Components

### Button

Primary action button with variants.

```tsx
<Button variant="primary" size="md" onClick={handleClick}>
  Click Me
</Button>
```

**Props:**

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| variant | 'primary' \| 'secondary' \| 'ghost' \| 'danger' | 'primary' | Visual style |
| size | 'sm' \| 'md' \| 'lg' | 'md' | Button size |
| loading | boolean | false | Show loading spinner |
| disabled | boolean | false | Disable button |

### Input

Text input with label and error handling.

```tsx
<Input
  label="Email"
  type="email"
  placeholder="Enter your email"
  error={errors.email?.message}
/>
```

**Props:**

| Prop | Type | Description |
|------|------|-------------|
| label | string | Label text |
| error | string | Error message |
| helperText | string | Helper text |
| All native input props | - | Supports standard input attributes |

### Modal

Dialog/modal component.

```tsx
<Modal
  isOpen={isOpen}
  onClose={handleClose}
  title="Modal Title"
>
  Modal content here
</Modal>
```

**Props:**

| Prop | Type | Description |
|------|------|-------------|
| isOpen | boolean | Show/hide modal |
| onClose | () => void | Close handler |
| title | string | Modal title |
| className | string | Additional classes |

### Card

Container component with optional hover effect.

```tsx
<Card hover>
  Card content
</Card>
```

**Props:**

| Prop | Type | Description |
|------|------|-------------|
| hover | boolean | Enable hover effect |
| className | string | Additional classes |

### Badge

Status badge with variants.

```tsx
<Badge variant="success">Active</Badge>
<Badge variant="warning">Pending</Badge>
<Badge variant="danger">Failed</Badge>
```

**Props:**

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| variant | 'primary' \| 'success' \| 'warning' \| 'danger' \| 'info' | 'primary' | Color variant |

### Toast

Notification toaster. Mount once in root layout.

```tsx
import { Toast } from '@/components/ui';

function App() {
  return (
    <>
      <Toast />
      {/* rest of app */}
    </>
  );
}
```

Show toast notifications:

```tsx
import { showToast } from '@/components/ui/Toast';

showToast('Success message', 'success');
showToast('Error message', 'error');
showToast('Warning', 'warning');
showToast('Info', 'info');
```

## Design System

### Colors

The design system uses a consistent color palette:

- **Primary**: `#6366f1` (Indigo) to `#3b82f6` (Blue) gradient
- **Accent**: `#06b6d4` (Cyan)
- **Background**: `#0f172a` (Dark slate)
- **Surface**: `#1e293b` (Darker slate)

### Typography

- **Font**: Inter (Google Fonts)
- **Monospace**: JetBrains Mono (for code)

### Animations

Standard animations available:

- `animate-fade-in` - Fade in effect
- `animate-slide-up` - Slide from bottom
- `animate-slide-down` - Slide from top
- `animate-scale-in` - Scale up effect

### Shadows

- `shadow-glow` - Primary color glow
- `shadow-glow-lg` - Larger glow effect

## Theming

The components support dark mode by default. Toggle with Tailwind's `dark:` modifier.

## Best Practices

1. Use semantic HTML
2. Keep components small and focused
3. Use TypeScript for type safety
4. Follow accessibility guidelines
5. Test with screen readers
