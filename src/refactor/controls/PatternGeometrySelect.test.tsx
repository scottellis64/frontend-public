import { describe, expect, it } from 'vitest'
import { Provider } from 'react-redux'
import { configureStore } from '@reduxjs/toolkit'
import { render, waitFor } from '@testing-library/react'
import {
  Mode,
  PatternKind,
  PatternName,
  PitchClass,
  ScaleType,
  Tonality
} from '@fretstop/types'

import notationReducer from 'store/reducers/notation/notation-slice'
import { PatternGeometrySelect } from './PatternGeometrySelect'

const renderWithStore = (initialState: {
  scaleType: ScaleType
  tonality: Tonality
  patternGeometryId: PatternName | null
}) => {
  const store = configureStore({
    reducer: { notation: notationReducer },
    preloadedState: {
      notation: {
        rootPitchClass: PitchClass.C,
        tonality: initialState.tonality,
        scaleType: initialState.scaleType,
        mode: Mode.IONIAN,
        patternKind: PatternKind.SCALE,
        patternGeometryId: initialState.patternGeometryId,
        modeEnabled: false,
        useNashville: false,
        showFretNumbers: false,
        orientation: 'horizontal' as const,
        handedness: 'right' as const
      }
    }
  })

  const view = render(
    <Provider store={store}>
      <PatternGeometrySelect />
    </Provider>
  )

  return { store, ...view }
}

describe('PatternGeometrySelect - Pattern Validation', () => {
  describe('Auto-switch behavior', () => {
    it('auto-switches from 4B to null when switching to major blues', async () => {
      const { store } = renderWithStore({
        scaleType: ScaleType.DIATONIC,
        tonality: Tonality.MAJOR,
        patternGeometryId: '4B'
      })

      // Initially on 4B with diatonic scale
      expect(store.getState().notation.patternGeometryId).toBe('4B')

      // Switch to blues scale (4B becomes invalid due to missing degree 4)
      store.dispatch({
        type: 'notation/setScaleType',
        payload: ScaleType.BLUES
      })

      // Should auto-switch to null (no pattern)
      await waitFor(() => {
        expect(store.getState().notation.patternGeometryId).toBe(null)
      })
    })

    it('auto-switches from 7F to null when switching to major pentatonic', async () => {
      const { store } = renderWithStore({
        scaleType: ScaleType.DIATONIC,
        tonality: Tonality.MAJOR,
        patternGeometryId: '7F'
      })

      expect(store.getState().notation.patternGeometryId).toBe('7F')

      // Switch to pentatonic (7F becomes invalid due to missing degree 7)
      store.dispatch({
        type: 'notation/setScaleType',
        payload: ScaleType.PENTATONIC
      })

      await waitFor(() => {
        expect(store.getState().notation.patternGeometryId).toBe(null)
      })
    })

    it('auto-switches from 7F to null when switching to minor blues', async () => {
      const { store } = renderWithStore({
        scaleType: ScaleType.DIATONIC,
        tonality: Tonality.MINOR,
        patternGeometryId: '7F'
      })

      expect(store.getState().notation.patternGeometryId).toBe('7F')

      // Switch to minor blues (7F becomes invalid due to missing degree 7)
      store.dispatch({
        type: 'notation/setScaleType',
        payload: ScaleType.BLUES
      })

      await waitFor(() => {
        expect(store.getState().notation.patternGeometryId).toBe(null)
      })
    })

    it('auto-switches from 6G to null when switching to minor pentatonic', async () => {
      const { store } = renderWithStore({
        scaleType: ScaleType.DIATONIC,
        tonality: Tonality.MINOR,
        patternGeometryId: '6G'
      })

      expect(store.getState().notation.patternGeometryId).toBe('6G')

      // Switch to minor pentatonic (6G becomes invalid due to missing degree 6)
      store.dispatch({
        type: 'notation/setScaleType',
        payload: ScaleType.PENTATONIC
      })

      await waitFor(() => {
        expect(store.getState().notation.patternGeometryId).toBe(null)
      })
    })

    it('keeps 2D when switching to minor blues (anchors on ♭3)', () => {
      const { store } = renderWithStore({
        scaleType: ScaleType.DIATONIC,
        tonality: Tonality.MINOR,
        patternGeometryId: '2D'
      })

      expect(store.getState().notation.patternGeometryId).toBe('2D')

      // Switch to minor blues (2D is valid because it anchors on ♭3, not degree 2)
      store.dispatch({
        type: 'notation/setScaleType',
        payload: ScaleType.BLUES
      })

      // Should keep 2D
      expect(store.getState().notation.patternGeometryId).toBe('2D')
    })

    it('keeps 4B when switching to minor blues (anchors on ♭5)', () => {
      const { store } = renderWithStore({
        scaleType: ScaleType.DIATONIC,
        tonality: Tonality.MINOR,
        patternGeometryId: '4B'
      })

      expect(store.getState().notation.patternGeometryId).toBe('4B')

      // Switch to minor blues (4B is valid because it anchors on ♭5)
      store.dispatch({
        type: 'notation/setScaleType',
        payload: ScaleType.BLUES
      })

      // Should keep 4B
      expect(store.getState().notation.patternGeometryId).toBe('4B')
    })

    it('keeps 6G when switching to minor blues (anchors on ♭7)', () => {
      const { store } = renderWithStore({
        scaleType: ScaleType.DIATONIC,
        tonality: Tonality.MINOR,
        patternGeometryId: '6G'
      })

      expect(store.getState().notation.patternGeometryId).toBe('6G')

      // Switch to minor blues (6G is valid because it anchors on ♭7, not degree 6)
      store.dispatch({
        type: 'notation/setScaleType',
        payload: ScaleType.BLUES
      })

      // Should keep 6G
      expect(store.getState().notation.patternGeometryId).toBe('6G')
    })

    it('keeps all patterns when using diatonic or mode scales', () => {
      const { store } = renderWithStore({
        scaleType: ScaleType.PENTATONIC,
        tonality: Tonality.MAJOR,
        patternGeometryId: '1E'
      })

      // Switch from pentatonic to diatonic
      store.dispatch({
        type: 'notation/setScaleType',
        payload: ScaleType.DIATONIC
      })

      // Should keep 1E (still valid)
      expect(store.getState().notation.patternGeometryId).toBe('1E')

      // Now set to 4B (which was invalid in pentatonic)
      store.dispatch({
        type: 'notation/setPatternGeometryId',
        payload: '4B'
      })
      expect(store.getState().notation.patternGeometryId).toBe('4B')

      // Switch to mode - should still be valid
      store.dispatch({
        type: 'notation/setScaleType',
        payload: ScaleType.MODE
      })
      expect(store.getState().notation.patternGeometryId).toBe('4B')
    })
  })
})
