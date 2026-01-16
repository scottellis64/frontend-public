# Breadcrumb Component

A flexible breadcrumb navigation component that displays the current page hierarchy and allows navigation to parent pages.

## Features

- **Hierarchical Navigation**: Shows the current page path with clickable parent links
- **Custom Icons**: Support for icons on breadcrumb items
- **Home Icon**: Optional home icon for the first item
- **Accessibility**: Proper ARIA labels and keyboard navigation
- **Material UI Integration**: Built with Material UI components and theming

## Usage

```tsx
import { Breadcrumb } from 'components'

// Basic usage
<Breadcrumb
  items={[
    { label: 'Practice Routines' },
    { label: 'Beginner Scales' }
  ]}
/>

// With navigation
<Breadcrumb
  items={[
    { 
      label: 'Practice Routines', 
      onClick: () => navigate('/routines')
    },
    { 
      label: 'Beginner Scales',
      onClick: () => navigate('/routines/scales')
    },
    { 
      label: 'Major Scale Practice' 
    }
  ]}
  showHomeIcon={true}
/>

// With custom icons
<Breadcrumb
  items={[
    { 
      label: 'Practice Routines', 
      onClick: () => navigate('/routines'),
      icon: <FitnessCenterIcon fontSize="small" />
    },
    { label: 'Beginner Scales' }
  ]}
/>
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `items` | `BreadcrumbItem[]` | Required | Array of breadcrumb items |
| `className` | `string` | - | Additional CSS class name |
| `showHomeIcon` | `boolean` | `false` | Whether to show a home icon for the first item |

## BreadcrumbItem Interface

```tsx
interface BreadcrumbItem {
  label: string           // Display text for the breadcrumb item
  href?: string          // Optional URL (not used in current implementation)
  onClick?: () => void   // Click handler for navigation
  icon?: React.ReactNode // Optional icon to display
}
```

## Examples

### Basic Navigation
Shows a simple breadcrumb with clickable parent links:

```tsx
<Breadcrumb
  items={[
    { 
      label: 'Practice Routines', 
      onClick: () => navigate('/routines')
    },
    { 
      label: 'Beginner Scales',
      onClick: () => navigate('/routines/scales')
    },
    { 
      label: 'Major Scale Practice' 
    }
  ]}
/>
```

### With Home Icon
Adds a home icon to the first breadcrumb item:

```tsx
<Breadcrumb
  items={[
    { 
      label: 'Practice Routines', 
      onClick: () => navigate('/routines')
    },
    { label: 'Beginner Scales' }
  ]}
  showHomeIcon={true}
/>
```

### With Custom Icons
Includes custom icons for breadcrumb items:

```tsx
<Breadcrumb
  items={[
    { 
      label: 'Practice Routines', 
      onClick: () => navigate('/routines'),
      icon: <FitnessCenterIcon fontSize="small" />
    },
    { 
      label: 'Scales',
      icon: <MusicNoteIcon fontSize="small" />
    },
    { label: 'Major Scale Practice' }
  ]}
/>
```

## Styling

The component uses Material UI's theming system and can be customized through:

- **Typography**: Uses `body1` variant for text
- **Colors**: Primary color for hover states, text colors for hierarchy
- **Spacing**: Consistent with Material UI spacing system
- **Icons**: Supports Material UI icons with consistent sizing

## Accessibility

- Proper ARIA labels for screen readers
- Keyboard navigation support
- Semantic HTML structure
- Clear visual hierarchy

## Best Practices

1. **Keep it concise**: Don't include too many levels (3-4 max)
2. **Use clear labels**: Make breadcrumb text descriptive and user-friendly
3. **Provide navigation**: Always include onClick handlers for parent items
4. **Show current page**: The last item should represent the current page
5. **Use icons sparingly**: Icons can help with recognition but don't overuse them 