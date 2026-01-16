import { useCallback } from 'react'
import {
  ArpeggioType,
  Mode,
  PatternKind,
  PatternName,
  PitchClass,
  ScaleType,
  Tonality
} from '@fretstop/types'
import { useAppDispatch, useAppSelector } from 'store'
import {
  selectArpeggioType,
  selectPatternGeometryId,
  selectPatternKind,
  selectRootPitchClass,
  selectScaleType,
  selectTonality,
  selectUseNashville,
  selectMode,
  selectModeEnabled,
  selectShowFretNumbers,
  selectOrientation,
  selectHandedness
} from 'store/notation-selectors'
import {
  setArpeggioType,
  setMode,
  setModeEnabled,
  setPatternGeometryId,
  setPatternKind,
  setRootPitchClass,
  setScaleType,
  setTonality,
  setUseNashville,
  setShowFretNumbers as setShowFretNumbersState,
  setOrientation as setOrientationState,
  setHandedness as setHandednessState
} from 'store/reducers/notation'
import { NotationState } from 'store/reducers/notation/notation-slice'

export interface UseNotationStateApi extends NotationState {
  setRoot: (root: PitchClass) => void
  setTonality: (tonality: Tonality) => void
  setMode: (mode: Mode) => void
  setModeEnabled: (enabled: boolean) => void
  setScale: (scale: ScaleType) => void
  setKind: (kind: PatternKind) => void
  setGeometry: (id: PatternName | null) => void
  setArpeggio: (arp?: ArpeggioType) => void
  setNashville: (flag: boolean) => void
  setOrientation: (orientation: 'horizontal' | 'vertical') => void
  setHandedness: (handedness: 'right' | 'left') => void
}

export const useNotationState = (): UseNotationStateApi => {
  const dispatch = useAppDispatch()
  const rootPitchClass = useAppSelector(selectRootPitchClass)
  const scaleType = useAppSelector(selectScaleType)
  const tonality = useAppSelector(selectTonality)
  const mode = useAppSelector(selectMode)
  const modeEnabled = useAppSelector(selectModeEnabled)
  const patternKind = useAppSelector(selectPatternKind)
  const patternGeometryId = useAppSelector(selectPatternGeometryId)
  const arpeggioType = useAppSelector(selectArpeggioType)
  const useNashville = useAppSelector(selectUseNashville)
  const showFretNumbers = useAppSelector(selectShowFretNumbers)
  const orientation = useAppSelector(selectOrientation)
  const handedness = useAppSelector(selectHandedness)

  const setRoot = useCallback(
    (root: PitchClass) => dispatch(setRootPitchClass(root)),
    [dispatch]
  )
  const setTonalityCb = useCallback(
    (tonalityValue: Tonality) => dispatch(setTonality(tonalityValue)),
    [dispatch]
  )
  const setModeCb = useCallback(
    (modeValue: Mode) => dispatch(setMode(modeValue)),
    [dispatch]
  )
  const setModeEnabledCb = useCallback(
    (enabled: boolean) => dispatch(setModeEnabled(enabled)),
    [dispatch]
  )
  const setScale = useCallback(
    (scale: ScaleType) => dispatch(setScaleType(scale)),
    [dispatch]
  )
  const setKind = useCallback(
    (kind: PatternKind) => dispatch(setPatternKind(kind)),
    [dispatch]
  )
  const setGeometry = useCallback(
    (id: PatternName | null) => dispatch(setPatternGeometryId(id)),
    [dispatch]
  )
  const setArpeggio = useCallback(
    (arp?: ArpeggioType) => dispatch(setArpeggioType(arp)),
    [dispatch]
  )
  const setNashville = useCallback(
    (flag: boolean) => dispatch(setUseNashville(flag)),
    [dispatch]
  )
  const setShowFretNumbers = useCallback(
    (flag: boolean) => dispatch(setShowFretNumbersState(flag)),
    [dispatch]
  )
  const setOrientation = useCallback(
    (orientation: 'horizontal' | 'vertical') =>
      dispatch(setOrientationState(orientation)),
    [dispatch]
  )
  const setHandedness = useCallback(
    (handedness: 'right' | 'left') => dispatch(setHandednessState(handedness)),
    [dispatch]
  )

  const api = {
    rootPitchClass,
    scaleType,
    mode,
    modeEnabled,
    tonality,
    patternKind,
    patternGeometryId,
    arpeggioType,
    useNashville,
    showFretNumbers,
    orientation,
    handedness,
    setRoot,
    setTonality: setTonalityCb,
    setMode: setModeCb,
    setModeEnabled: setModeEnabledCb,
    setScale,
    setKind,
    setGeometry,
    setArpeggio,
    setNashville,
    setShowFretNumbers,
    setOrientation,
    setHandedness
  }

  return api
}
