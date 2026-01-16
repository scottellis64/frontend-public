import type { Meta, StoryObj } from '@storybook/react'
import { fn } from '@storybook/test'
import { ThemeProvider, Box } from '@mui/material'
import { Provider } from 'react-redux'
import { configureStore } from '@reduxjs/toolkit'
import { defaultTheme } from 'themes'
import { RoutineWidget } from './RoutineWidget'
import { authReducer, guitarReducer, routineReducer } from 'store'
import { ResourceManifest, ResourceTypeName, LayoutType } from '@fretstop/types'

type Story = StoryObj<typeof RoutineWidget>

// Mock routine data with sections
const mockRoutine: ResourceManifest = {
  id: 1,
  parentId: null,
  name: 'Daily Practice Routine',
  description: 'A comprehensive daily practice routine for guitar',
  resourceType: ResourceTypeName.ROUTINE,
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-01T00:00:00Z',
  tags: [],
  config: {
    id: 'routine-1',
    type: ResourceTypeName.ROUTINE,
    layoutType: LayoutType.STACKED,
    defaultSectionId: 2,
    children: []
  } as any,
  children: [
    {
      id: 2,
      parentId: 1,
      name: 'Warm-up Section',
      description: 'A warm-up section for daily practice',
      resourceType: ResourceTypeName.ROUTINE_SECTION,
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
      tags: [],
      config: null,
      children: []
    },
    {
      id: 3,
      parentId: 1,
      name: 'Technique Section',
      description: 'Technique building exercises',
      resourceType: ResourceTypeName.ROUTINE_SECTION,
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
      tags: [],
      config: null,
      children: []
    },
    {
      id: 4,
      parentId: 1,
      name: 'Repertoire Section',
      description: 'Song learning and practice',
      resourceType: ResourceTypeName.ROUTINE_SECTION,
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
      tags: [],
      config: null,
      children: []
    },
    {
      id: 101,
      parentId: 1,
      name: 'Major Scale Practice',
      description: 'Practice major scales on the fretboard',
      resourceType: ResourceTypeName.FRETBOARD,
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
      tags: [],
      config: {
        id: 'fretboard-101',
        type: ResourceTypeName.FRETBOARD,
        rootNote: 'C',
        scaleType: 'major',
        displayType: 'scale',
        useNashville: false,
        frets: 12,
        fretWidth: 60
      }
    },
    {
      id: 102,
      parentId: 1,
      name: 'Minor Pentatonic Exercise',
      description: 'Practice minor pentatonic scales',
      resourceType: ResourceTypeName.FRETBOARD,
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
      tags: [],
      config: {
        id: 'fretboard-102',
        type: ResourceTypeName.FRETBOARD,
        rootNote: 'A',
        scaleType: 'pentatonic',
        displayType: 'scale',
        useNashville: false,
        frets: 12,
        fretWidth: 60
      }
    }
  ]
}

// Mock routine contents (mapped from children)
const mockRoutineContents: ResourceManifest[] = [
  {
    id: 101,
    parentId: 1,
    name: 'Major Scale Practice',
    description: 'Practice major scales on the fretboard',
    resourceType: ResourceTypeName.FRETBOARD,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    tags: [],
    config: {
      id: 'fretboard-101',
      type: ResourceTypeName.FRETBOARD,
      rootNote: 'C',
      scaleType: 'major',
      displayType: 'scale',
      useNashville: false,
      frets: 12,
      fretWidth: 60
    }
  },
  {
    id: 102,
    parentId: 1,
    name: 'Minor Pentatonic Exercise',
    description: 'Practice minor pentatonic scales',
    resourceType: ResourceTypeName.FRETBOARD,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    tags: [],
    config: {
      id: 'fretboard-102',
      type: ResourceTypeName.FRETBOARD,
      rootNote: 'A',
      scaleType: 'pentatonic',
      displayType: 'scale',
      useNashville: false,
      frets: 12,
      fretWidth: 60
    }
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
          1: mockRoutine
        },
        routineList: [mockRoutine],
        routineContents: {
          1: mockRoutineContents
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

// Create a mock store for empty routine
const createEmptyRoutineStore = () => {
  const emptyRoutine: ResourceManifest = {
    ...mockRoutine,
    id: 2,
    name: 'Empty Routine',
    description: 'A routine with no content',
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
          1: mockRoutine,
          2: emptyRoutine
        },
        routineList: [mockRoutine, emptyRoutine],
        routineContents: {
          1: mockRoutineContents,
          2: []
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

const meta: Meta<typeof RoutineWidget> = {
  title: 'Components/RoutineWidget',
  component: RoutineWidget,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'A practice routine widget that loads a routine resource and renders its fretboard children with a collapsible sidebar for navigation.'
      }
    }
  },
  decorators: [
    Story => {
      const store = createMockStore()
      return (
        <Provider store={store}>
          <ThemeProvider theme={defaultTheme}>
            <Box sx={{ height: '800px', width: '100%' }}>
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
      description: 'The resource id of the routine to load'
    },
    isEditable: {
      control: 'boolean',
      description: 'Whether the widget is in edit mode'
    },
    onEditWidget: { action: 'onEditWidget' },
    onSectionSelect: { action: 'onSectionSelect' }
  }
}

export default meta

export const Default: Story = {
  args: {
    resourceId: 1,
    isEditable: false,
    onEditWidget: fn(),
    onSectionSelect: fn()
  }
}

export const Editable: Story = {
  args: {
    resourceId: 1,
    isEditable: true,
    onEditWidget: fn(),
    onSectionSelect: fn()
  }
}

export const EmptyRoutine: Story = {
  args: {
    resourceId: 2,
    isEditable: false,
    onEditWidget: fn(),
    onSectionSelect: fn()
  },
  decorators: [
    Story => {
      const store = createEmptyRoutineStore()
      return (
        <Provider store={store}>
          <ThemeProvider theme={defaultTheme}>
            <Box sx={{ height: '800px', width: '100%' }}>
              <Story />
            </Box>
          </ThemeProvider>
        </Provider>
      )
    }
  ]
}

export const LessonLayout: Story = {
  args: {
    resourceId: 1,
    isEditable: true
  },
  parameters: {
    mockData: [
      {
        url: 'https://*/api/routines/1',
        method: 'GET',
        status: 200,
        response: {
          id: 1,
          name: 'Guitar Lesson Routine',
          description: 'A lesson-style routine with split layout',
          resource_type_id: 1,
          parent_id: null,
          s3_key: null,
          config: {
            container: {
              title: 'Guitar Lesson Routine',
              description: 'A lesson-style routine with split layout'
            },
            config: {
              type: 'routine',
              layoutType: 'lesson_layout',
              defaultSectionId: 101,
              children: []
            }
          },
          tags: ['lesson', 'split-layout'],
          created_at: '2024-01-01T00:00:00Z',
          updated_at: '2024-01-01T00:00:00Z',
          children: [
            {
              id: 101,
              parent_id: 1,
              name: 'Introduction',
              description: 'Basic lesson introduction',
              resource_type_id: 8, // routine_section
              s3_key: null,
              config: {
                container: {
                  title: 'Introduction',
                  description: 'Basic lesson introduction'
                },
                config: {
                  type: 'routine_section',
                  children: []
                }
              },
              tags: [],
              created_at: '2024-01-01T00:00:00Z',
              updated_at: '2024-01-01T00:00:00Z',
              children: [
                {
                  id: 201,
                  parent_id: 101,
                  name: 'Intro Video',
                  description: 'Welcome video',
                  resource_type_id: 7, // widget
                  s3_key: null,
                  config: {
                    container: {
                      title: 'Intro Video',
                      description: 'Welcome video'
                    },
                    config: {
                      type: 'video',
                      url: 'https://example.com/video.mp4'
                    }
                  },
                  tags: [],
                  created_at: '2024-01-01T00:00:00Z',
                  updated_at: '2024-01-01T00:00:00Z'
                }
              ]
            },
            {
              id: 102,
              parent_id: 1,
              name: 'Practice Exercises',
              description: 'Hands-on practice section',
              resource_type_id: 8, // routine_section
              s3_key: null,
              config: {
                container: {
                  title: 'Practice Exercises',
                  description: 'Hands-on practice section'
                },
                config: {
                  type: 'routine_section',
                  children: []
                }
              },
              tags: [],
              created_at: '2024-01-01T00:00:00Z',
              updated_at: '2024-01-01T00:00:00Z',
              children: [
                {
                  id: 202,
                  parent_id: 102,
                  name: 'Practice Fretboard',
                  description: 'Interactive practice fretboard',
                  resource_type_id: 7, // widget
                  s3_key: null,
                  config: {
                    container: {
                      title: 'Practice Fretboard',
                      description: 'Interactive practice fretboard'
                    },
                    config: {
                      type: 'fretboard',
                      rootNote: 'C',
                      scaleType: 'major',
                      displayType: 'scale'
                    }
                  },
                  tags: [],
                  created_at: '2024-01-01T00:00:00Z',
                  updated_at: '2024-01-01T00:00:00Z'
                }
              ]
            },
            // Routine-level widgets (reference materials)
            {
              id: 301,
              parent_id: 1,
              name: 'Scale Reference',
              description: 'Quick reference for scales',
              resource_type_id: 7, // widget
              s3_key: null,
              config: {
                container: {
                  title: 'Scale Reference',
                  description: 'Quick reference for scales'
                },
                config: {
                  type: 'fretboard',
                  rootNote: 'G',
                  scaleType: 'major',
                  displayType: 'scale'
                }
              },
              tags: ['reference'],
              created_at: '2024-01-01T00:00:00Z',
              updated_at: '2024-01-01T00:00:00Z'
            },
            {
              id: 302,
              parent_id: 1,
              name: 'Backing Track',
              description: 'Practice backing track',
              resource_type_id: 7, // widget
              s3_key: null,
              config: {
                container: {
                  title: 'Backing Track',
                  description: 'Practice backing track'
                },
                config: {
                  type: 'audio',
                  url: 'https://example.com/backing-track.mp3'
                }
              },
              tags: ['reference'],
              created_at: '2024-01-01T00:00:00Z',
              updated_at: '2024-01-01T00:00:00Z'
            }
          ]
        }
      }
    ]
  }
}

export const EmptyLessonLayout: Story = {
  args: {
    resourceId: 1,
    isEditable: true
  },
  parameters: {
    mockData: [
      {
        url: 'https://*/api/routines/1',
        method: 'GET',
        status: 200,
        response: {
          id: 1,
          name: 'Empty Guitar Lesson',
          description: 'A lesson-style routine with no content yet',
          resource_type_id: 1,
          parent_id: null,
          s3_key: null,
          config: {
            container: {
              title: 'Empty Guitar Lesson',
              description: 'A lesson-style routine with no content yet'
            },
            config: {
              type: 'routine',
              layoutType: 'lesson_layout',
              defaultSectionId: 101,
              children: []
            }
          },
          tags: ['lesson', 'empty'],
          created_at: '2024-01-01T00:00:00Z',
          updated_at: '2024-01-01T00:00:00Z',
          children: [
            {
              id: 101,
              parent_id: 1,
              name: 'Getting Started',
              description: 'Empty section to begin with',
              resource_type_id: 8, // routine_section
              s3_key: null,
              config: {
                container: {
                  title: 'Getting Started',
                  description: 'Empty section to begin with'
                },
                config: {
                  type: 'routine_section',
                  children: []
                }
              },
              tags: [],
              created_at: '2024-01-01T00:00:00Z',
              updated_at: '2024-01-01T00:00:00Z',
              children: [] // No content in the section
            }
            // No routine-level widgets
          ]
        }
      }
    ]
  }
}
