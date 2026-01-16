import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import {
  ArpeggioType,
  Mode,
  PatternKind,
  PatternName,
  PitchClass,
  ScaleType,
  Tonality
} from '@fretstop/types'

export interface NotationState {
  rootPitchClass: PitchClass
  tonality: Tonality
  scaleType: ScaleType
  mode: Mode
  modeEnabled: boolean
  patternKind: PatternKind
  patternGeometryId: PatternName | null
  arpeggioType?: ArpeggioType
  useNashville: boolean
  showFretNumbers: boolean
  orientation: 'horizontal' | 'vertical'
  handedness: 'right' | 'left'
}

const initialState: NotationState = {
  rootPitchClass: PitchClass.C,
  tonality: Tonality.MAJOR,
  scaleType: ScaleType.DIATONIC,
  mode: Mode.IONIAN,
  modeEnabled: false,
  patternKind: PatternKind.SCALE,
  patternGeometryId: '1E',
  arpeggioType: ArpeggioType.MAJOR_TRIAD,
  useNashville: false,
  showFretNumbers: false,
  orientation: 'horizontal',
  handedness: 'right'
}

const notationSlice = createSlice({
  name: 'notation',
  initialState,
  reducers: {
    setRootPitchClass: (state, action: PayloadAction<PitchClass>) => {
      state.rootPitchClass = action.payload
    },
    setTonality: (state, action: PayloadAction<'major' | 'minor'>) => {
      state.tonality = action.payload as Tonality
    },
    setScaleType: (state, action: PayloadAction<ScaleType>) => {
      state.scaleType = action.payload
    },
    setPatternKind: (state, action: PayloadAction<PatternKind>) => {
      state.patternKind = action.payload
    },
    setModeEnabled: (state, action: PayloadAction<boolean>) => {
      state.modeEnabled = action.payload
    },
    setMode: (state, action: PayloadAction<Mode>) => {
      state.mode = action.payload
    },
    setPatternGeometryId: (
      state,
      action: PayloadAction<PatternName | null>
    ) => {
      state.patternGeometryId = action.payload
    },
    setArpeggioType: (
      state,
      action: PayloadAction<ArpeggioType | undefined>
    ) => {
      state.arpeggioType = action.payload
    },
    setUseNashville: (state, action: PayloadAction<boolean>) => {
      state.useNashville = action.payload
    },
    setShowFretNumbers: (state, action: PayloadAction<boolean>) => {
      state.showFretNumbers = action.payload
    },
    setOrientation: (
      state,
      action: PayloadAction<'horizontal' | 'vertical'>
    ) => {
      state.orientation = action.payload
    },
    setHandedness: (state, action: PayloadAction<'right' | 'left'>) => {
      state.handedness = action.payload
    },
    resetNotationState: () => initialState
  }
})

export const {
  setRootPitchClass,
  setScaleType,
  setTonality,
  setMode,
  setModeEnabled,
  setPatternKind,
  setPatternGeometryId,
  setArpeggioType,
  setUseNashville,
  setShowFretNumbers,
  setOrientation,
  setHandedness,
  resetNotationState
} = notationSlice.actions

export default notationSlice.reducer
