import { createSelector } from '@reduxjs/toolkit'

import type { RootState } from './store'

export const selectNotationState = (state: RootState) => state.notation

export const selectRootPitchClass = createSelector(
  [selectNotationState],
  notation => notation.rootPitchClass
)

export const selectScaleType = createSelector(
  [selectNotationState],
  notation => notation.scaleType
)

export const selectTonality = createSelector(
  [selectNotationState],
  notation => notation.tonality
)

export const selectMode = createSelector(
  [selectNotationState],
  notation => notation.mode
)

export const selectModeEnabled = createSelector(
  [selectNotationState],
  notation => notation.modeEnabled
)

export const selectPatternKind = createSelector(
  [selectNotationState],
  notation => notation.patternKind
)

export const selectPatternGeometryId = createSelector(
  [selectNotationState],
  notation => notation.patternGeometryId
)

export const selectArpeggioType = createSelector(
  [selectNotationState],
  notation => notation.arpeggioType
)

export const selectUseNashville = createSelector(
  [selectNotationState],
  notation => notation.useNashville
)

export const selectShowFretNumbers = createSelector(
  [selectNotationState],
  notation => notation.showFretNumbers
)

export const selectOrientation = createSelector(
  [selectNotationState],
  notation => notation.orientation
)

export const selectHandedness = createSelector(
  [selectNotationState],
  notation => notation.handedness
)
