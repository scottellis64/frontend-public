# Routine Components

This directory contains components for managing and displaying practice routines and routine sections.

## Components

### RoutineWidget
A widget for displaying and editing complete practice routines. This is the main component for managing a full practice routine.

**Props:**
- `resourceId: number` - The resource ID of the routine to load
- `isEditable?: boolean` - Whether the widget is in edit mode (default: false)
- `className?: string` - Optional CSS class name

**Usage:**
```tsx
<RoutineWidget resourceId={123} isEditable={true} />
```

### RoutineSectionWidget
A widget for displaying and editing routine sections. A routine section is a child of a main routine, allowing for hierarchical organization of practice content.

**Props:**
- `resourceId: number` - The resource ID of the routine section to load
- `isEditable?: boolean` - Whether the widget is in edit mode (default: false)
- `className?: string` - Optional CSS class name

**Usage:**
```tsx
<RoutineSectionWidget resourceId={456} isEditable={true} />
```

**Key Features:**
- Uses 'routine-section-fretboard-' prefix for fretboard instances to avoid conflicts with parent routines
- Supports the same content types as regular routines (fretboard, video, audio, etc.)
- Designed to be embedded within a parent routine
- Full editing capabilities with content management

### RoutineNavigator
A component for navigating between different routines and sections within a practice routine.

## Architecture

### Resource Types
- `ResourceType.ROUTINE` - A complete practice routine
- `ResourceType.ROUTINE_SECTION` - A section within a practice routine

### Widget Types
- `WidgetType.ROUTINE` - Widget type for routine configuration
- `WidgetType.ROUTINE_SECTION` - Widget type for routine section configuration

### Configuration
Both routines and routine sections use the same configuration structure:
- `RoutineConfig` - Configuration for routines
- `RoutineSectionConfig` - Configuration for routine sections

Both configs can contain:
- `children` - Array of child widgets with their configurations
- `container` - Layout and display properties
- `config` - Widget-specific configuration

## Usage Patterns

### Hierarchical Organization
```
Root Routine (ResourceType.ROUTINE)
├── RoutineNavigator (WidgetType.ROUTINE_NAVIGATOR)
├── Section 1 (ResourceType.ROUTINE_SECTION)
│   ├── Fretboard Widget
│   ├── Video Widget
│   └── Audio Widget
└── Section 2 (ResourceType.ROUTINE_SECTION)
    ├── Tab Widget
    └── Lyrics Widget
```

### Creating Sections
Sections are created as resources with `ResourceType.ROUTINE_SECTION` and are children of a parent routine. They can contain the same types of widgets as regular routines.

### Editing
Both widgets support full editing capabilities:
- Adding/removing content
- Configuring widget properties
- Saving changes
- Real-time preview of changes

## State Management

Both components use the `useRoutineEditing` hook for state management, which provides:
- Loading routine/section data
- Managing editing state
- Handling content changes
- Saving modifications

The components integrate with the Redux store for guitar-specific state (fretboard configurations, etc.). 