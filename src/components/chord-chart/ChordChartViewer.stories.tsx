import React from 'react'
import type { Meta, StoryObj } from '@storybook/react'
import { Box } from '@mui/material'
import { ThemeProvider } from '@mui/material/styles'
import { defaultTheme } from 'themes'
import { ChordChartViewer, ChordChartItem } from './ChordChartViewer'

const meta: Meta<typeof ChordChartViewer> = {
  title: 'Components/ChordChartViewer',
  component: ChordChartViewer,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'A viewer component that displays multiple chord charts in a responsive grid layout.'
      }
    }
  },
  tags: ['autodocs'],
  decorators: [
    Story => (
      <ThemeProvider theme={defaultTheme}>
        <Box sx={{ p: 2 }}>
          <Story />
        </Box>
      </ThemeProvider>
    )
  ],
  argTypes: {
    spacing: {
      control: { type: 'number', min: 0, max: 4 },
      description: 'Spacing between chord charts'
    }
  }
}

export default meta
type Story = StoryObj<typeof ChordChartViewer>

// Sample chord data
const sampleChords: ChordChartItem[] = [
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
  },
  {
    id: 'e-minor',
    chord: {
      frets: [0, 2, 2, 0, 0, 0],
      fingers: [0, 1, 2, 0, 0, 0],
      barres: [],
      capo: false
    },
    name: 'Em'
  },
  {
    id: 'd-major',
    chord: {
      frets: [0, 0, 0, 2, 3, 2],
      fingers: [0, 0, 0, 1, 3, 2],
      barres: [],
      capo: false
    },
    name: 'D Major'
  }
]

export const BasicViewer: Story = {
  args: {
    chords: sampleChords.slice(0, 4),
    spacing: 2
  },
  parameters: {
    docs: {
      description: {
        story: 'Basic chord chart viewer with 4 chords in auto-fit grid layout.'
      }
    }
  }
}

export const FullViewer: Story = {
  args: {
    chords: sampleChords,
    spacing: 2
  },
  parameters: {
    docs: {
      description: {
        story: 'Full chord chart viewer with all 6 sample chords.'
      }
    }
  }
}

export const ResponsiveViewer: Story = {
  args: {
    chords: sampleChords,
    spacing: 3
  },
  parameters: {
    docs: {
      description: {
        story:
          'Chord chart viewer with responsive grid layout and larger spacing.'
      }
    }
  }
}

export const CompactViewer: Story = {
  args: {
    chords: sampleChords.slice(0, 3),
    spacing: 1
  },
  parameters: {
    docs: {
      description: {
        story:
          'Compact chord chart viewer with smaller spacing and chord sizes.'
      }
    }
  }
}

export const EmptyViewer: Story = {
  args: {
    chords: []
  },
  parameters: {
    docs: {
      description: {
        story: 'Empty chord chart viewer showing the no chords message.'
      }
    }
  }
}

export const SingleChord: Story = {
  args: {
    chords: [sampleChords[0]]
  },
  parameters: {
    docs: {
      description: {
        story: 'Single chord chart viewer for focused display.'
      }
    }
  }
}
