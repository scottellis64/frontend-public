import React, { useMemo, useEffect, useState, useCallback } from 'react'
import { Box, styled, useTheme } from '@mui/material'
import {
  DegreeIdentity,
  Mode,
  PatternKind,
  PitchClass,
  ScaleType,
  Tonality
} from '@fretstop/types'

import type {
  ScaleDefinition,
  StringNumber,
  PatternGeometry
} from '@fretstop/types'

import {
  renderPattern,
  pitchAt,
  resolveDegreeToPitch,
  midiToPitch,
  findFretsForPitch,
  CHROMATIC_SCALE,
  NOTE_TO_SEMITONE,
  MAJOR_DEGREE_OFFSETS,
  getPatternForDegree,
  isPatternValidForScale
} from '@fretstop/music-theory'

import { useFretboardResize } from 'hooks'

import type { GuitarTheme } from 'themes'

interface FretboardProps {
  id: string
  height?: number
  fretWidth?: number
  guitarNutWidth?: number
  // Redux state props
  rootPitchClass: PitchClass
  useNashville: boolean
  showFretNumbers: boolean
  patternKind: PatternKind
  tonality: Tonality
  scaleType: ScaleType
  mode?: Mode
  modeEnabled?: boolean
  orientation: 'horizontal' | 'vertical'
  handedness: 'right' | 'left'
  geometry: PatternGeometry | null | undefined
  scaleDefinition: ScaleDefinition
  onGeometryChange: (geometryId: string | null) => void
}

const FretboardBox = styled(Box)<{
  height: number
  orientation: 'horizontal' | 'vertical'
}>(({ height = 300, orientation = 'horizontal' }) => ({
  backgroundColor: '#ffffff',
  display: 'flex',
  flexDirection: orientation === 'vertical' ? 'column' : 'row',
  justifyContent: 'center',
  alignItems: 'center',
  height: orientation === 'vertical' ? '100%' : `${height}px`,
  width: orientation === 'vertical' ? `${height}px` : '100%'
}))

const GuitarNut = styled(Box)<{
  width: number
  orientation: 'horizontal' | 'vertical'
}>(({ width = 10, orientation = 'horizontal' }) => ({
  backgroundColor: '#B9C0C6',
  width: orientation === 'vertical' ? '100%' : `${width}px`,
  height: orientation === 'vertical' ? `${width}px` : '100%',
  position: 'relative',
  zIndex: 2
}))

const GuitarNeckBox = styled(Box)<{
  width?: number
  orientation: 'horizontal' | 'vertical'
  handedness?: 'right' | 'left'
}>(({ width = 100, orientation = 'horizontal', handedness = 'right' }) => ({
  display: 'flex',
  width: orientation === 'vertical' ? '100%' : `${width}%`,
  minWidth: orientation === 'vertical' ? '0' : '667px',
  height: orientation === 'vertical' ? `${width}%` : '100%',
  minHeight: orientation === 'vertical' ? '667px' : '0',
  flexDirection: orientation === 'vertical' ? 'column' : 'row',
  justifyContent:
    orientation === 'vertical'
      ? 'flex-start'
      : handedness === 'left'
        ? 'flex-end'
        : 'center',
  alignItems: 'center',
  backgroundColor: '#3E4349'
}))

const FretboardSectionContainer = styled(Box)<{
  width: number
  orientation: 'horizontal' | 'vertical'
}>(({ width = 100, orientation = 'horizontal' }) => ({
  display: 'flex',
  width: orientation === 'vertical' ? '100%' : `${width}px`,
  height: orientation === 'vertical' ? `${width}px` : '100%',
  flexGrow: orientation === 'vertical' ? 1 : 0,
  flexShrink: orientation === 'vertical' ? 1 : 0,
  zIndex: 1,
  flexDirection: orientation === 'vertical' ? 'row' : 'column',
  flexWrap: 'wrap',
  justifyContent: 'space-between',
  position: 'relative'
}))

enum MarkerType {
  NONE = 0,
  SINGLE,
  DOUBLE
}

const GuitarStringBox = styled(Box)<{
  height: number
  orientation: 'horizontal' | 'vertical'
}>(({ height = 3, orientation = 'horizontal' }) => ({
  marginTop: orientation === 'vertical' ? '0' : '3px',
  marginBottom: orientation === 'vertical' ? '0' : '3px',
  marginLeft: orientation === 'vertical' ? '3px' : '0',
  marginRight: orientation === 'vertical' ? '3px' : '0',
  height: orientation === 'vertical' ? '100%' : `${height}px`,
  width: orientation === 'vertical' ? `${height}px` : '100%',
  backgroundColor: '#EDEDEE',
  zIndex: 2,
  position: 'relative'
}))

const FretContainerBox = styled(Box)<{
  width: number
  orientation: 'horizontal' | 'vertical'
}>(({ width = 100, orientation = 'horizontal' }) => ({
  width: orientation === 'vertical' ? '100%' : `${width}px`,
  height: orientation === 'vertical' ? `${width}px` : '100%',
  flexGrow: 0,
  flexShrink: 0,
  zIndex: 1,
  backgroundColor: '#B9C0C6'
}))

const FretMarkerBox = styled(Box)(() => ({
  width: '100%',
  height: '100%',
  position: 'absolute',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  alignItems: 'center'
}))

const FretNumberBox = styled(Box)<{
  width: number
  orientation: 'horizontal' | 'vertical'
}>(({ width, orientation = 'horizontal' }) => ({
  width: orientation === 'vertical' ? '100%' : `${width}px`,
  height: orientation === 'vertical' ? `${width}px` : 'auto',
  flexGrow: orientation === 'vertical' ? 1 : 0,
  flexShrink: orientation === 'vertical' ? 1 : 0,
  textAlign: 'center',
  fontSize: '11px',
  color: '#666',
  paddingTop: orientation === 'vertical' ? '0' : '4px',
  paddingLeft: orientation === 'vertical' ? '4px' : '0',
  display: orientation === 'vertical' ? 'flex' : 'block',
  alignItems: orientation === 'vertical' ? 'center' : undefined,
  justifyContent: orientation === 'vertical' ? 'center' : undefined,
  userSelect: 'none'
}))

const GUITAR_STRINGS: StringNumber[] = [1, 2, 3, 4, 5, 6]

const StyledNoteBadge = styled(Box, {
  shouldForwardProp: prop =>
    !['inPattern', 'ghost', 'clickable', 'isDiatonic'].includes(prop as string)
})<{
  inPattern: boolean
  ghost?: boolean
  clickable?: boolean
  isDiatonic?: boolean
  theme: any
}>(({ inPattern, ghost, clickable, isDiatonic = true, theme }) => {
  const notebadgeColors = (theme as GuitarTheme).fretboard.notebadge

  const getBackgroundColor = () => {
    if (ghost) return 'rgba(255, 255, 255, 0.5)'
    if (inPattern) {
      return isDiatonic
        ? notebadgeColors.selectedDiatonic
        : notebadgeColors.selectedNonDiatonic
    }
    return notebadgeColors.unselected
  }

  const getHoverBackgroundColor = () => {
    if (inPattern) {
      return isDiatonic
        ? notebadgeColors.selectedDiatonic.replace('0.9', '1')
        : notebadgeColors.selectedNonDiatonic.replace('0.9', '1')
    }
    return notebadgeColors.unselected.replace('0.9', '1')
  }

  return {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    backgroundColor: getBackgroundColor(),
    color: '#000',
    borderRadius: '50%',
    width: '24px',
    height: '24px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '12px',
    fontWeight: 'bold',
    zIndex: 5,
    border: '1px solid #ccc',
    cursor: clickable ? 'pointer' : 'default',
    '&:hover': clickable
      ? {
          backgroundColor: getHoverBackgroundColor()
        }
      : {}
  }
})

type NoteBadgeProps = {
  label: string
  inPattern: boolean
  ghost?: boolean
  clickable?: boolean
  dataTestId?: string
  isDiatonic?: boolean
  onClick?: () => void
}

const NoteBadge: React.FC<NoteBadgeProps> = ({
  label,
  inPattern,
  ghost,
  clickable,
  dataTestId,
  isDiatonic,
  onClick
}) => {
  const theme = useTheme()

  if (!label) return null

  return (
    <StyledNoteBadge
      inPattern={inPattern}
      ghost={ghost}
      data-testid={dataTestId}
      isDiatonic={isDiatonic}
      clickable={clickable ?? !!onClick}
      theme={theme}
      onClick={onClick}
    >
      {label}
    </StyledNoteBadge>
  )
}

const stringHeights = [1, 1.25, 1.5, 2, 2.5, 3]

const getFretMarkerType = (fretIndex: number): MarkerType => {
  const fretMarkerRelativeIndex = (fretIndex - 1) % 12
  if (
    fretMarkerRelativeIndex === 2 ||
    fretMarkerRelativeIndex === 4 ||
    fretMarkerRelativeIndex === 6
  ) {
    return MarkerType.SINGLE
  }

  if (fretMarkerRelativeIndex === 11) {
    return MarkerType.DOUBLE
  }

  return MarkerType.NONE
}

type NoteMarker = {
  string: number
  fret: number
  degree: DegreeIdentity
  pitchClass: PitchClass
  isPattern: boolean
  isDiatonic: boolean
}

const buildMarkerMap = (markers: NoteMarker[]) => {
  const map = new Map<string, NoteMarker>()
  markers.forEach(m => {
    map.set(`${m.string}-${m.fret}`, m)
  })
  return map
}

// todo: this should not be needed here in the UI
// not used for now but leaving here in case this fixes an edge case
function dedupePatternMarkers(markers: NoteMarker[]) {
  const map = new Map<string, NoteMarker>()

  for (const m of markers) {
    const key = `${m.pitchClass}-${m.degree.degree}-${m.degree.alteration}`

    const existing = map.get(key)
    if (!existing) {
      map.set(key, m)
      continue
    }

    // Prefer higher string (numerically lower)
    if (m.string < existing.string) {
      map.set(key, m)
    } else if (m.string === existing.string && m.fret < existing.fret) {
      map.set(key, m)
    }
  }

  return [...map.values()]
}

const formatNoteLabel = (
  marker: NoteMarker | null | undefined,
  useNashville: boolean
) => {
  if (!marker) return ''
  if (!useNashville) return marker.pitchClass

  const { degree: degreeNumber, alteration } = marker.degree

  const accidental = alteration === -1 ? '♭' : alteration === 1 ? '♯' : ''
  return `${accidental}${degreeNumber}`
}

const GuitarString: React.FC<{
  stringIndex: number
  orientation: 'horizontal' | 'vertical'
}> = ({ stringIndex, orientation }) => {
  return (
    <GuitarStringBox
      height={stringHeights[stringIndex]}
      orientation={orientation}
    />
  )
}

const FretMarker: React.FC<{ markerType: MarkerType; fretWidth: number }> = ({
  markerType,
  fretWidth
}) => {
  const iconSize = Math.min(fretWidth * 0.4, 24)
  return (
    <FretMarkerBox>
      <Box
        sx={{
          margin: 'auto',
          opacity: '30%',
          borderRadius: '50%',
          width: iconSize,
          height: iconSize,
          backgroundColor: '#fff'
        }}
      />
      {markerType === MarkerType.DOUBLE && (
        <Box
          sx={{
            margin: 'auto',
            opacity: '30%',
            borderRadius: '50%',
            width: iconSize,
            height: iconSize,
            backgroundColor: '#fff'
          }}
        />
      )}
    </FretMarkerBox>
  )
}

type TargetPatternResolver = (
  marker: NoteMarker | undefined
) => string | undefined

const FretSection: React.FC<{
  fretboardId: string
  fretWidth: number
  fretIndex: number
  scaleMarkerMap: Map<string, NoteMarker>
  patternMarkerMap: Map<string, NoteMarker>
  patternEnabled: boolean
  resolveTargetPattern: TargetPatternResolver
  isInPattern: (string: number, fret: number) => boolean
  useNashville: boolean
  scaleDefinition: ScaleDefinition
  onNoteClick: (string: number, fret: number) => void
  orientation: 'horizontal' | 'vertical'
  handedness: 'right' | 'left'
}> = ({
  fretWidth,
  fretIndex,
  scaleMarkerMap,
  patternMarkerMap,
  patternEnabled,
  resolveTargetPattern,
  useNashville,
  onNoteClick,
  orientation
}) => {
  const markerType: MarkerType = getFretMarkerType(fretIndex)

  // String order depends on orientation only
  const stringIndices =
    orientation === 'vertical'
      ? [5, 4, 3, 2, 1, 0] // Vertical: always 6 on left/top, 1 on right/bottom (regardless of handedness)
      : [0, 1, 2, 3, 4, 5] // Horizontal: always 1 on top, 6 on bottom (regardless of handedness)

  return (
    <FretboardSectionContainer width={fretWidth} orientation={orientation}>
      {stringIndices.map(idx => {
        const stringNumber = idx + 1
        const patternMarker = patternMarkerMap.get(
          `${stringNumber}-${fretIndex}`
        )
        const scaleMarker = scaleMarkerMap.get(`${stringNumber}-${fretIndex}`)
        const marker = patternEnabled
          ? (patternMarker ?? scaleMarker)
          : scaleMarker
        const targetPattern =
          marker && stringNumber === 6
            ? resolveTargetPattern(marker)
            : undefined
        const clickable = !!marker && stringNumber === 6 && !!targetPattern
        const label = marker ? formatNoteLabel(marker, useNashville) : ''
        const inPattern = patternEnabled && !!patternMarker

        return (
          <Box
            key={`F${fretIndex}-S${stringNumber}-${idx}`}
            sx={{
              position: 'relative',
              minHeight:
                orientation === 'vertical' ? '0' : stringHeights[idx] + 8,
              minWidth:
                orientation === 'vertical' ? stringHeights[idx] + 8 : '0'
            }}
          >
            <GuitarString stringIndex={idx} orientation={orientation} />
            <NoteBadge
              label={label}
              inPattern={inPattern}
              clickable={clickable}
              isDiatonic={marker?.isDiatonic ?? true}
              dataTestId={
                inPattern
                  ? 'pattern-marker'
                  : marker
                    ? 'note-marker'
                    : undefined
              }
              onClick={
                clickable
                  ? () => onNoteClick(stringNumber, fretIndex)
                  : undefined
              }
            />
          </Box>
        )
      })}
      {markerType !== MarkerType.NONE && (
        <FretMarker markerType={markerType} fretWidth={fretWidth} />
      )}
    </FretboardSectionContainer>
  )
}

const OpenNotes: React.FC<{
  scaleMarkerMap: Map<string, NoteMarker>
  patternMarkerMap: Map<string, NoteMarker>
  patternEnabled: boolean
  resolveTargetPattern: TargetPatternResolver
  isInPattern: (string: number, fret: number) => boolean
  useNashville: boolean
  onNoteClick: (string: number, fret: number) => void
  scaleDefinition: ScaleDefinition
  orientation: 'horizontal' | 'vertical'
  handedness: 'right' | 'left'
}> = ({
  scaleMarkerMap,
  patternMarkerMap,
  patternEnabled,
  resolveTargetPattern,
  useNashville,
  onNoteClick,
  orientation
}) => {
  // String order depends on orientation only
  const stringIndices =
    orientation === 'vertical'
      ? [5, 4, 3, 2, 1, 0] // Vertical: always 6 on left/top, 1 on right/bottom (regardless of handedness)
      : [0, 1, 2, 3, 4, 5] // Horizontal: always 1 on top, 6 on bottom (regardless of handedness)

  return (
    <Box
      sx={{
        position: 'relative',
        height: orientation === 'vertical' ? '30px' : '100%',
        width: orientation === 'vertical' ? '100%' : '30px',
        display: 'flex',
        flexDirection: orientation === 'vertical' ? 'row' : 'column',
        justifyContent: 'space-between',
        backgroundColor: 'antiquewhite',
        zIndex: 3
      }}
    >
      {stringIndices.map(idx => {
        const stringNumber = idx + 1
        const patternMarker = patternMarkerMap.get(`${stringNumber}-0`)
        const scaleMarker = scaleMarkerMap.get(`${stringNumber}-0`)
        const marker = patternEnabled
          ? (patternMarker ?? scaleMarker)
          : scaleMarker
        const targetPattern =
          marker && stringNumber === 6
            ? resolveTargetPattern(marker)
            : undefined
        const clickable = !!marker && stringNumber === 6 && !!targetPattern
        const label = marker && formatNoteLabel(marker, useNashville)
        const inPattern = patternEnabled && !!patternMarker

        return (
          <Box
            key={`open-${idx}`}
            sx={{
              position: 'relative',
              height:
                orientation === 'vertical' ? '100%' : stringHeights[idx] + 6,
              width:
                orientation === 'vertical' ? stringHeights[idx] + 6 : 'auto',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <NoteBadge
              label={label ?? ''}
              inPattern={inPattern}
              clickable={clickable}
              isDiatonic={marker?.isDiatonic ?? true}
              dataTestId={
                inPattern ? 'pattern-marker' : label ? 'note-marker' : undefined
              }
              onClick={
                clickable ? () => onNoteClick(stringNumber, 0) : undefined
              }
            />
          </Box>
        )
      })}
    </Box>
  )
}

export function RefactorFretboard({
  id,
  height = 150,
  fretWidth = 2,
  guitarNutWidth = 10,
  rootPitchClass,
  useNashville,
  showFretNumbers,
  patternKind,
  tonality,
  scaleType,
  mode,
  modeEnabled,
  orientation,
  handedness,
  geometry,
  scaleDefinition,
  onGeometryChange: setPatternGeometryId
}: FretboardProps) {
  const [isMeasuring, setIsMeasuring] = useState(true)
  const [patternEnabled, setPatternEnabled] = useState(true)
  const { fretWidths, neckRef } = useFretboardResize({ fretboardId: id })

  const scalePitchToDegree = useMemo(() => {
    const map = new Map<PitchClass, DegreeIdentity>()
    const rootSemitone = NOTE_TO_SEMITONE[rootPitchClass]

    // Build map by directly calculating pitch from each degree identity
    // This correctly handles scales with multiple alterations of the same degree (e.g., blues scales)
    scaleDefinition.activeDegrees.forEach(degreeIdentity => {
      const semitone =
        (rootSemitone +
          MAJOR_DEGREE_OFFSETS[degreeIdentity.degree] +
          degreeIdentity.alteration +
          12) %
        12
      const pitch = CHROMATIC_SCALE[semitone]
      map.set(pitch, degreeIdentity)
    })
    return map
  }, [rootPitchClass, scaleDefinition])

  const resolveTargetPattern = useCallback<TargetPatternResolver>(
    marker => {
      if (!marker) return undefined
      return getPatternForDegree({
        degree: marker.degree,
        tonality,
        scaleType,
        mode,
        modeEnabled
      })
    },
    [tonality, scaleType, mode, modeEnabled]
  )

  const patternMarkers: NoteMarker[] = useMemo(() => {
    const totalFrets = Math.max((fretWidths.length || 0) + 1, 22)

    // Triads: render as harmonic structures on a defined string set with degree subset.
    if (patternKind === PatternKind.TRIAD && patternEnabled) {
      const degrees = scaleDefinition.activeDegrees
      const markers: NoteMarker[] = []
      GUITAR_STRINGS.forEach(stringNumber => {
        degrees.forEach(degreeIdentity => {
          const pitch = resolveDegreeToPitch(
            rootPitchClass,
            degreeIdentity.degree,
            scaleDefinition
          )
          const frets = findFretsForPitch(stringNumber, pitch)
          const fret = frets.find(f => f >= 0 && f < totalFrets)
          if (typeof fret === 'number') {
            markers.push({
              string: stringNumber,
              fret,
              degree: degreeIdentity,
              pitchClass: pitch,
              isPattern: true,
              isDiatonic: true
            })
          }
        })
      })
      return markers

      // return dedupePatternMarkers(markers)
    }

    if (!geometry || !patternEnabled) return []

    // Validate that the pattern is compatible with the current scale before rendering
    // (e.g., pattern 7F is invalid for minor blues)
    if (
      !isPatternValidForScale(
        geometry.id,
        scaleType,
        tonality,
        mode,
        modeEnabled
      )
    ) {
      // Pattern is invalid for this scale - return empty array
      // The auto-switch effect in PatternGeometrySelect will clear the invalid pattern
      return []
    }

    // Render the base pattern using the proven renderPattern function
    const basePattern = renderPattern({
      geometry,
      rootPitchClass,
      scaleDefinition
    }).map(m => ({
      ...m,
      pitchClass: midiToPitch(pitchAt(m.string, m.fret)).pitchClass
    }))

    // Replicate pattern at octave positions (every 12 frets)
    const allPatternMarkers: NoteMarker[] = []
    const octaveOffsets = [-24, -12, 0, 12, 24, 36] // Cover full fretboard range

    octaveOffsets.forEach(octaveOffset => {
      basePattern.forEach(marker => {
        const transposedFret = marker.fret + octaveOffset

        // Only include frets within the visible range
        if (transposedFret < 0 || transposedFret >= totalFrets) return

        allPatternMarkers.push({
          string: marker.string,
          fret: transposedFret,
          pitchClass: marker.pitchClass,
          degree: marker.degree,
          isDiatonic: marker.isDiatonic,
          isPattern: true
        })
      })
    })

    // Deduplicate markers at same string/fret position
    const deduped = new Map<string, NoteMarker>()
    allPatternMarkers.forEach(marker => {
      const key = `${marker.string}-${marker.fret}`
      if (!deduped.has(key)) {
        deduped.set(key, marker)
      }
    })

    return Array.from(deduped.values())
  }, [
    geometry,
    rootPitchClass,
    scaleDefinition,
    patternEnabled,
    patternKind,
    fretWidths.length,
    scaleType,
    tonality
  ])

  const patternMarkerMap = useMemo(
    () => buildMarkerMap(patternMarkers),
    [patternMarkers]
  )

  // Map pitch classes to scale degrees
  // All scale markers across visible frets (including open)
  const scaleMarkers: NoteMarker[] = useMemo(() => {
    if (patternKind === PatternKind.TRIAD) {
      // For triads, reuse pattern markers as the active harmonic structure.
      return patternMarkers
    }
    // Generate scale markers across all frets, regardless of pattern selection
    const totalFrets = Math.max((fretWidths.length || 0) + 1, 22)
    const out: NoteMarker[] = []
    for (const stringNumber of GUITAR_STRINGS) {
      for (let fret = 0; fret < totalFrets; fret += 1) {
        const pc = midiToPitch(pitchAt(stringNumber, fret)).pitchClass
        const degree = scalePitchToDegree.get(pc)
        if (degree) {
          out.push({
            string: stringNumber,
            fret,
            degree,
            pitchClass: pc,
            isPattern: false,
            isDiatonic: true
          })
        }
      }
    }
    // Keep all scale placements; styling handles active vs inactive.
    return out
  }, [patternKind, fretWidths.length, scalePitchToDegree, patternMarkers])

  const scaleMarkerMap = useMemo(
    () => buildMarkerMap(scaleMarkers),
    [scaleMarkers]
  )

  useEffect(() => {
    if (!geometry) {
      // eslint-disable-next-line no-console
      console.log(
        'Fretboard markers: geometry missing; patternKind=',
        patternKind
      )
      return
    }
    const patternByString: Record<number, number> = {}
    patternMarkers.forEach(m => {
      patternByString[m.string] = (patternByString[m.string] ?? 0) + 1
    })
    const scaleByString: Record<number, number> = {}
    const scaleByDegree: Record<string, number> = {}
    let spanMin = Number.POSITIVE_INFINITY
    let spanMax = Number.NEGATIVE_INFINITY
    scaleMarkers.forEach(m => {
      scaleByString[m.string] = (scaleByString[m.string] ?? 0) + 1
      const degreeKey = `${m.degree.degree}:${m.degree.alteration}`
      scaleByDegree[degreeKey] = (scaleByDegree[degreeKey] ?? 0) + 1
      spanMin = Math.min(spanMin, m.fret)
      spanMax = Math.max(spanMax, m.fret)
    })
  }, [
    geometry?.id,
    scaleDefinition.name,
    rootPitchClass,
    patternKind,
    patternMarkers,
    scaleMarkers
  ])

  const isInPattern = useCallback(
    (string: number, fret: number) =>
      patternEnabled && patternMarkerMap.has(`${string}-${fret}`),
    [patternEnabled, patternMarkerMap]
  )

  useEffect(() => {
    if (fretWidths.length > 0) {
      setIsMeasuring(false)
    }
  }, [fretWidths])

  // Ensure pattern re-enables when changing geometry or scale
  useEffect(() => {
    setPatternEnabled(true)
  }, [geometry?.id, scaleDefinition.name])

  const handleNoteClick = (string: number, fret: number) => {
    if (string !== 6) return
    const marker =
      patternMarkerMap.get(`${string}-${fret}`) ??
      scaleMarkerMap.get(`${string}-${fret}`)
    if (!marker) return
    const targetPattern = resolveTargetPattern(marker)
    if (!targetPattern) return
    if (geometry?.id === targetPattern && patternEnabled) {
      // Toggle off by clearing the pattern selection
      setPatternGeometryId(null)
      return
    }
    setPatternEnabled(true)
    setPatternGeometryId(targetPattern as any)
  }

  // Render fretboard components in the right order based on handedness
  const openNotesComponent = (
    <OpenNotes
      scaleMarkerMap={scaleMarkerMap}
      patternMarkerMap={patternMarkerMap}
      patternEnabled={patternEnabled}
      resolveTargetPattern={resolveTargetPattern}
      isInPattern={isInPattern}
      useNashville={useNashville}
      scaleDefinition={scaleDefinition}
      onNoteClick={handleNoteClick}
      orientation={orientation}
      handedness={handedness}
    />
  )

  const guitarNutComponent = (
    <GuitarNut width={guitarNutWidth} orientation={orientation} />
  )

  // For left-handed modes, reverse the order of frets
  const fretsToRender =
    handedness === 'left' ? [...fretWidths].reverse() : fretWidths

  const guitarNeckComponent = (
    <GuitarNeckBox
      ref={neckRef}
      orientation={orientation}
      handedness={handedness}
    >
      {fretsToRender.map((width, index) => {
        // Calculate the actual fret index based on whether we reversed the array
        const actualFretIndex =
          handedness === 'left' ? fretWidths.length - index : index + 1

        return (
          <React.Fragment key={`fret-${index}`}>
            <FretSection
              fretboardId={id}
              fretWidth={width}
              fretIndex={actualFretIndex}
              scaleMarkerMap={scaleMarkerMap}
              patternMarkerMap={patternMarkerMap}
              patternEnabled={patternEnabled}
              resolveTargetPattern={resolveTargetPattern}
              isInPattern={isInPattern}
              useNashville={useNashville}
              scaleDefinition={scaleDefinition}
              onNoteClick={handleNoteClick}
              orientation={orientation}
              handedness={handedness}
            />
            <FretContainerBox width={fretWidth} orientation={orientation} />
          </React.Fragment>
        )
      })}
    </GuitarNeckBox>
  )

  // Arrange components based on handedness
  const fretboardComponents =
    handedness === 'right' ? (
      <>
        {openNotesComponent}
        {guitarNutComponent}
        {guitarNeckComponent}
      </>
    ) : (
      <>
        {guitarNeckComponent}
        {guitarNutComponent}
        {openNotesComponent}
      </>
    )

  // Always render the fretboard - even without a pattern selected, we show the scale
  return (
    <Box
      sx={{
        position: 'relative',
        width: orientation === 'vertical' ? `${height}px` : '100%',
        height: orientation === 'vertical' ? '100%' : 'auto',
        visibility: isMeasuring ? 'hidden' : 'visible',
        '&::before': isMeasuring
          ? {
              content: '""',
              display: 'block',
              width: orientation === 'vertical' ? '100%' : '100%',
              paddingTop:
                orientation === 'vertical' ? '0' : `${(height / 667) * 100}%`
            }
          : {}
      }}
    >
      <Box
        sx={{
          display: 'flex',
          flexDirection: orientation === 'vertical' ? 'row' : 'column',
          alignItems: orientation === 'vertical' ? 'flex-start' : 'stretch',
          width: '100%',
          height: '100%'
        }}
      >
        <FretboardBox height={height} orientation={orientation}>
          {fretboardComponents}
        </FretboardBox>
        {showFretNumbers && (
          <Box
            sx={{
              display: 'flex',
              flexDirection:
                orientation === 'horizontal' && handedness === 'left'
                  ? 'row-reverse'
                  : orientation === 'vertical'
                    ? 'column'
                    : 'row',
              justifyContent: 'center',
              alignItems: 'center',
              width: orientation === 'vertical' ? 'auto' : '100%',
              height: orientation === 'vertical' ? '100%' : 'auto'
            }}
          >
            {/* For vertical left-handed, reorder spacers to match fretboard layout */}
            {orientation === 'vertical' && handedness === 'left' ? (
              <>
                {/* Fret numbers first */}
                <Box
                  sx={{
                    display: 'flex',
                    width: 'auto',
                    height: '100%',
                    flexDirection: 'column-reverse',
                    justifyContent: 'flex-start',
                    alignItems: 'center'
                  }}
                >
                  {fretWidths.map((width, index) => {
                    const fretNumber = index + 1
                    return (
                      <React.Fragment key={`fret-number-${index}`}>
                        <FretNumberBox width={width} orientation={orientation}>
                          {fretNumber}
                        </FretNumberBox>
                        <Box
                          sx={{
                            width: '100%',
                            height: `${fretWidth}px`,
                            flexGrow: 0,
                            flexShrink: 0
                          }}
                        />
                      </React.Fragment>
                    )
                  })}
                </Box>
                {/* Spacer for guitar nut */}
                <Box
                  sx={{
                    width: 'auto',
                    height: `${guitarNutWidth}px`
                  }}
                />
                {/* Spacer for open notes area */}
                <Box
                  sx={{
                    width: 'auto',
                    height: '30px'
                  }}
                />
              </>
            ) : (
              <>
                {/* Standard layout for right-handed and horizontal left-handed */}
                {/* Spacer for open notes area */}
                <Box
                  sx={{
                    width: orientation === 'vertical' ? 'auto' : '30px',
                    height: orientation === 'vertical' ? '30px' : 'auto'
                  }}
                />
                {/* Spacer for guitar nut */}
                <Box
                  sx={{
                    width:
                      orientation === 'vertical'
                        ? 'auto'
                        : `${guitarNutWidth}px`,
                    height:
                      orientation === 'vertical'
                        ? `${guitarNutWidth}px`
                        : 'auto'
                  }}
                />
                {/* Fret numbers */}
                <Box
                  sx={{
                    display: 'flex',
                    width: orientation === 'vertical' ? 'auto' : 'auto',
                    height: orientation === 'vertical' ? '100%' : 'auto',
                    flexDirection:
                      orientation === 'vertical' ? 'column' : 'row',
                    justifyContent:
                      orientation === 'vertical' ? 'flex-start' : 'flex-start',
                    alignItems: 'center'
                  }}
                >
                  {fretWidths.map((width, index) => {
                    const fretNumber =
                      handedness === 'left' && orientation === 'horizontal'
                        ? fretWidths.length - index
                        : index + 1
                    const fretWidthForNumber =
                      handedness === 'left' && orientation === 'horizontal'
                        ? fretWidths[fretWidths.length - 1 - index]
                        : width

                    return (
                      <React.Fragment key={`fret-number-${index}`}>
                        <FretNumberBox
                          width={fretWidthForNumber}
                          orientation={orientation}
                        >
                          {fretNumber}
                        </FretNumberBox>
                        <Box
                          sx={{
                            width:
                              orientation === 'vertical'
                                ? '100%'
                                : `${fretWidth}px`,
                            height:
                              orientation === 'vertical'
                                ? `${fretWidth}px`
                                : 'auto',
                            flexGrow: 0,
                            flexShrink: 0
                          }}
                        />
                      </React.Fragment>
                    )
                  })}
                </Box>
              </>
            )}
          </Box>
        )}
      </Box>
    </Box>
  )
}
