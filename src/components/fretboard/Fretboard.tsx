import React, { useState, useEffect } from 'react'
import { Box, styled } from '@mui/material'

import { getNashvilleNumber, getNoteAtFret } from 'utils'
import { PearlIcon } from './icons/PearlIcon'
import { useFretboardDispatch, useFretboardResize } from 'hooks'
import { STANDARD_TUNING, Note, ScaleType, ERelativePattern } from 'types'
import { NoteTooltip } from 'controls'

interface FretboardProps {
  id: string
  height?: number
  fretWidth?: number
  guitarNutWidth?: number
}

interface FretboardBoxProps {
  height: number
}

const FretboardBox = styled(Box)<FretboardBoxProps>(({ height = 300 }) => ({
  backgroundColor: '#ffffff',
  display: 'flex',
  flexDirection: 'row',
  justifyContent: 'center',
  alignItems: 'center',
  height: `${height}px`,
  width: '100%'
}))

const GuitarNut = styled(Box)<{ width: number }>(({ width = 10 }) => ({
  backgroundColor: '#B9C0C6',
  width: `${width}px`,
  height: '100%',
  position: 'relative',
  zIndex: 2
}))

interface GuitarNeckBoxProps {
  width?: number
}

const GuitarNeckBox = styled(Box)<GuitarNeckBoxProps>(({ width = 100 }) => ({
  display: 'flex',
  width: `${width}%`,
  minWidth: '667px',
  height: '100%',
  flexDirection: 'row',
  justifyContent: 'center',
  alignItems: 'center',
  backgroundColor: '#3E4349'
}))

interface FretboardSectionContainerProps {
  width: number
}

const FretboardSectionContainer = styled(Box)<FretboardSectionContainerProps>(
  ({ width = 100 }) => ({
    display: 'flex',
    width: `${width}px`,
    zIndex: 1,
    height: '100%',
    flexDirection: 'column',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    position: 'relative'
  })
)

enum MarkerType {
  NONE = 0,
  SINGLE,
  DOUBLE
}

interface GuitarStringBoxProps {
  height: number
}

const GuitarStringBox = styled(Box)<GuitarStringBoxProps>(({ height = 3 }) => ({
  marginTop: '3px',
  marginBottom: '3px',
  height: `${height}px`,
  width: '100%',
  backgroundColor: '#EDEDEE',
  zIndex: 2,
  position: 'relative'
}))

interface GuitarStringProps {
  stringIndex: number
}

const stringHeights = [1, 1.25, 1.5, 2, 2.5, 3]

const GuitarString: React.FC<GuitarStringProps> = ({ stringIndex }) => {
  return <GuitarStringBox height={stringHeights[stringIndex]} />
}

interface FretContainerBoxProps {
  width: number
}

const FretContainerBox = styled(Box)<FretContainerBoxProps>(
  ({ width = 100 }) => ({
    width: `${width}px`,
    height: '100%',
    zIndex: 1,
    backgroundColor: '#B9C0C6'
  })
)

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

interface FretMarkerProps {
  markerType: MarkerType
  fretWidth: number
}

const FretMarkerBox = styled(Box)(() => ({
  width: '100%',
  height: '100%',
  position: 'absolute',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  alignItems: 'center'
}))

const FretMarker: React.FC<FretMarkerProps> = ({ markerType, fretWidth }) => {
  const iconSize = Math.min(fretWidth * 0.4, 24) // Scale with fret width but cap at 24px
  return (
    <FretMarkerBox>
      <PearlIcon
        sx={{ margin: 'auto', opacity: '30%', fontSize: `${iconSize}px` }}
      />
      {markerType === MarkerType.DOUBLE && (
        <PearlIcon
          sx={{ margin: 'auto', opacity: '30%', fontSize: `${iconSize}px` }}
        />
      )}
    </FretMarkerBox>
  )
}

interface FretSectionProps {
  fretboardId: string
  fretWidth: number
  fretIndex: number
  notes: Note[]
  getDisplayValue: (note: Note) => string
  rootNote: Note
  scaleType: ScaleType
  isArpeggio: boolean
  isCagedPattern?: boolean
  isInERelativePattern: (stringNum: number, fretNum: number) => boolean
  eRelativePattern?: ERelativePattern
  useNashville?: boolean
}

const FretSection: React.FC<FretSectionProps> = ({
  fretboardId,
  fretWidth,
  fretIndex,
  getDisplayValue,
  rootNote,
  scaleType,
  useNashville
}) => {
  const markerType: MarkerType = getFretMarkerType(fretIndex)
  const shouldDisplayNotes = Boolean(rootNote && scaleType)

  return (
    <FretboardSectionContainer width={fretWidth}>
      {Array.from({ length: 6 }, (_, index) => {
        const stringNote = STANDARD_TUNING[index] as Note
        const note = getNoteAtFret(stringNote, fretIndex)
        const displayValue = shouldDisplayNotes
          ? useNashville
            ? getNashvilleNumber(note, rootNote, scaleType, false)
            : getDisplayValue(note)
          : ''

        return (
          <Box
            key={`F${fretIndex}-S${stringNote}-${index}`}
            sx={{ position: 'relative' }}
          >
            <GuitarString stringIndex={index} />
            {displayValue && (
              <NoteTooltip
                fretboardId={fretboardId}
                stringIndex={index}
                fretIndex={fretIndex}
              />
            )}
          </Box>
        )
      })}
      {markerType !== MarkerType.NONE && (
        <FretMarker markerType={markerType} fretWidth={fretWidth} />
      )}
    </FretboardSectionContainer>
  )
}

const OpenNotesContainer = styled(Box)({
  position: 'relative',
  height: '100%',
  width: '30px',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between',
  backgroundColor: 'antiquewhite',
  zIndex: 3
})

interface OpenNotesProps {
  fretboardId: string
}

const OpenNotes: React.FC<OpenNotesProps> = ({ fretboardId }) => {
  const { rootNote, scaleType, useNashville, getDisplayValue } =
    useFretboardDispatch({ id: fretboardId })

  const shouldDisplayNotes = Boolean(rootNote && scaleType)

  return (
    <OpenNotesContainer>
      {Array.from({ length: 6 }, (_, index) => {
        const stringNote = STANDARD_TUNING[index] as Note
        const note = getNoteAtFret(stringNote, 0)
        const displayValue = shouldDisplayNotes
          ? useNashville
            ? getNashvilleNumber(note, rootNote, scaleType, false)
            : getDisplayValue(note)
          : ''

        return (
          <Box
            key={`open-${index}`}
            sx={{
              position: 'relative',
              height: stringHeights[index] + 6, // Add 6px to account for the 3px margin top and bottom
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            {displayValue && (
              <NoteTooltip
                fretboardId={fretboardId}
                stringIndex={index}
                fretIndex={0}
              />
            )}
          </Box>
        )
      })}
    </OpenNotesContainer>
  )
}

export function Fretboard({
  id,
  height = 150,
  fretWidth = 2,
  guitarNutWidth = 10
}: FretboardProps) {
  const [isMeasuring, setIsMeasuring] = useState(true)
  const {
    rootNote,
    scaleType,
    useNashville,
    getDisplayValue,
    isArpeggio,
    eRelativePattern,
    isInERelativePattern
  } = useFretboardDispatch({ id })

  const { fretWidths, neckRef } = useFretboardResize({ fretboardId: id })

  // Set measuring to false once we have fret widths
  useEffect(() => {
    if (fretWidths.length > 0) {
      setIsMeasuring(false)
    }
  }, [fretWidths])

  return (
    <Box
      sx={{
        position: 'relative',
        width: '100%',
        visibility: isMeasuring ? 'hidden' : 'visible',
        '&::before': isMeasuring
          ? {
              content: '""',
              display: 'block',
              width: '100%',
              paddingTop: `${(height / 667) * 100}%`
            }
          : {}
      }}
    >
      <FretboardBox height={height}>
        <OpenNotes fretboardId={id} />
        <GuitarNut width={guitarNutWidth} />
        <GuitarNeckBox ref={neckRef}>
          {fretWidths.map((width, index) => (
            <React.Fragment key={`fret-${index}`}>
              <FretSection
                fretboardId={id}
                fretWidth={width}
                fretIndex={index + 1}
                notes={STANDARD_TUNING}
                getDisplayValue={getDisplayValue}
                rootNote={rootNote}
                scaleType={scaleType}
                isArpeggio={isArpeggio}
                useNashville={useNashville}
                eRelativePattern={eRelativePattern}
                isInERelativePattern={isInERelativePattern}
              />
              <FretContainerBox width={fretWidth} />
            </React.Fragment>
          ))}
        </GuitarNeckBox>
      </FretboardBox>
    </Box>
  )
}
