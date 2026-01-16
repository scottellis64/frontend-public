import type { Meta, StoryObj } from '@storybook/react'
import { Provider } from 'react-redux'
import { ThemeProvider, Box, Grid } from '@mui/material'
import { configureStore } from '@reduxjs/toolkit'
import React, { useState } from 'react'

import notationReducer from 'store/reducers/notation/notation-slice'
import { defaultTheme } from 'themes'
import { ThemeEditor } from './ThemeEditor'
import { FretboardRedux } from 'refactor'
import type { GuitarTheme } from 'themes/guitar-theme'
import {
  Handedness,
  Mode,
  Orientation,
  PatternKind,
  PatternName,
  PitchClass,
  ScaleType,
  Tonality
} from '@fretstop/types'

type StoryArgs = {
  pitchClass: PitchClass
  tonality: Tonality
  scaleType: ScaleType
  mode: Mode
  modeEnabled: boolean
  patternKind: PatternKind
  patternGeometryId: PatternName | null
  useNashville: boolean
  showFretNumbers: boolean
  orientation: Orientation
  handedness: Handedness
}

const makeStore = (args: StoryArgs) =>
  configureStore({
    reducer: {
      notation: notationReducer
    },
    preloadedState: {
      notation: {
        rootPitchClass: args.pitchClass,
        tonality: args.tonality,
        scaleType: args.scaleType,
        mode: args.mode,
        modeEnabled: args.modeEnabled,
        patternKind: args.patternKind,
        patternGeometryId: args.patternGeometryId,
        useNashville: args.useNashville,
        showFretNumbers: args.showFretNumbers,
        orientation: args.orientation,
        handedness: args.handedness
      }
    }
  })

const meta: Meta<typeof ThemeEditor> = {
  title: 'Components/Theme Editor',
  component: ThemeEditor,
  parameters: {
    layout: 'fullscreen'
  },
  argTypes: {
    pitchClass: {
      name: 'Root Note',
      control: 'select',
      options: Object.values(PitchClass)
    },
    tonality: {
      name: 'Key',
      control: 'select',
      options: ['major', 'minor']
    },
    scaleType: {
      control: 'select',
      options: [
        ScaleType.DIATONIC,
        ScaleType.PENTATONIC,
        ScaleType.BLUES,
        ScaleType.MODE
      ],
      labels: {
        [ScaleType.DIATONIC]: 'Diatonic',
        [ScaleType.PENTATONIC]: 'Pentatonic',
        [ScaleType.BLUES]: 'Blues',
        [ScaleType.MODE]: 'Mode'
      }
    },
    mode: {
      control: 'select',
      options: Object.values(Mode)
    },
    modeEnabled: {
      control: 'boolean'
    },
    patternKind: {
      control: 'select',
      options: Object.values(PatternKind)
    },
    patternGeometryId: {
      control: 'select',
      options: [
        null,
        '1E',
        '2D',
        '♭2',
        '3C',
        '4B',
        '5A',
        '♭5',
        '6G',
        'C_CAGED',
        'A_CAGED',
        'G_CAGED',
        'E_CAGED',
        'D_CAGED'
      ] as (PatternName | null)[]
    },
    useNashville: {
      control: 'boolean'
    },
    showFretNumbers: {
      control: 'boolean'
    },
    orientation: {
      name: 'Orientation',
      control: 'select',
      options: ['horizontal', 'vertical']
    },
    handedness: {
      name: 'Handedness',
      control: 'select',
      options: ['right', 'left']
    }
  }
}

export default meta

const ThemeEditorWithFretboard: React.FC<StoryArgs> = args => {
  const [currentTheme, setCurrentTheme] = useState<GuitarTheme>(
    defaultTheme as GuitarTheme
  )
  const store = makeStore(args)

  return (
    <ThemeProvider theme={currentTheme}>
      <Provider store={store}>
        <Box
          sx={{
            p: 2,
            height: '100vh',
            display: 'flex',
            flexDirection: 'column'
          }}
        >
          <Grid container spacing={2} sx={{ flex: 1 }}>
            {/* Theme Editor Panel */}
            <Grid item xs={12} md={4}>
              <Box sx={{ height: '100%', overflow: 'auto' }}>
                <ThemeEditor
                  onThemeChange={setCurrentTheme}
                  initialTheme={defaultTheme.fretboard.notebadge}
                />
              </Box>
            </Grid>

            {/* Fretboard Preview */}
            <Grid item xs={12} md={8}>
              <Box
                sx={{
                  height: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '1px solid #e0e0e0',
                  borderRadius: 1,
                  p: 2
                }}
              >
                <FretboardRedux id='theme-editor-fretboard' height={400} />
              </Box>
            </Grid>
          </Grid>
        </Box>
      </Provider>
    </ThemeProvider>
  )
}

export const Default: StoryObj<typeof meta> = {
  render: args => <ThemeEditorWithFretboard {...args} />,
  args: {
    pitchClass: PitchClass.C,
    tonality: Tonality.MAJOR,
    scaleType: ScaleType.DIATONIC,
    mode: Mode.LYDIAN,
    modeEnabled: false,
    patternKind: PatternKind.SCALE,
    patternGeometryId: '3C',
    useNashville: false,
    showFretNumbers: true,
    orientation: 'horizontal',
    handedness: 'right'
  }
}

export const BluesScale: StoryObj<typeof meta> = {
  render: args => <ThemeEditorWithFretboard {...args} />,
  args: {
    pitchClass: PitchClass.C,
    tonality: Tonality.MINOR,
    scaleType: ScaleType.BLUES,
    mode: Mode.LYDIAN,
    modeEnabled: false,
    patternKind: PatternKind.SCALE,
    patternGeometryId: null,
    useNashville: false,
    showFretNumbers: true,
    orientation: 'horizontal',
    handedness: 'right'
  }
}

export const TriadPattern: StoryObj<typeof meta> = {
  render: args => <ThemeEditorWithFretboard {...args} />,
  args: {
    pitchClass: PitchClass.C,
    tonality: Tonality.MAJOR,
    scaleType: ScaleType.DIATONIC,
    mode: Mode.LYDIAN,
    modeEnabled: false,
    patternKind: PatternKind.TRIAD,
    patternGeometryId: null,
    useNashville: false,
    showFretNumbers: true,
    orientation: 'horizontal',
    handedness: 'right'
  }
}
