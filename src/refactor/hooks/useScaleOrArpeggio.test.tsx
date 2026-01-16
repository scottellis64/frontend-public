import { describe, expect, it } from 'vitest'
import { Provider } from 'react-redux'
import { configureStore } from '@reduxjs/toolkit'
import {
  ArpeggioType,
  Mode,
  PatternKind,
  PatternName,
  PitchClass,
  ScaleType,
  Tonality
} from '@fretstop/types'
import { renderHook } from '@testing-library/react'

import notationReducer, { NotationState } from 'store/reducers/notation/notation-slice'
import { useScaleOrArpeggio } from './useScaleOrArpeggio'

const makeStore = (
  notation: Partial<{
    patternKind: PatternKind
    scaleType: ScaleType
    tonality: Tonality
    patternGeometryId: PatternName | null
    arpeggioType?: ArpeggioType
  }> = {}
) =>
  configureStore({
    reducer: { notation: notationReducer },
    preloadedState: {
      notation: {
        rootPitchClass: PitchClass.C,
        scaleType: ScaleType.DIATONIC,
        tonality: Tonality.MAJOR,
        mode: Mode.IONIAN,
        modeEnabled: false,
        patternKind: PatternKind.SCALE,
        patternGeometryId: '1E' as PatternName | null,
        arpeggioType: undefined,
        useNashville: false,
        showFretNumbers: false,
        orientation: 'horizontal' as const,
        handedness: 'right' as const,
        ...notation
      } as NotationState
    }
  })

describe('useScaleOrArpeggio', () => {
  it('returns scale definition when pattern kind is scale', () => {
    const store = makeStore()
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <Provider store={store}>{children}</Provider>
    )
    const { result } = renderHook(() => useScaleOrArpeggio(), { wrapper })
    expect(result.current.scaleDefinition.name).toBe('major')
  })

  it('switches diatonic scale definition based on tonality', () => {
    const store = makeStore({
      tonality: Tonality.MINOR,
      scaleType: ScaleType.DIATONIC
    })
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <Provider store={store}>{children}</Provider>
    )
    const { result } = renderHook(() => useScaleOrArpeggio(), { wrapper })
    expect(result.current.scaleDefinition.name).toBe('natural_minor')
  })

  it('returns arpeggio definition when pattern kind is arpeggio', () => {
    const store = makeStore({
      patternKind: PatternKind.ARPEGGIO,
      arpeggioType: ArpeggioType.MINOR_SEVENTH
    })
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <Provider store={store}>{children}</Provider>
    )
    const { result } = renderHook(() => useScaleOrArpeggio(), { wrapper })
    expect(result.current.scaleDefinition.name).toBe('minor_seventh')
  })

  it('defaults triad to major triad when arpeggioType is unset', () => {
    const store = makeStore({
      patternKind: PatternKind.TRIAD,
      arpeggioType: undefined
    })
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <Provider store={store}>{children}</Provider>
    )
    const { result } = renderHook(() => useScaleOrArpeggio(), { wrapper })
    expect(result.current.scaleDefinition.name).toBe('major_triad')
  })
})
