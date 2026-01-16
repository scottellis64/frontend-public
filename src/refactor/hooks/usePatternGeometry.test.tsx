import { describe, expect, it } from 'vitest'
import { Provider } from 'react-redux'
import { configureStore } from '@reduxjs/toolkit'
import { renderHook } from '@testing-library/react'
import {
  Mode,
  PatternKind,
  PatternName,
  PitchClass,
  ScaleType,
  Tonality
} from '@fretstop/types'

import notationReducer, { NotationState } from 'store/reducers/notation/notation-slice'
import {
  usePatternGeometry,
  usePatternGeometryOptions
} from './usePatternGeometry'

const makeStore = (
  patternKind: PatternKind,
  patternGeometryId: PatternName | null,
  scaleType: ScaleType = ScaleType.DIATONIC
) =>
  configureStore({
    reducer: { notation: notationReducer },
    preloadedState: {
      notation: {
        rootPitchClass: PitchClass.C,
        tonality: Tonality.MAJOR,
        scaleType,
        mode: Mode.IONIAN,
        modeEnabled: false,
        patternKind,
        patternGeometryId,
        arpeggioType: undefined,
        useNashville: false,
        showFretNumbers: false,
        orientation: 'horizontal' as const,
        handedness: 'right' as const
      } as NotationState
    }
  })

describe('usePatternGeometry', () => {
  it('returns selected pattern from PATTERNS', () => {
    const store = makeStore(PatternKind.SCALE, '1E')
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <Provider store={store}>{children}</Provider>
    )
    const { result } = renderHook(() => usePatternGeometry(), { wrapper })
    expect(result.current?.name).toBe('1E')
  })

  it('returns selected pattern from CAGED', () => {
    const store = makeStore(PatternKind.CAGED, '1E')
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <Provider store={store}>{children}</Provider>
    )
    const { result } = renderHook(() => usePatternGeometry(), { wrapper })
    expect(result.current?.name).toBe('1E')
  })

  it('uses standard PATTERNS even when scaleType is blues', () => {
    const store = makeStore(PatternKind.SCALE, '1E', ScaleType.BLUES)
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <Provider store={store}>{children}</Provider>
    )
    const { result } = renderHook(() => usePatternGeometry(), { wrapper })
    expect(result.current?.name).toBe('1E')
  })
})

describe('usePatternGeometryOptions', () => {
  it('lists options and selected', () => {
    const store = makeStore(PatternKind.CAGED, '1E')
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <Provider store={store}>{children}</Provider>
    )
    const { result } = renderHook(() => usePatternGeometryOptions(), {
      wrapper
    })
    expect(result.current.selected?.name).toBe('1E')
    expect(result.current.options.some(p => p.name === '1E')).toBe(true)
  })

  it('returns standard PATTERNS options for blues pattern kind', () => {
    const store = makeStore(PatternKind.SCALE, '1E', ScaleType.BLUES)
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <Provider store={store}>{children}</Provider>
    )
    const { result } = renderHook(() => usePatternGeometryOptions(), {
      wrapper
    })
    expect(result.current.options.some(p => p.name === '1E')).toBe(true)
    expect(result.current.options.some(p => p.name === 'BLUES_MAJOR_1')).toBe(
      false
    )
  })
})
