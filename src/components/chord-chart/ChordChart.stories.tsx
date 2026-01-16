import type { Meta, StoryObj } from '@storybook/react'
import { ThemeProvider } from '@mui/material'
import { defaultTheme } from 'themes'
import { ChordChart, ChordChartProps, convertChordsDbPosition, getChordName } from '.'
import React from 'react'

const meta: Meta<typeof ChordChart> = {
  title: 'Components/ChordChart',
  component: ChordChart,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'A chord chart component that displays guitar or ukulele chord diagrams using SVG.'
      }
    }
  },
  tags: ['autodocs'],
  decorators: [
    Story => (
      <ThemeProvider theme={defaultTheme}>
        <div
          style={{
            padding: '1rem',
            borderRadius: '8px'
          }}
        >
          <Story />
        </div>
      </ThemeProvider>
    )
  ],
  argTypes: {
    lite: {
      control: 'boolean',
      description: 'Whether to use a lite/simplified version of the chord diagram'
    },
    height: {
      control: { type: 'number', min: 50, max: 300 },
      description: 'Height of the chord diagram in pixels'
    },
    width: {
      control: { type: 'number', min: 50, max: 200 },
      description: 'Width of the chord diagram in pixels'
    },
    name: {
      control: 'text',
      description: 'Name/label of the chord'
    }
  }
}

export default meta
type Story = StoryObj<typeof ChordChart>

export const GuitarCMajor: Story = {
  args: {
    chord: {
      frets: [0, 3, 2, 0, 1, 0],
      fingers: [0, 3, 2, 0, 1, 0],
      barres: [],
      capo: false
    },
    name: 'C Major',
    lite: false,
    height: 150,
    width: 120
  },
  parameters: {
    docs: {
      description: {
        story: 'A simple C Major chord on guitar.'
      }
    }
  }
}

export const GuitarFBarre: Story = {
  args: {
    chord: {
      frets: [1, 3, 3, 2, 1, 1],
      fingers: [1, 3, 4, 2, 1, 1],
      barres: [1],
      capo: false
    },
    name: 'F Major',
    lite: false,
    height: 150,
    width: 120
  }
}

export const GuitarDMinor: Story = {
  args: {
    chord: {
      frets: [0, 0, 0, 2, 3, 1],
      fingers: [0, 0, 0, 2, 3, 1],
      barres: [],
      capo: false
    },
    name: 'Dm',
    lite: false,
    height: 150,
    width: 120
  }
}

export const UkuleleG: Story = {
  args: {
    chord: {
      frets: [0, 2, 3, 2],
      fingers: [0, 2, 3, 2],
      barres: [],
      capo: false
    },
    name: 'G',
    instrument: 'ukulele',
    lite: false,
    height: 120,
    width: 100
  }
}

export const LiteMode: Story = {
  args: {
    chord: {
      frets: [0, 3, 2, 0, 1, 0],
      fingers: [0, 3, 2, 0, 1, 0],
      barres: [],
      capo: false
    },
    name: 'C',
    lite: true,
    height: 100,
    width: 80
  }
}

export const MultipleChords: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
      <ChordChart
        chord={{
          frets: [0, 3, 2, 0, 1, 0],
          fingers: [0, 3, 2, 0, 1, 0],
          barres: [],
          capo: false
        }}
        name="C"
      />
      <ChordChart
        chord={{
          frets: [1, 3, 3, 2, 1, 1],
          fingers: [1, 3, 4, 2, 1, 1],
          barres: [1],
          capo: false
        }}
        name="F"
      />
      <ChordChart
        chord={{
          frets: [0, 0, 2, 2, 2, 0],
          fingers: [0, 0, 1, 1, 1, 0],
          barres: [],
          capo: false
        }}
        name="A"
      />
      <ChordChart
        chord={{
          frets: [3, 2, 0, 0, 0, 3],
          fingers: [2, 1, 0, 0, 0, 3],
          barres: [],
          capo: false
        }}
        name="G"
      />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: 'Multiple chord charts displayed together, showing various common chords.'
      }
    }
  }
}

export const ChordsDbExample: Story = {
  render: () => {
    // Example chord data from chords-db format
    const cMajorChordsDb = {
      key: 'C',
      suffix: '',
      positions: [
        {
          frets: '032010',
          fingers: '032010'
        }
      ]
    }

    const fMajorChordsDb = {
      key: 'F',
      suffix: '',
      positions: [
        {
          frets: '133211',
          fingers: '133211',
          barres: 1
        }
      ]
    }

    const gMajorChordsDb = {
      key: 'G',
      suffix: '',
      positions: [
        {
          frets: '320003',
          fingers: '210003'
        }
      ]
    }

    const aMajorChordsDb = {
      key: 'A',
      suffix: '',
      positions: [
        {
          frets: '002220',
          fingers: '001120'
        }
      ]
    }

    return (
      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
        <ChordChart
          chord={convertChordsDbPosition(cMajorChordsDb.positions[0])}
          name={getChordName(cMajorChordsDb)}
        />
        <ChordChart
          chord={convertChordsDbPosition(fMajorChordsDb.positions[0])}
          name={getChordName(fMajorChordsDb)}
        />
        <ChordChart
          chord={convertChordsDbPosition(gMajorChordsDb.positions[0])}
          name={getChordName(gMajorChordsDb)}
        />
        <ChordChart
          chord={convertChordsDbPosition(aMajorChordsDb.positions[0])}
          name={getChordName(aMajorChordsDb)}
        />
      </div>
    )
  },
  parameters: {
    docs: {
      description: {
        story: 'Chord charts using data from the @tombatossals/chords-db package format, demonstrating how to convert and display real chord data.'
      }
    }
  }
}
