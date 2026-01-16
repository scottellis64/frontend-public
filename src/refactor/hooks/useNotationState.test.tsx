import { describe, expect, it } from 'vitest'
import { Provider } from 'react-redux'
import { configureStore } from '@reduxjs/toolkit'
import { renderHook, act } from '@testing-library/react'
import {
  Mode,
  PatternKind,
  PatternName,
  PitchClass,
  ScaleType,
  Tonality
} from '@fretstop/types'

import notationReducer, {
  NotationState
} from 'store/reducers/notation/notation-slice'
import { useNotationState } from './useNotationState'

const renderWithStore = (preloaded?: Partial<NotationState>) => {
  const store = configureStore({
    reducer: { notation: notationReducer },
    preloadedState: {
      notation: {
        rootPitchClass: PitchClass.C,
        tonality: Tonality.MAJOR,
        scaleType: ScaleType.DIATONIC,
        mode: Mode.IONIAN,
        modeEnabled: false,
        patternKind: PatternKind.SCALE,
        patternGeometryId: '1E' as PatternName | null,
        arpeggioType: undefined,
        useNashville: false,
        showFretNumbers: false,
        orientation: 'horizontal' as const,
        handedness: 'right' as const,
        ...(preloaded ?? {})
      }
    }
  })

  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <Provider store={store}>{children}</Provider>
  )

  return { store, wrapper }
}

describe('useNotationState', () => {
  it('exposes state and setters', () => {
    const { store, wrapper } = renderWithStore()
    const { result } = renderHook(() => useNotationState(), { wrapper })

    act(() => {
      result.current.setRoot(PitchClass.G)
      result.current.setTonality(Tonality.MINOR)
      result.current.setScale(ScaleType.MODE)
      result.current.setKind(PatternKind.CAGED)
      result.current.setGeometry('E_CAGED' as PatternName | null)
      result.current.setNashville(true)
    })

    const state = store.getState().notation
    expect(state.rootPitchClass).toBe(PitchClass.G)
    expect(state.tonality).toBe(Tonality.MINOR)
    expect(state.scaleType).toBe(ScaleType.MODE)
    expect(state.patternKind).toBe(PatternKind.CAGED)
    expect(state.patternGeometryId).toBe('E_CAGED')
    expect(state.useNashville).toBe(true)
  })
})
