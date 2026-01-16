import React from 'react'
import type { Meta, StoryObj } from '@storybook/react'
import { Box, Typography } from '@mui/material'
import { ThemeProvider } from '@mui/material/styles'
import { defaultTheme } from 'themes'
import { WidgetContainer, WidgetItem } from './WidgetContainer'
import { ChordChartViewer } from '../chord-chart/ChordChartViewer'
import { RefactorFretboard } from '../../refactor/components/RefactorFretboard'
import {
  PitchClass,
  PatternKind,
  Tonality,
  ScaleType,
  Mode,
  type Degree
} from '@fretstop/types'

// Mock widgets for stories
const mockFretboardWidget: WidgetItem = {
  id: 'fretboard-1',
  resourceType: 'fretboard',
  title: 'C Major Scale',
  subtitle: 'Interactive fretboard',
  content: (
    <Box sx={{ width: '100%', maxWidth: '800px', overflow: 'hidden' }}>
      <RefactorFretboard
        id='story-fretboard'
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
            [PitchClass.C, { degree: 1 as Degree, alteration: 0 }],
            [PitchClass.D, { degree: 2 as Degree, alteration: 0 }],
            [PitchClass.E, { degree: 3 as Degree, alteration: 0 }],
            [PitchClass.F, { degree: 4 as Degree, alteration: 0 }],
            [PitchClass.G, { degree: 5 as Degree, alteration: 0 }],
            [PitchClass.A, { degree: 6 as Degree, alteration: 0 }],
            [PitchClass.B, { degree: 7 as Degree, alteration: 0 }]
          ])
        }}
        onGeometryChange={geometryId =>
          console.log('Geometry changed:', geometryId)
        }
      />
    </Box>
  )
}

const mockVideoWidget: WidgetItem = {
  id: 'video-1',
  resourceType: 'video',
  title: 'Guitar Lesson',
  subtitle: 'Basic chords tutorial',
  content: (
    <Box
      sx={{
        height: 200,
        bgcolor: '#f5f5f5',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 1
      }}
    >
      <Typography variant='h6' color='text.secondary'>
        🎥 Video Player
      </Typography>
    </Box>
  )
}

const mockAudioWidget: WidgetItem = {
  id: 'audio-1',
  resourceType: 'audio',
  title: 'Backing Track',
  subtitle: 'Blues in A',
  content: (
    <Box
      sx={{
        height: 200,
        bgcolor: '#f5f5f5',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 1
      }}
    >
      <Typography variant='h6' color='text.secondary'>
        🔊 Audio Player
      </Typography>
    </Box>
  )
}

const mockTabWidget: WidgetItem = {
  id: 'tab-1',
  resourceType: 'tab',
  title: 'Stairway to Heaven',
  subtitle: 'Guitar tablature',
  content: (
    <Box
      sx={{
        height: 200,
        bgcolor: '#f5f5f5',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 1
      }}
    >
      <Typography variant='h6' color='text.secondary'>
        📝 Tablature
      </Typography>
    </Box>
  )
}

const mockChordChartViewerWidget: WidgetItem = {
  id: 'chord-viewer-1',
  resourceType: 'chord_chart',
  title: 'Basic Open Chords',
  subtitle: 'Essential guitar chords',
  content: (
    <ChordChartViewer
      chords={[
        {
          id: 'c-major',
          chord: {
            frets: [0, 3, 2, 0, 1, 0],
            fingers: [0, 3, 2, 0, 1, 0],
            barres: [],
            capo: false
          },
          name: 'C Major'
        },
        {
          id: 'f-major',
          chord: {
            frets: [1, 3, 3, 2, 1, 1],
            fingers: [1, 3, 4, 2, 1, 1],
            barres: [1],
            capo: false
          },
          name: 'F Major'
        },
        {
          id: 'g-major',
          chord: {
            frets: [3, 2, 0, 0, 0, 3],
            fingers: [2, 1, 0, 0, 0, 3],
            barres: [],
            capo: false
          },
          name: 'G Major'
        },
        {
          id: 'a-minor',
          chord: {
            frets: [0, 0, 2, 2, 1, 0],
            fingers: [0, 0, 2, 3, 1, 0],
            barres: [],
            capo: false
          },
          name: 'Am'
        }
      ]}
      spacing={1}
    />
  )
}

const meta: Meta<typeof WidgetContainer> = {
  title: 'Components/Widgets/WidgetContainer',
  component: WidgetContainer,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: `
The WidgetContainer is a generic wrapper for resource-driven widgets that provides:

**Features:**
- Grid layout with optional drag and drop reordering
- Individual widget containers with configure/delete buttons
- Configurable column layout and widget sizing
- Responsive design that adapts to different screen sizes

**Widget Types Supported:**
- fretboard: Interactive guitar fretboards
- video: Video players
- audio: Audio players
- pdf: PDF viewers
- tab: Guitar tablature
- chord_chart: Interactive chord charts

**Usage:**
\`\`\`tsx
<WidgetContainer
  widgets={[
    {
      id: '1',
      resourceType: 'fretboard',
      title: 'C Major Scale',
      content: <Fretboard id="1" />
    }
  ]}
  enableDragDrop={true}
  onDeleteWidget={(id) => console.log('Delete', id)}
  onConfigureWidget={(id) => console.log('Configure', id)}
/>
\`\`\`
        `
      }
    }
  },
  decorators: [
    Story => (
      <ThemeProvider theme={defaultTheme}>
        <Story />
      </ThemeProvider>
    )
  ]
}

export default meta
type Story = StoryObj<typeof WidgetContainer>

export const SingleWidget: Story = {
  args: {
    widgets: [mockFretboardWidget],
    enableDragDrop: false,
    onDeleteWidget: id => console.log('Delete widget:', id),
    onConfigureWidget: id => console.log('Configure widget:', id)
  },
  parameters: {
    docs: {
      description: {
        story: 'Shows a single widget without drag and drop functionality.'
      }
    }
  }
}

export const MultipleWidgets: Story = {
  args: {
    widgets: [mockFretboardWidget, mockVideoWidget, mockAudioWidget],
    enableDragDrop: false,
    onDeleteWidget: id => console.log('Delete widget:', id),
    onConfigureWidget: id => console.log('Configure widget:', id)
  }
}

export const WithDragDrop: Story = {
  args: {
    widgets: [
      mockFretboardWidget,
      mockVideoWidget,
      mockAudioWidget,
      mockTabWidget,
      mockChordChartViewerWidget
    ],
    enableDragDrop: true,
    onDeleteWidget: id => console.log('Delete widget:', id),
    onConfigureWidget: id => console.log('Configure widget:', id),
    onReorderWidgets: widgets =>
      console.log(
        'Reordered widgets:',
        widgets.map(w => w.id)
      )
  }
}

export const CustomLayout: Story = {
  args: {
    widgets: [mockFretboardWidget, mockChordChartViewerWidget],
    enableDragDrop: true,
    columns: 2,
    minWidgetWidth: 400,
    maxWidgetWidth: 600,
    onDeleteWidget: id => console.log('Delete widget:', id),
    onConfigureWidget: id => console.log('Configure widget:', id),
    onReorderWidgets: widgets =>
      console.log(
        'Reordered widgets:',
        widgets.map(w => w.id)
      )
  }
}

export const Empty: Story = {
  args: {
    widgets: [],
    enableDragDrop: false
  }
}

export const InteractiveDemo: Story = {
  render: args => {
    const [widgets, setWidgets] = React.useState(args.widgets || [])

    const handleAddWidget = (type: string) => {
      const newWidget: WidgetItem = {
        id: `${type}-${Date.now()}`,
        resourceType: type,
        title: `${type.charAt(0).toUpperCase() + type.slice(1)} Widget`,
        content: (
          <Box
            sx={{
              height: 200,
              bgcolor: '#f5f5f5',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: 1
            }}
          >
            <Typography variant='h6' color='text.secondary'>
              {type === 'fretboard'
                ? '🎸'
                : type === 'video'
                  ? '🎥'
                  : type === 'audio'
                    ? '🔊'
                    : type === 'tab'
                      ? '📝'
                      : '📄'}{' '}
              {type.charAt(0).toUpperCase() + type.slice(1)}
            </Typography>
          </Box>
        )
      }
      setWidgets([...widgets, newWidget])
    }

    return (
      <Box>
        {/* Add widget buttons for demo */}
        <Box sx={{ mb: 4, display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <button onClick={() => handleAddWidget('fretboard')}>
            Add Fretboard
          </button>
          <button onClick={() => handleAddWidget('video')}>Add Video</button>
          <button onClick={() => handleAddWidget('audio')}>Add Audio</button>
          <button onClick={() => handleAddWidget('tab')}>Add Tab</button>
        </Box>

        <WidgetContainer
          {...args}
          widgets={widgets}
          onDeleteWidget={id => {
            setWidgets(widgets.filter(w => w.id !== id))
            console.log('Delete widget:', id)
          }}
          onConfigureWidget={id => console.log('Configure widget:', id)}
          onReorderWidgets={setWidgets}
        />
      </Box>
    )
  },
  args: {
    enableDragDrop: true
  },
  parameters: {
    docs: {
      description: {
        story:
          'Interactive demo allowing you to add, delete, and reorder widgets dynamically.'
      }
    }
  }
}
