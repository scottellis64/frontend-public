import { describe, expect, it } from 'vitest'
import {
  ArpeggioType,
  PatternKind,
  PatternName,
  PitchClass,
  ScaleType
} from '@fretstop/types'

import { RootState } from './store'
import {
  selectArpeggioType,
  selectNotationState,
  selectPatternGeometryId,
  selectPatternKind,
  selectRootPitchClass,
  selectScaleType,
  selectShowFretNumbers,
  selectUseNashville
} from './notation-selectors'

const baseNotation = {
  rootPitchClass: PitchClass.D,
  scaleType: ScaleType.DIATONIC,
  patternKind: PatternKind.CAGED,
  patternGeometryId: 'E_CAGED' as PatternName | null,
  arpeggioType: ArpeggioType.DOMINANT_SEVENTH,
  useNashville: true,
  showFretNumbers: false
}

const mockState = {
  notation: baseNotation
} as RootState

describe('notation selectors', () => {
  it('selects full notation state', () => {
    expect(selectNotationState(mockState)).toBe(baseNotation)
  })

  it('selects fields', () => {
    expect(selectRootPitchClass(mockState)).toBe(baseNotation.rootPitchClass)
    expect(selectScaleType(mockState)).toBe(baseNotation.scaleType)
    expect(selectPatternKind(mockState)).toBe(baseNotation.patternKind)
    expect(selectPatternGeometryId(mockState)).toBe(
      baseNotation.patternGeometryId
    )
    expect(selectArpeggioType(mockState)).toBe(baseNotation.arpeggioType)
    expect(selectUseNashville(mockState)).toBe(true)
    expect(selectShowFretNumbers(mockState)).toBe(false)
  })
})
