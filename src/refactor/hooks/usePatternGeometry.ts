import { useMemo } from 'react'
import { PatternGeometry, PatternKind } from '@fretstop/types'
import { DIATONIC_GEOMETRIES } from '@fretstop/music-theory'
import { useNotationState } from './useNotationState'

export const usePatternGeometry = (): PatternGeometry | undefined => {
  const { patternKind, patternGeometryId } = useNotationState()

  return useMemo(() => {
    if (patternKind === PatternKind.TRIAD) {
      // Triads use harmonic string-set rendering, not box/CAGED geometry.
      return undefined
    }
    const source = DIATONIC_GEOMETRIES
    return source.find(p => p.id === patternGeometryId)
  }, [patternKind, patternGeometryId])
}

export type PatternGeometryOptions = {
  options: readonly PatternGeometry[]
  selected?: PatternGeometry
}

export const usePatternGeometryOptions = (): PatternGeometryOptions => {
  const { patternGeometryId } = useNotationState()

  const selected = useMemo(
    () => DIATONIC_GEOMETRIES.find(p => p.id === patternGeometryId),
    [patternGeometryId]
  )

  return { options: DIATONIC_GEOMETRIES, selected }
}
