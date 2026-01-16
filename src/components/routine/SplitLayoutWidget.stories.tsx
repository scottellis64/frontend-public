import type { Meta, StoryObj } from '@storybook/react'
import { ThemeProvider, Box } from '@mui/material'
import { Provider } from 'react-redux'
import { configureStore } from '@reduxjs/toolkit'
import { action } from '@storybook/addon-actions'
import { defaultTheme } from 'themes'
import { SplitLayoutWidget, Widget } from './SplitLayoutWidget'
import { ResourceManifest, ResourceTypeName } from '@fretstop/types'
import { routineReducer, guitarReducer, videoReducer } from 'store'

type Story = StoryObj<typeof SplitLayoutWidget>

// Mock section content
const mockSectionContent: ResourceManifest[] = [
  {
    id: 1,
    parentId: 1,
    name: 'C Major Scale Practice',
    description: 'Practice C major scale patterns on the fretboard',
    resourceType: ResourceTypeName.FRETBOARD,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    tags: [],
    config: {
      id: 'fretboard-1',
      type: ResourceTypeName.FRETBOARD,
      rootNote: 'C',
      scaleType: 'major',
      displayType: 'scale',
      useNashville: false,
      frets: 12,
      fretWidth: 60
    } as any
  },
  {
    id: 2,
    parentId: 1,
    name: 'A Minor Pentatonic',
    description: 'Explore A minor pentatonic scale positions',
    resourceType: ResourceTypeName.FRETBOARD,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    tags: [],
    config: {
      id: 'fretboard-2',
      type: ResourceTypeName.FRETBOARD,
      rootNote: 'A',
      scaleType: 'pentatonic',
      displayType: 'scale',
      useNashville: false,
      frets: 12,
      fretWidth: 60
    } as any
  }
]

// Mock widgets
const mockWidgets: Widget[] = [
  {
    id: 'widget-1',
    parentRoutineId: 1,
    name: 'Metronome',
    type: 'metronome',
    config: { bpm: 120, timeSignature: '4/4' },
    content: {
      id: 'widget-content-1',
      resourceType: ResourceTypeName.AUDIO,
      name: 'Metronome Tool',
      description: 'Keep time with this metronome',
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
      parentId: 1,
      config: {
        id: 'metronome-1',
        type: ResourceTypeName.AUDIO_PLAYER,
        bpm: 120,
        timeSignature: '4/4'
      } as any
    }
  },
  {
    id: 'widget-2',
    parentRoutineId: 1,
    name: 'Chord Chart',
    type: 'chord',
    config: { chord: 'C', type: 'major' },
    content: {
      id: 'widget-content-2',
      resourceType: ResourceTypeName.FRETBOARD,
      name: 'C Major Chord',
      description: 'C major chord positions',
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
      parentId: 1,
      config: {
        id: 'chord-1',
        type: ResourceTypeName.FRETBOARD,
        rootNote: 'C',
        displayType: 'chord',
        chord: 'major'
      } as any
    }
  },
  {
    id: 'widget-3',
    parentRoutineId: 1,
    name: 'Practice Timer',
    type: 'timer',
    config: { duration: 300, showProgress: true },
    content: {
      id: 'widget-content-3',
      resourceType: ResourceTypeName.AUDIO,
      name: 'Practice Session Timer',
      description: '5-minute practice session timer',
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
      parentId: 1,
      config: {
        id: 'timer-1',
        type: ResourceTypeName.AUDIO_PLAYER,
        duration: 300,
        showProgress: true
      } as any
    }
  },
  {
    id: 'widget-4',
    parentRoutineId: 2, // Different routine ID - should be filtered out
    name: 'Different Routine Widget',
    type: 'other',
    config: {},
    content: {
      id: 'widget-content-4',
      resourceType: ResourceTypeName.PDF,
      name: 'Other Widget',
      description: 'Other widget',
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
      parentId: 1,
      config: {
        id: 'pdf-1',
        type: ResourceTypeName.PDF
      } as any
    }
  }
]

// Create a mock store
const createMockStore = () => {
  return configureStore({
    reducer: {
      routine: routineReducer as any,
      guitar: guitarReducer as any,
      video: videoReducer as any
    },
    preloadedState: {
      routine: {
        routines: {},
        routineList: [],
        routineContents: {},
        editingContents: {},
        loading: false,
        error: null,
        editingRoutineId: null
      },
      guitar: {
        instances: {},
        rootNote: 'C',
        scaleType: 'major',
        displayType: 'scale',
        arpeggioType: 'major',
        useNashville: false,
        isDarkMode: false,
        cagedPattern: null,
        eRelativePattern: null,
        frets: 12,
        fretWidth: 60
      },
      video: {
        videos: [],
        tagStats: [],
        downloadJobs: [],
        loading: false,
        tagsLoading: false,
        error: null,
        initialized: false,
        tagStatsInitialized: false
      }
    }
  })
}

const StoryWrapper: React.FC<{ children: React.ReactNode }> = ({
  children
}) => (
  <Provider store={createMockStore()}>
    <ThemeProvider theme={defaultTheme}>
      <Box sx={{ height: '600px', width: '100%', p: 2 }}>{children}</Box>
    </ThemeProvider>
  </Provider>
)

const meta: Meta<typeof SplitLayoutWidget> = {
  title: 'Components/Routine/SplitLayoutWidget',
  component: SplitLayoutWidget,
  decorators: [
    Story => (
      <StoryWrapper>
        <Story />
      </StoryWrapper>
    )
  ],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: `
The SplitLayoutWidget is a **pure component** that provides a horizontally split container with:
- Top section for displaying selected section content
- Bottom section with tabs for widgets (filtered by parent routine ID)
- Resizable split panes
- Ability to add new widgets
- Editing mode support

This component manages only UI state (selected tab, split ratio) and receives all data via props,
making it highly testable and reusable. Use \`SplitLayoutWidgetRedux\` if you need a Redux wrapper
(though this component is already pure and can be used directly in Redux-connected parents).

Key features:
- **Horizontal Split**: Adjustable ratio between top and bottom sections
- **Widget Filtering**: Only shows widgets with matching parent routine ID
- **Tab Navigation**: Easy switching between different widgets
- **Responsive Design**: Adapts to different container sizes
- **Interactive**: Support for adding and configuring widgets
- **Pure Component**: No Redux hooks, fully prop-driven
        `
      }
    }
  },
  argTypes: {
    routineId: {
      control: 'number',
      description: 'ID of the parent routine'
    },
    initialSplitRatio: {
      control: { type: 'range', min: 0.2, max: 0.8, step: 0.1 },
      description: 'Initial split ratio between top and bottom sections'
    },
    isEditing: {
      control: 'boolean',
      description: 'Whether the component is in editing mode'
    },
    onAddWidget: { action: 'onAddWidget' },
    onWidgetSelect: { action: 'onWidgetSelect' },
    onConfigureWidget: { action: 'onConfigureWidget' }
  }
}

export default meta

// Default story with content and widgets
export const Default: Story = {
  args: {
    routineId: 1,
    selectedSectionContent: mockSectionContent,
    widgets: mockWidgets,
    initialSplitRatio: 0.6,
    isEditing: false,
    onAddWidget: action('onAddWidget'),
    onWidgetSelect: action('onWidgetSelect'),
    onConfigureWidget: action('onConfigureWidget')
  }
}

// Editing mode
export const EditingMode: Story = {
  args: {
    ...Default.args,
    isEditing: true
  }
}

// No section content
export const NoSectionContent: Story = {
  args: {
    ...Default.args,
    selectedSectionContent: []
  }
}

// No widgets
export const NoWidgets: Story = {
  args: {
    ...Default.args,
    widgets: []
  }
}

// Empty state (no content or widgets)
export const EmptyState: Story = {
  args: {
    ...Default.args,
    selectedSectionContent: [],
    widgets: []
  }
}

// Different split ratios
export const TopHeavy: Story = {
  args: {
    ...Default.args,
    initialSplitRatio: 0.8
  }
}

export const BottomHeavy: Story = {
  args: {
    ...Default.args,
    initialSplitRatio: 0.3
  }
}

// Many widgets to test scrolling
export const ManyWidgets: Story = {
  args: {
    ...Default.args,
    widgets: [
      ...mockWidgets.filter(w => w.parentRoutineId === 1),
      {
        id: 'widget-5',
        parentRoutineId: 1,
        name: 'Scale Reference',
        type: 'reference',
        content: {
          id: 'widget-content-5',
          resourceType: ResourceTypeName.FRETBOARD,
          name: 'Scale Reference Chart',
          description: 'Scale reference chart',
          createdAt: '2024-01-01T00:00:00Z',
          updatedAt: '2024-01-01T00:00:00Z',
          parentId: 1,
          config: {
            id: 'scale-ref-1',
            type: ResourceTypeName.FRETBOARD
          } as any
        }
      },
      {
        id: 'widget-6',
        parentRoutineId: 1,
        name: 'Rhythm Guide',
        type: 'rhythm',
        content: {
          id: 'widget-content-6',
          resourceType: ResourceTypeName.AUDIO,
          name: 'Rhythm Practice Guide',
          description: 'Rhythm practice guide',
          createdAt: '2024-01-01T00:00:00Z',
          updatedAt: '2024-01-01T00:00:00Z',
          parentId: 1,
          config: {
            id: 'rhythm-1',
            type: ResourceTypeName.AUDIO_PLAYER
          } as any
        }
      },
      {
        id: 'widget-7',
        parentRoutineId: 1,
        name: 'Technique Tracker',
        type: 'tracker',
        content: {
          id: 'widget-content-7',
          resourceType: ResourceTypeName.PDF,
          name: 'Technique Progress Tracker',
          description: 'Technique progress tracker',
          createdAt: '2024-01-01T00:00:00Z',
          updatedAt: '2024-01-01T00:00:00Z',
          parentId: 1,
          config: {
            id: 'tracker-1',
            type: ResourceTypeName.PDF
          } as any
        }
      }
    ]
  }
}

// Single section content
export const SingleSectionContent: Story = {
  args: {
    ...Default.args,
    selectedSectionContent: [mockSectionContent[0]]
  }
}

// Widget without content
export const WidgetWithoutContent: Story = {
  args: {
    ...Default.args,
    widgets: [
      {
        id: 'widget-empty',
        parentRoutineId: 1,
        name: 'Empty Widget',
        type: 'empty',
        config: {}
        // Note: no content property
      }
    ]
  }
}

// Interactive demo for testing callbacks
export const InteractiveDemo: Story = {
  args: {
    ...Default.args,
    onAddWidget: () => {
      alert(
        'Add Widget clicked! In a real app, this would open a widget selection dialog.'
      )
    },
    onWidgetSelect: (widgetId: string) => {
      console.log('Widget selected:', widgetId)
      action('onWidgetSelect')(widgetId)
    },
    onConfigureWidget: (widgetId: string) => {
      alert(`Configure widget: ${widgetId}`)
      action('onConfigureWidget')(widgetId)
    }
  },
  parameters: {
    docs: {
      description: {
        story:
          'This story demonstrates the interactive features with actual callback handlers.'
      }
    }
  }
}
