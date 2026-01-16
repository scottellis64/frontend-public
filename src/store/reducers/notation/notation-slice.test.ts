import { describe, expect, it } from 'vitest'
import {
  ArpeggioType,
  Mode,
  PatternKind,
  PatternName,
  PitchClass,
  ScaleType,
  Tonality
} from '@fretstop/types'

import reducer, {
  NotationState,
  resetNotationState,
  setArpeggioType,
  setPatternGeometryId,
  setPatternKind,
  setRootPitchClass,
  setScaleType,
  setShowFretNumbers,
  setTonality,
  setUseNashville
} from './notation-slice'

const initial: NotationState = {
  rootPitchClass: PitchClass.C,
  tonality: Tonality.MAJOR,
  scaleType: ScaleType.DIATONIC,
  patternKind: PatternKind.SCALE,
  patternGeometryId: '1E',
  mode: Mode.AEOLIAN,
  modeEnabled: false,
  arpeggioType: ArpeggioType.MAJOR_TRIAD,
  useNashville: false,
  showFretNumbers: false,
  orientation: 'horizontal',
  handedness: 'right'
}

describe('notation slice', () => {
  it('returns initial state', () => {
    expect(reducer(undefined, { type: '@@INIT' })).toEqual(initial)
  })

  it('updates root pitch class', () => {
    const next = reducer(initial, setRootPitchClass(PitchClass.G))
    expect(next.rootPitchClass).toBe(PitchClass.G)
  })

  it('updates tonality', () => {
    const next = reducer(initial, setTonality('minor'))
    expect(next.tonality).toBe('minor')
  })

  it('updates scale type', () => {
    const next = reducer(initial, setScaleType(ScaleType.DIATONIC))
    expect(next.scaleType).toBe(ScaleType.DIATONIC)
  })

  it('updates pattern kind and geometry', () => {
    const nextKind = reducer(initial, setPatternKind(PatternKind.CAGED))
    expect(nextKind.patternKind).toBe(PatternKind.CAGED)

    const nextGeom = reducer(
      initial,
      setPatternGeometryId('E_CAGED' as PatternName)
    )
    expect(nextGeom.patternGeometryId).toBe('E_CAGED')
  })

  it('updates arpeggio type', () => {
    const next = reducer(initial, setArpeggioType(ArpeggioType.MINOR_SEVENTH))
    expect(next.arpeggioType).toBe(ArpeggioType.MINOR_SEVENTH)
  })

  it('toggles Nashville', () => {
    const next = reducer(initial, setUseNashville(true))
    expect(next.useNashville).toBe(true)
  })

  it('toggles ShowFretNumbers', () => {
    const next = reducer(initial, setShowFretNumbers(true))
    expect(next.showFretNumbers).toBe(true)
  })

  it('resets to initial', () => {
    const mutated = reducer(initial, setRootPitchClass(PitchClass.F_SHARP))
    const reset = reducer(mutated, resetNotationState())
    expect(reset).toEqual(initial)
  })
})
