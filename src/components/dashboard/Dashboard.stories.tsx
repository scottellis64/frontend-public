import type { Meta, StoryObj } from '@storybook/react'
import { BrowserRouter } from 'react-router-dom'
import { ThemeProvider, Box, Typography, IconButton } from '@mui/material'
import { useState } from 'react'
import { defaultTheme } from 'themes'
import { Dashboard } from './Dashboard'
import { DashboardToolbarActionsPure } from './DashboardToolbarActionsPure'
import { RefactorFretboard } from '../../refactor/components/RefactorFretboard'
import { AddContentDropdown } from 'components'
import CloseIcon from '@mui/icons-material/Close'
import {
  PitchClass,
  PatternKind,
  Tonality,
  ScaleType,
  Mode,
  type Degree
} from '@fretstop/types'

const meta: Meta<typeof Dashboard> = {
  title: 'Components/Dashboard',
  component: Dashboard,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'A pure dashboard layout component with navigation and responsive design. Use DashboardRedux for Redux-connected version.'
      }
    }
  },
  decorators: [
    Story => (
      <BrowserRouter>
        <ThemeProvider theme={defaultTheme}>
          <Story />
        </ThemeProvider>
      </BrowserRouter>
    )
  ]
}

export default meta
type Story = StoryObj<typeof Dashboard>

// Mock user data
const mockUser = {
  id: 1,
  email: 'user@example.com',
  user_name: 'johndoe',
  first_name: 'John',
  avatar: null
}

const mockProfile = {
  id: 1,
  user_id: 1,
  bio: 'Guitar enthusiast',
  display_name: 'John Doe'
}

const mockLocation = {
  pathname: '/routines'
}

const mockRoutineLocation = {
  pathname: '/routines/1'
}

// Mock routine data
const mockRoutineData = {
  1: {
    id: 1,
    name: 'Blues Practice Routine',
    description: 'A comprehensive blues practice routine',
    children: []
  }
}

export const Default: Story = {
  args: {
    children: (
      <Box sx={{ p: 4 }}>
        <Typography variant='h4' gutterBottom>
          Welcome to FretStop
        </Typography>
        <Typography variant='body1'>
          This is the main content area of the dashboard.
        </Typography>
      </Box>
    ),
    location: mockLocation,
    isMobile: false,
    userWithAvatar: mockUser,
    currentProfile: mockProfile,
    navigate: (path: string) => console.log('Navigate to:', path),
    onProfileEdit: () => console.log('Profile edit clicked'),
    onSignOut: async () => console.log('Sign out clicked'),
    onProfileSave: async (profile: any) =>
      console.log('Profile saved:', profile)
  }
}

export const Mobile: Story = {
  args: {
    ...Default.args,
    isMobile: true
  }
}

export const RoutineEmptyState: Story = {
  render: args => {
    const [contentItems, setContentItems] = useState<
      Array<{ id: string; type: string }>
    >([])

    const handleAddContent = (type: string) => {
      const newItem = {
        id: `${type}-${Date.now()}`,
        type
      }
      setContentItems([...contentItems, newItem])
    }

    const handleRemoveContent = (id: string) => {
      setContentItems(contentItems.filter(item => item.id !== id))
    }

    const handleAddContentFromToolbar = (option: any) => {
      console.log('Add content from toolbar:', option)
      // Map the option to a content type
      if (option.type === 'content' && option.contentType) {
        handleAddContent(option.contentType)
      } else if (option.type === 'section') {
        console.log('Add section requested')
      }
    }

    // Create a Dashboard with mock toolbar that doesn't need Redux
    const DashboardWithContent = (props: any) => {
      const hasContent = contentItems.length > 0

      // Get the children - either render function or element
      const childrenContent =
        typeof props.children === 'function'
          ? props.children(handleAddContent)
          : props.children

      // Create custom Dashboard with toolbar override
      const CustomDashboard = () => {
        return (
          <Box sx={{ display: 'flex' }}>
            {/* AppBar with custom toolbar */}
            <Box
              component='nav'
              sx={{
                width: { md: 220 },
                flexShrink: { md: 0 },
                '& .MuiDrawer-paper': {
                  boxSizing: 'border-box',
                  width: 220
                }
              }}
            >
              {/* Simplified sidebar for story */}
              <Box
                sx={{ p: 2, borderRight: '1px solid #e0e0e0', height: '100vh' }}
              >
                <Typography variant='h6' sx={{ mb: 2, fontWeight: 600 }}>
                  FretStop
                </Typography>
                <Typography variant='body2' color='text.secondary'>
                  Practice Routines
                </Typography>
              </Box>
            </Box>

            {/* Main content with custom toolbar */}
            <Box sx={{ flex: 1 }}>
              {/* Custom AppBar */}
              <Box
                sx={{
                  bgcolor: 'primary.main',
                  color: 'primary.contrastText',
                  p: 2,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between'
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  {/* Use Pure toolbar with mock data */}
                  <DashboardToolbarActionsPure
                    location={mockRoutineLocation}
                    navigate={path => console.log('Navigate to:', path)}
                    showOnlyBreadcrumbs={true}
                    routineData={mockRoutineData}
                    routineList={[mockRoutineData[1]]}
                    audioResources={[]}
                    onAddContent={handleAddContentFromToolbar}
                  />
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  {/* Actions - Wrap AddContentDropdown to override button styles */}
                  <Box
                    sx={{
                      '& .MuiButton-root': {
                        color: 'white',
                        borderColor: 'white',
                        backgroundColor: 'transparent',
                        '&:hover': {
                          borderColor: 'white',
                          backgroundColor: 'rgba(255, 255, 255, 0.1)'
                        }
                      }
                    }}
                  >
                    <AddContentDropdown
                      onSelect={handleAddContentFromToolbar}
                      disabled={false}
                      variant='outlined'
                      size='small'
                    />
                  </Box>
                  {/* User menu placeholder */}
                  <Box
                    sx={{
                      width: 32,
                      height: 32,
                      borderRadius: '50%',
                      bgcolor: 'primary.light',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    JD
                  </Box>
                </Box>
              </Box>

              {/* Content area */}
              <Box sx={{ p: 3, mt: 2 }}>
                {hasContent ? (
                  <Box sx={{ p: 2 }}>
                    {contentItems.map(item => (
                      <Box
                        key={item.id}
                        sx={{
                          mb: 2,
                          p: 2,
                          border: '1px solid #e0e0e0',
                          borderRadius: 1,
                          position: 'relative'
                        }}
                      >
                        <IconButton
                          size='small'
                          onClick={() => handleRemoveContent(item.id)}
                          sx={{
                            position: 'absolute',
                            top: 8,
                            right: 8
                          }}
                        >
                          <CloseIcon fontSize='small' />
                        </IconButton>
                        {item.type === 'fretboard' && (
                          <Box>
                            <Typography variant='h6' gutterBottom>
                              C Major Scale
                            </Typography>
                            <Box
                              sx={{
                                width: '100%',
                                maxWidth: '800px',
                                overflow: 'hidden'
                              }}
                            >
                              <RefactorFretboard
                                id={item.id}
                                height={200}
                                fretWidth={2}
                                guitarNutWidth={10}
                                rootPitchClass={PitchClass.C}
                                useNashville={false}
                                showFretNumbers={true}
                                patternKind={PatternKind.SCALE}
                                tonality={Tonality.MAJOR}
                                scaleType={ScaleType.DIATONIC}
                                mode={Mode.IONIAN}
                                modeEnabled={false}
                                orientation='horizontal'
                                handedness='right'
                                geometry={null}
                                scaleDefinition={{
                                  name: 'Major',
                                  activeDegrees: [
                                    { degree: 1 as Degree, alteration: 0 },
                                    { degree: 2 as Degree, alteration: 0 },
                                    { degree: 3 as Degree, alteration: 0 },
                                    { degree: 4 as Degree, alteration: 0 },
                                    { degree: 5 as Degree, alteration: 0 },
                                    { degree: 6 as Degree, alteration: 0 },
                                    { degree: 7 as Degree, alteration: 0 }
                                  ],
                                  pitchToDegree: new Map<
                                    PitchClass,
                                    { degree: Degree; alteration: number }
                                  >([
                                    [
                                      PitchClass.C,
                                      { degree: 1 as Degree, alteration: 0 }
                                    ],
                                    [
                                      PitchClass.D,
                                      { degree: 2 as Degree, alteration: 0 }
                                    ],
                                    [
                                      PitchClass.E,
                                      { degree: 3 as Degree, alteration: 0 }
                                    ],
                                    [
                                      PitchClass.F,
                                      { degree: 4 as Degree, alteration: 0 }
                                    ],
                                    [
                                      PitchClass.G,
                                      { degree: 5 as Degree, alteration: 0 }
                                    ],
                                    [
                                      PitchClass.A,
                                      { degree: 6 as Degree, alteration: 0 }
                                    ],
                                    [
                                      PitchClass.B,
                                      { degree: 7 as Degree, alteration: 0 }
                                    ]
                                  ])
                                }}
                                onGeometryChange={geometryId =>
                                  console.log('Geometry changed:', geometryId)
                                }
                              />
                            </Box>
                          </Box>
                        )}
                        {item.type === 'video' && (
                          <Box
                            sx={{
                              textAlign: 'center',
                              p: 4,
                              bgcolor: '#f5f5f5',
                              borderRadius: 1
                            }}
                          >
                            <Typography variant='h6' color='text.secondary'>
                              🎥 Video Player
                            </Typography>
                            <Typography variant='body2' color='text.secondary'>
                              Video content would be rendered here
                            </Typography>
                          </Box>
                        )}
                        {item.type === 'audio' && (
                          <Box
                            sx={{
                              textAlign: 'center',
                              p: 4,
                              bgcolor: '#f5f5f5',
                              borderRadius: 1
                            }}
                          >
                            <Typography variant='h6' color='text.secondary'>
                              🔊 Audio Player
                            </Typography>
                            <Typography variant='body2' color='text.secondary'>
                              Audio content would be rendered here
                            </Typography>
                          </Box>
                        )}
                        {item.type === 'tab' && (
                          <Box
                            sx={{
                              textAlign: 'center',
                              p: 4,
                              bgcolor: '#f5f5f5',
                              borderRadius: 1
                            }}
                          >
                            <Typography variant='h6' color='text.secondary'>
                              📝 Tablature
                            </Typography>
                            <Typography variant='body2' color='text.secondary'>
                              Tab content would be rendered here
                            </Typography>
                          </Box>
                        )}
                      </Box>
                    ))}
                  </Box>
                ) : (
                  childrenContent
                )}
              </Box>
            </Box>
          </Box>
        )
      }

      return <CustomDashboard />
    }

    return <DashboardWithContent {...args} />
  },
  args: {
    children: ((handleAddContent: (type: string) => void) => (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '400px',
          p: 4,
          textAlign: 'center',
          border: '2px dashed #ddd',
          borderRadius: 2,
          backgroundColor: '#fafafa',
          mx: 'auto',
          maxWidth: '600px',
          mt: 4
        }}
      >
        <Typography variant='h6' color='text.secondary' gutterBottom>
          No Content Yet
        </Typography>
        <Typography variant='body2' color='text.secondary' sx={{ mb: 3 }}>
          This routine doesn't have any content yet. Add some practice materials
          to get started.
        </Typography>
        <Box
          sx={{
            display: 'flex',
            gap: 2,
            flexWrap: 'wrap',
            justifyContent: 'center'
          }}
        >
          <Box
            sx={{
              p: 2,
              border: '1px solid #e0e0e0',
              borderRadius: 1,
              cursor: 'pointer',
              '&:hover': { backgroundColor: '#f5f5f5' },
              minWidth: 120,
              textAlign: 'center'
            }}
            onClick={() => handleAddContent('fretboard')}
          >
            <Typography variant='body2' fontWeight={600}>
              🎸 Fretboard
            </Typography>
            <Typography variant='caption' color='text.secondary'>
              Add scales or chords
            </Typography>
          </Box>
          <Box
            sx={{
              p: 2,
              border: '1px solid #e0e0e0',
              borderRadius: 1,
              cursor: 'pointer',
              '&:hover': { backgroundColor: '#f5f5f5' },
              minWidth: 120,
              textAlign: 'center'
            }}
            onClick={() => handleAddContent('video')}
          >
            <Typography variant='body2' fontWeight={600}>
              🎥 Video
            </Typography>
            <Typography variant='caption' color='text.secondary'>
              Add video lesson
            </Typography>
          </Box>
          <Box
            sx={{
              p: 2,
              border: '1px solid #e0e0e0',
              borderRadius: 1,
              cursor: 'pointer',
              '&:hover': { backgroundColor: '#f5f5f5' },
              minWidth: 120,
              textAlign: 'center'
            }}
            onClick={() => handleAddContent('audio')}
          >
            <Typography variant='body2' fontWeight={600}>
              🔊 Audio
            </Typography>
            <Typography variant='caption' color='text.secondary'>
              Add backing track
            </Typography>
          </Box>
          <Box
            sx={{
              p: 2,
              border: '1px solid #e0e0e0',
              borderRadius: 1,
              cursor: 'pointer',
              '&:hover': { backgroundColor: '#f5f5f5' },
              minWidth: 120,
              textAlign: 'center'
            }}
            onClick={() => handleAddContent('tab')}
          >
            <Typography variant='body2' fontWeight={600}>
              📝 Tab
            </Typography>
            <Typography variant='caption' color='text.secondary'>
              Add tablature
            </Typography>
          </Box>
        </Box>
      </Box>
    )) as any,
    location: mockRoutineLocation,
    isMobile: false,
    userWithAvatar: mockUser,
    currentProfile: mockProfile,
    navigate: (path: string) => console.log('Navigate to:', path),
    onProfileEdit: () => console.log('Profile edit clicked'),
    onSignOut: async () => console.log('Sign out clicked'),
    onProfileSave: async (profile: any) =>
      console.log('Profile saved:', profile)
  },
  parameters: {
    docs: {
      description: {
        story:
          'Shows the dashboard with a routine that has no content yet. Displays options to add different types of content like fretboards, videos, audio, and tabs. The toolbar shows breadcrumbs for the routine navigation and an "Add Content" button. Click the content type cards or use the Add Content button in the header to add items. Uses the pure RefactorFretboard component for easy mocking.'
      }
    }
  }
}
