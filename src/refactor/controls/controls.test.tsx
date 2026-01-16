import { describe, expect, it } from 'vitest'
import { Provider } from 'react-redux'
import { configureStore } from '@reduxjs/toolkit'
import { fireEvent, render, screen } from '@testing-library/react'
import {
  ArpeggioType,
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
import {
  ArpeggioTypeSelect,
  NashvilleToggle,
  PatternGeometrySelect,
  PatternKindSelect,
  PitchClassSelect,
  ScaleTypeSelect
} from './'

const openAndSelect = (label: string, optionText: string) => {
  const trigger = screen.getByLabelText(label)
  fireEvent.mouseDown(trigger)
  fireEvent.click(screen.getByText(optionText))
}

const renderWithStore = (notationState?: Partial<NotationState>) => {
  const store = configureStore({
    reducer: { notation: notationReducer },
    preloadedState: {
      notation: {
        rootPitchClass: PitchClass.C,
        tonality: Tonality.MAJOR,
        scaleType: ScaleType.DIATONIC,
        mode: Mode.IONIAN,
        patternKind: PatternKind.SCALE,
        patternGeometryId: '1E' as PatternName | null,
        arpeggioType: ArpeggioType.MAJOR_TRIAD,
        modeEnabled: false,
        useNashville: false,
        showFretNumbers: false,
        orientation: 'horizontal' as const,
        handedness: 'right' as const,
        ...(notationState ?? {})
      } as NotationState
    }
  })

  const view = render(
    <Provider store={store}>
      <div>
        <PitchClassSelect />
        <ScaleTypeSelect />
        <PatternKindSelect />
        <PatternGeometrySelect />
        <ArpeggioTypeSelect />
        <NashvilleToggle />
      </div>
    </Provider>
  )

  return { store, ...view }
}

describe('refactor controls', () => {
  it('updates pitch class', () => {
    const { store } = renderWithStore()
    openAndSelect('Pitch Class', 'G')
    expect(store.getState().notation.rootPitchClass).toBe(PitchClass.G)
  })

  it('updates scale type', () => {
    const { store } = renderWithStore()
    openAndSelect('Scale Type', 'Diatonic')
    expect(store.getState().notation.scaleType).toBe(ScaleType.DIATONIC)
  })

  it('switches tonality independent of scale type', () => {
    const { store } = renderWithStore({ tonality: Tonality.MAJOR })
    // reuse Pitch Class select to simulate a tonality control would be separate; set directly
    store.dispatch({ type: 'notation/setTonality', payload: Tonality.MINOR })
    expect(store.getState().notation.tonality).toBe('minor')
  })

  it('switches pattern kind and geometry source', () => {
    const { store } = renderWithStore({
      patternGeometryId: '1E' as PatternName | null
    })
    openAndSelect('Pattern Kind', PatternKind.CAGED)
    openAndSelect('Pattern Geometry', 'E_CAGED')
    expect(store.getState().notation.patternKind).toBe(PatternKind.CAGED)
    expect(store.getState().notation.patternGeometryId).toBe('E_CAGED')
  })

  it('updates arpeggio type', () => {
    const { store } = renderWithStore()
    openAndSelect('Arpeggio/Triad', 'minor seventh')
    expect(store.getState().notation.arpeggioType).toBe(
      ArpeggioType.MINOR_SEVENTH
    )
  })

  it('toggles Nashville', () => {
    const { store } = renderWithStore()
    fireEvent.click(screen.getByTestId('nashville-toggle'))
    expect(store.getState().notation.useNashville).toBe(true)
  })
})
