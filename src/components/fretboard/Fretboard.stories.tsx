import type { Meta, StoryObj } from '@storybook/react'
import { Provider } from 'react-redux'
import { ThemeProvider } from '@mui/material'
import { defaultTheme } from 'themes'
import { Fretboard } from 'components'
import { store } from 'store'
import React from 'react'
import { useFretboardDispatch } from 'hooks'
import { Note, ScaleType, ERelativePattern } from 'types'

interface FretboardControlsProps {
  id: string
  height: number
  fretWidth: number
  guitarNutWidth: number
  numberOfFrets?: number
}

interface DualFretboardControlsProps extends FretboardControlsProps {
  id2: string
  scale1: ScaleType
  scale2: ScaleType
  rootNote1: Note
  rootNote2: Note
  eRelativePattern1: ERelativePattern | null
  eRelativePattern2: ERelativePattern | null
}

const DualFretboardWithControls: React.FC<DualFretboardControlsProps> = ({
  id,
  id2,
  height,
  fretWidth,
  guitarNutWidth,
  numberOfFrets = 16,
  scale1 = 'major',
  scale2 = 'minor',
  rootNote1 = 'C',
  rootNote2 = 'C',
  eRelativePattern1 = null,
  eRelativePattern2 = null
}) => {
  const {
    handleFretsChange: handleFretsChange1,
    handleRootNoteChange: handleRootNoteChange1,
    handleScaleTypeChange: handleScaleTypeChange1,
    handleERelativePatternChange: handleERelativePatternChange1
  } = useFretboardDispatch({ id })

  const {
    handleFretsChange: handleFretsChange2,
    handleRootNoteChange: handleRootNoteChange2,
    handleScaleTypeChange: handleScaleTypeChange2,
    handleERelativePatternChange: handleERelativePatternChange2
  } = useFretboardDispatch({ id: id2 })

  React.useEffect(() => {
    // Set initial scales and patterns
    handleRootNoteChange1(rootNote1)
    handleScaleTypeChange1(scale1)
    handleFretsChange1(numberOfFrets)
    handleERelativePatternChange1(eRelativePattern1)

    handleRootNoteChange2(rootNote2)
    handleScaleTypeChange2(scale2)
    handleFretsChange2(numberOfFrets)
    handleERelativePatternChange2(eRelativePattern2)
  }, [
    numberOfFrets,
    scale1,
    scale2,
    rootNote1,
    rootNote2,
    eRelativePattern1,
    eRelativePattern2,
    handleFretsChange1,
    handleFretsChange2,
    handleRootNoteChange1,
    handleRootNoteChange2,
    handleScaleTypeChange1,
    handleScaleTypeChange2,
    handleERelativePatternChange1,
    handleERelativePatternChange2
  ])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div>
        <h3>
          {rootNote1} {scale1} Scale{' '}
          {eRelativePattern1 ? `(${eRelativePattern1} Pattern)` : ''}
        </h3>
        <Fretboard
          id={id}
          height={height}
          fretWidth={fretWidth}
          guitarNutWidth={guitarNutWidth}
        />
      </div>
      <div>
        <h3>
          {rootNote2} {scale2} Scale{' '}
          {eRelativePattern2 ? `(${eRelativePattern2} Pattern)` : ''}
        </h3>
        <Fretboard
          id={id2}
          height={height}
          fretWidth={fretWidth}
          guitarNutWidth={guitarNutWidth}
        />
      </div>
    </div>
  )
}

const meta: Meta<typeof DualFretboardWithControls> = {
  title: 'Components/Fretboard',
  component: DualFretboardWithControls,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'A manual fretboard component that displays notes and patterns on a guitar neck.'
      }
    }
  },
  tags: ['autodocs'],
  decorators: [
    Story => (
      <Provider store={store}>
        <ThemeProvider theme={defaultTheme}>
          <div
            style={{
              padding: '0 2rem 1rem 2rem',
              width: '800px',
              borderRadius: '8px'
            }}
          >
            <Story />
          </div>
        </ThemeProvider>
      </Provider>
    )
  ],
  argTypes: {
    height: {
      control: { type: 'number', min: 100, max: 600 },
      description: 'Height of the fretboard in pixels'
    },
    fretWidth: {
      control: { type: 'number', min: 1, max: 5 },
      description: 'Width of the fret lines in pixels'
    },
    guitarNutWidth: {
      control: { type: 'number', min: 5, max: 20 },
      description: 'Width of the guitar nut in pixels'
    }
  }
}

export default meta
type Story = StoryObj<typeof DualFretboardWithControls>

export const DualScales: Story = {
  render: args => (
    <DualFretboardWithControls {...(args as DualFretboardControlsProps)} />
  ),
  args: {
    id: 'dual-fretboard-1',
    id2: 'dual-fretboard-2',
    height: 150,
    fretWidth: 2,
    guitarNutWidth: 10,
    scale1: 'major',
    scale2: 'minor',
    rootNote1: 'C',
    rootNote2: 'C',
    eRelativePattern1: null,
    eRelativePattern2: null
  },
  argTypes: {
    scale1: {
      control: 'select',
      options: ['major', 'minor', 'pentatonic', 'blues'],
      description: 'Scale type for the first fretboard'
    },
    scale2: {
      control: 'select',
      options: ['major', 'minor', 'pentatonic', 'blues'],
      description: 'Scale type for the second fretboard'
    },
    rootNote1: {
      control: 'select',
      options: [
        'A',
        'A#',
        'B',
        'C',
        'C#',
        'D',
        'D#',
        'E',
        'F',
        'F#',
        'G',
        'G#'
      ],
      description: 'Root note for the first fretboard'
    },
    rootNote2: {
      control: 'select',
      options: [
        'A',
        'A#',
        'B',
        'C',
        'C#',
        'D',
        'D#',
        'E',
        'F',
        'F#',
        'G',
        'G#'
      ],
      description: 'Root note for the second fretboard'
    },
    eRelativePattern1: {
      control: 'select',
      options: [null, '1E', '2D', '3C', '4B', '5A', '6G', '7F'],
      description: 'E-relative pattern for the first fretboard'
    },
    eRelativePattern2: {
      control: 'select',
      options: [null, '1E', '2D', '3C', '4B', '5A', '6G', '7F'],
      description: 'E-relative pattern for the second fretboard'
    }
  }
}
