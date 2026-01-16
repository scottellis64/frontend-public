import { useMemo } from 'react'
import {
  ArpeggioType,
  Mode,
  PatternKind,
  PitchClass,
  ScaleDefinition,
  ScaleType,
  Tonality
} from '@fretstop/types'
import {
  ARPEGGIO_DEFINITIONS,
  SCALE_DEFINITIONS,
  MODE_DEFINITIONS,
  TONALITY_SCALE_MAP,
  TONALITY_PENTATONIC_MAP,
  TONALITY_BLUES_MAP
} from '@fretstop/music-theory'
import { useNotationState } from './useNotationState'

type ScaleOrArpeggioResult = {
  scaleDefinition: ScaleDefinition
}

export const useScaleOrArpeggio = (): ScaleOrArpeggioResult => {
  const { patternKind, scaleType, tonality, arpeggioType, modeEnabled, mode } =
    useNotationState()

  return useMemo(() => {
    if (
      patternKind === PatternKind.ARPEGGIO ||
      patternKind === PatternKind.TRIAD
    ) {
      const arpType =
        arpeggioType ??
        (patternKind === PatternKind.TRIAD
          ? ArpeggioType.MAJOR_TRIAD
          : ArpeggioType.MAJOR_SEVENTH)

      const def = ARPEGGIO_DEFINITIONS[arpType]
      const scaleDefinition: ScaleDefinition = {
        name: def.name,
        activeDegrees: def.activeDegrees.map(degree => ({
          degree,
          alteration: def.degreeAlterations[degree] ?? 0
        })),
        pitchToDegree: new Map()
      }
      return { scaleDefinition }
    }

    if (scaleType === ScaleType.MODE || modeEnabled) {
      const modeDef = MODE_DEFINITIONS[mode as Mode]
      return { scaleDefinition: modeDef }
    }

    if (scaleType === ScaleType.DIATONIC) {
      const def = TONALITY_SCALE_MAP[tonality as Tonality]
      return { scaleDefinition: def }
    }

    if (scaleType === ScaleType.PENTATONIC) {
      const def = TONALITY_PENTATONIC_MAP[tonality as Tonality]
      return { scaleDefinition: def }
    }

    if (scaleType === ScaleType.BLUES) {
      const def = TONALITY_BLUES_MAP[tonality as Tonality]
      return { scaleDefinition: def }
    }

    return {
      scaleDefinition:
        SCALE_DEFINITIONS[scaleType as ScaleType] ??
        TONALITY_SCALE_MAP[tonality as Tonality] ??
        MODE_DEFINITIONS[Mode.IONIAN]
    }
  }, [patternKind, scaleType, tonality, arpeggioType, modeEnabled, mode])
}
