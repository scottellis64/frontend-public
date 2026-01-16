import type { Meta, StoryObj } from '@storybook/react'
import { ThemeProvider, Box } from '@mui/material'
import { Provider } from 'react-redux'
import { configureStore } from '@reduxjs/toolkit'
import { defaultTheme } from 'themes'
import { RoutineSectionWidget } from './RoutineSectionWidget'
import routineReducer from 'store/reducers/routine'
import guitarReducer from 'store/reducers/guitar'
import authReducer from 'store/reducers/auth'
import { ResourceManifest, ResourceTypeName } from '@fretstop/types'

// Mock AWS Amplify API to prevent real API calls in stories
import { API } from 'aws-amplify'
const mockAPI = {
  get: () =>
    Promise.resolve({
      id: 3,
      name: 'Empty Section',
      description: 'A section with no content',
      resourceType: ResourceTypeName.ROUTINE_SECTION,
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
      tags: [],
      config: null,
      children: []
    })
}

// @ts-ignore
API.get = mockAPI.get

type Story = StoryObj<typeof RoutineSectionWidget>

// Mock routine section data
const mockRoutineSection: ResourceManifest = {
  id: 2,
  parentId: 1,
  name: 'Warm-up Section',
  description: 'A warm-up section for daily practice',
  resourceType: ResourceTypeName.ROUTINE_SECTION,
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-01T00:00:00Z',
  tags: [],
  config: null,
  children: [
    {
      id: 201,
      parentId: 2,
      name: 'Major Scale Warm-up',
      description: 'Practice major scales for warm-up',
      resourceType: ResourceTypeName.FRETBOARD,
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
      tags: [],
      config: {
        id: 'fretboard-201',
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
      id: 202,
      parentId: 2,
      name: 'A Minor Exercise',
      description: 'A minor scale exercise',
      resourceType: ResourceTypeName.FRETBOARD,
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
      tags: [],
      config: {
        id: 'fretboard-202',
        type: ResourceTypeName.FRETBOARD,
        rootNote: 'A',
        scaleType: 'minor',
        displayType: 'scale',
        useNashville: false,
        frets: 12,
        fretWidth: 60
      } as any
    }
  ]
}

// Mock routine section contents (mapped from children)
const mockRoutineSectionContents: ResourceManifest[] = [
  {
    id: 201,
    parentId: 2,
    name: 'Major Scale Warm-up',
    description: 'Practice major scales for warm-up',
    resourceType: ResourceTypeName.FRETBOARD,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    tags: [],
    config: {
      id: 'fretboard-201',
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
    id: 202,
    parentId: 2,
    name: 'A Minor Exercise',
    description: 'A minor scale exercise',
    resourceType: ResourceTypeName.FRETBOARD,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    tags: [],
    config: {
      id: 'fretboard-202',
      type: ResourceTypeName.FRETBOARD,
      rootNote: 'A',
      scaleType: 'minor',
      displayType: 'scale',
      useNashville: false,
      frets: 12,
      fretWidth: 60
    } as any
  }
]

// Create a mock store with pre-loaded data
const createMockStore = () => {
  return configureStore({
    reducer: {
      routine: routineReducer as any,
      guitar: guitarReducer as any,
      auth: authReducer as any
    },
    preloadedState: {
      routine: {
        routines: {
          2: mockRoutineSection
        },
        routineList: [mockRoutineSection],
        routineContents: {
          2: mockRoutineSectionContents
        },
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
      auth: {
        isAuthenticated: true,
        user: {
          username: 'testuser@example.com',
          email: 'testuser@example.com',
          sub: 'test-user-123',
          user_name: 'Test User',
          first_name: 'Test',
          last_name: 'User'
        },
        loading: false,
        error: null,
        needsConfirmation: false,
        profileLoading: false,
        profileLoaded: true,
        avatarLoading: false,
        avatarLoaded: true,
        avatarUrl: null,
        needsProfileLoad: false,
        profileLoadTriggered: false
      }
    }
  })
}

// Create a mock store for empty routine section
const createEmptyRoutineSectionStore = () => {
  const emptyRoutineSection: ResourceManifest = {
    ...mockRoutineSection,
    id: 3,
    name: 'Empty Section',
    description: 'A section with no content',
    children: []
  }

  return configureStore({
    reducer: {
      routine: routineReducer as any,
      guitar: guitarReducer as any,
      auth: authReducer as any
    },
    preloadedState: {
      routine: {
        routines: {
          2: mockRoutineSection,
          3: emptyRoutineSection
        },
        routineList: [mockRoutineSection, emptyRoutineSection],
        routineContents: {
          2: mockRoutineSectionContents,
          3: []
        },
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
      auth: {
        isAuthenticated: true,
        user: {
          username: 'testuser@example.com',
          email: 'testuser@example.com',
          sub: 'test-user-123',
          user_name: 'Test User',
          first_name: 'Test',
          last_name: 'User'
        },
        loading: false,
        error: null,
        needsConfirmation: false,
        profileLoading: false,
        profileLoaded: true,
        avatarLoading: false,
        avatarLoaded: true,
        avatarUrl: null,
        needsProfileLoad: false,
        profileLoadTriggered: false
      }
    }
  })
}

// Create a mock store for loading state
const createLoadingStore = () => {
  // Create a minimal routine object for the loading state
  const loadingRoutineSection: ResourceManifest = {
    id: 999,
    parentId: 1,
    name: 'Loading Section',
    description: 'A section that is currently loading',
    resourceType: ResourceTypeName.ROUTINE_SECTION,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    tags: [],
    config: null,
    children: []
  }

  return configureStore({
    reducer: {
      routine: routineReducer as any,
      guitar: guitarReducer as any,
      auth: authReducer as any
    },
    preloadedState: {
      routine: {
        routines: {
          999: loadingRoutineSection
        },
        routineList: [loadingRoutineSection],
        routineContents: {
          999: []
        },
        editingContents: {},
        loading: true,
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
      auth: {
        isAuthenticated: true,
        user: {
          username: 'testuser@example.com',
          email: 'testuser@example.com',
          sub: 'test-user-123',
          user_name: 'Test User',
          first_name: 'Test',
          last_name: 'User'
        },
        loading: false,
        error: null,
        needsConfirmation: false,
        profileLoading: false,
        profileLoaded: true,
        avatarLoading: false,
        avatarLoaded: true,
        avatarUrl: null,
        needsProfileLoad: false,
        profileLoadTriggered: false
      }
    }
  })
}

// Create a mock store for error state
const createErrorStore = () => {
  return configureStore({
    reducer: {
      routine: routineReducer as any,
      guitar: guitarReducer as any,
      auth: authReducer as any
    },
    preloadedState: {
      routine: {
        routines: {},
        routineList: [],
        routineContents: {},
        editingContents: {},
        loading: false,
        error: 'Failed to load routine section',
        editingRoutineId: null,
        resourceTypes: { types: [] }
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
      auth: {
        isAuthenticated: true,
        user: {
          username: 'testuser@example.com',
          email: 'testuser@example.com',
          sub: 'test-user-123',
          user_name: 'Test User',
          first_name: 'Test',
          last_name: 'User'
        },
        loading: false,
        error: null,
        needsConfirmation: false,
        profileLoading: false,
        profileLoaded: true,
        avatarLoading: false,
        avatarLoaded: true,
        avatarUrl: null,
        needsProfileLoad: false,
        profileLoadTriggered: false
      }
    }
  })
}

const meta: Meta<typeof RoutineSectionWidget> = {
  title: 'Components/RoutineSectionWidget',
  component: RoutineSectionWidget,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'A routine section widget that loads a routine section resource and renders its widget children.'
      }
    }
  },
  decorators: [
    Story => {
      const store = createMockStore()
      return (
        <Provider store={store}>
          <ThemeProvider theme={defaultTheme}>
            <Box sx={{ height: '600px' }}>
              <Story />
            </Box>
          </ThemeProvider>
        </Provider>
      )
    }
  ],
  argTypes: {
    resourceId: {
      control: 'number',
      description: 'The resource id of the routine section to load'
    },
    isEditable: {
      control: 'boolean',
      description: 'Whether the widget is in edit mode'
    }
  }
}

export default meta

export const Default: Story = {
  args: {
    resourceId: 2,
    isEditable: false
  }
}

export const Editable: Story = {
  args: {
    resourceId: 2,
    isEditable: true
  }
}

export const EmptySection: Story = {
  args: {
    resourceId: 3,
    isEditable: false
  },
  decorators: [
    Story => {
      const store = createEmptyRoutineSectionStore()
      return (
        <Provider store={store}>
          <ThemeProvider theme={defaultTheme}>
            <Box sx={{ height: '600px' }}>
              <Story />
            </Box>
          </ThemeProvider>
        </Provider>
      )
    }
  ]
}

export const Loading: Story = {
  args: {
    resourceId: 999,
    isEditable: false
  },
  decorators: [
    Story => {
      const store = createLoadingStore()
      return (
        <Provider store={store}>
          <ThemeProvider theme={defaultTheme}>
            <Box sx={{ height: '600px' }}>
              <Story />
            </Box>
          </ThemeProvider>
        </Provider>
      )
    }
  ]
}

export const Error: Story = {
  args: {
    resourceId: 999,
    isEditable: false
  },
  decorators: [
    Story => {
      const store = createErrorStore()
      return (
        <Provider store={store}>
          <ThemeProvider theme={defaultTheme}>
            <Box sx={{ height: '600px' }}>
              <Story />
            </Box>
          </ThemeProvider>
        </Provider>
      )
    }
  ]
}
