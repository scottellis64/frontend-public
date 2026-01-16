import type { Meta, StoryObj } from '@storybook/react'
import { Provider } from 'react-redux'
import { ThemeProvider } from '@mui/material'
import { defaultTheme } from 'themes'
import { configureStore } from '@reduxjs/toolkit'
import React from 'react'

import notationReducer from 'store/reducers/notation/notation-slice'
import { RefactorSandbox, FretboardRedux } from 'refactor'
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

const SCALE_TYPE_OPTIONS = [
  ScaleType.DIATONIC,
  ScaleType.PENTATONIC,
  ScaleType.BLUES,
  ScaleType.MODE
]

const meta: Meta<typeof RefactorSandbox> = {
  title: 'Refactor/Fretboard',
  component: RefactorSandbox,
  decorators: [
    (Story, context) => {
      const store = makeStore(context.args as StoryArgs)
      return (
        <ThemeProvider theme={defaultTheme}>
          <Provider store={store}>
            <div style={{ padding: 16 }}>
              <Story />
            </div>
          </Provider>
        </ThemeProvider>
      )
    }
  ],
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
      options: SCALE_TYPE_OPTIONS,
      labels: {
        [ScaleType.DIATONIC]: 'Diatonic',
        [ScaleType.PENTATONIC]: 'Pentatonic',
        [ScaleType.BLUES]: 'Blues',
        [ScaleType.MODE]: 'Mode'
      }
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
        '7F',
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

type Story = StoryObj<typeof RefactorSandbox>

export const Default: Story = {
  args: {
    pitchClass: PitchClass.C,
    tonality: Tonality.MAJOR,
    scaleType: ScaleType.DIATONIC,
    mode: Mode.LYDIAN,
    modeEnabled: false,
    patternKind: PatternKind.SCALE,
    patternGeometryId: '3C',
    useNashville: true,
    showFretNumbers: true,
    orientation: 'horizontal',
    handedness: 'right'
  }
}

export const MinorPentatonic: Story = {
  args: {
    pitchClass: PitchClass.C,
    tonality: Tonality.MINOR,
    scaleType: ScaleType.PENTATONIC,
    mode: Mode.IONIAN,
    modeEnabled: false,
    patternKind: PatternKind.SCALE,
    patternGeometryId: '1E',
    useNashville: true,
    showFretNumbers: true,
    orientation: 'horizontal',
    handedness: 'right'
  }
}

export const Blues: Story = {
  args: {
    pitchClass: PitchClass.G,
    tonality: Tonality.MAJOR,
    scaleType: ScaleType.BLUES,
    mode: Mode.IONIAN,
    modeEnabled: false,
    patternKind: PatternKind.SCALE,
    patternGeometryId: '1E',
    useNashville: true,
    showFretNumbers: true,
    orientation: 'horizontal',
    handedness: 'right'
  }
}

export const ModeLydian: Story = {
  args: {
    pitchClass: PitchClass.F,
    tonality: Tonality.MAJOR,
    scaleType: ScaleType.MODE,
    mode: Mode.LYDIAN,
    modeEnabled: true,
    patternKind: PatternKind.SCALE,
    patternGeometryId: '2D',
    useNashville: true,
    showFretNumbers: true,
    orientation: 'horizontal',
    handedness: 'right'
  }
}

export const CagedOverlay: Story = {
  args: {
    pitchClass: PitchClass.D,
    tonality: Tonality.MAJOR,
    scaleType: ScaleType.DIATONIC,
    mode: Mode.IONIAN,
    modeEnabled: false,
    patternKind: PatternKind.CAGED,
    patternGeometryId: 'E_CAGED',
    useNashville: false,
    showFretNumbers: true,
    orientation: 'horizontal',
    handedness: 'right'
  }
}

export const MajorTriad: Story = {
  args: {
    pitchClass: PitchClass.C,
    tonality: Tonality.MAJOR,
    scaleType: ScaleType.DIATONIC,
    mode: Mode.IONIAN,
    modeEnabled: false,
    patternKind: PatternKind.TRIAD,
    patternGeometryId: '1E',
    useNashville: true,
    showFretNumbers: true,
    orientation: 'horizontal',
    handedness: 'right'
  }
}

// Direct Fretboard stories with fret numbers control
type DirectFretboardStoryArgs = StoryArgs

const DirectFretboardWrapper: React.FC<DirectFretboardStoryArgs> = args => {
  return <FretboardRedux id='direct-fretboard' />
}

const directFretboardMeta: Meta<typeof DirectFretboardWrapper> = {
  title: 'Refactor/Fretboard/With Options',
  component: DirectFretboardWrapper,
  decorators: [
    Story => {
      return (
        <ThemeProvider theme={defaultTheme}>
          <div style={{ padding: 16 }}>
            <Story />
          </div>
        </ThemeProvider>
      )
    }
  ],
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
      options: SCALE_TYPE_OPTIONS,
      labels: {
        [ScaleType.DIATONIC]: 'Diatonic',
        [ScaleType.PENTATONIC]: 'Pentatonic',
        [ScaleType.BLUES]: 'Blues',
        [ScaleType.MODE]: 'Mode'
      }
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
        '7F',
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
      name: 'Show Fret Numbers',
      control: 'boolean',
      defaultValue: false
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

export const WithFretNumbers = {
  ...directFretboardMeta,
  args: {
    pitchClass: PitchClass.A,
    tonality: Tonality.MINOR,
    scaleType: ScaleType.PENTATONIC,
    mode: Mode.IONIAN,
    modeEnabled: false,
    patternKind: PatternKind.SCALE,
    patternGeometryId: '1E',
    useNashville: true,
    showFretNumbers: true,
    orientation: 'horizontal',
    handedness: 'right'
  }
}

export const BluesWithFretNumbers = {
  ...directFretboardMeta,
  args: {
    pitchClass: PitchClass.E,
    tonality: Tonality.MINOR,
    scaleType: ScaleType.BLUES,
    mode: Mode.IONIAN,
    modeEnabled: false,
    patternKind: PatternKind.SCALE,
    patternGeometryId: '1E',
    useNashville: false,
    showFretNumbers: true,
    orientation: 'horizontal',
    handedness: 'right'
  }
}
