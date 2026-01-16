import React from 'react'
import Chord from '@tombatossals/react-chords/lib/Chord'
import { Box, Typography, Paper } from '@mui/material'

export interface ChordData {
  frets: number[]
  fingers: number[]
  barres?: number[]
  capo?: boolean
}

export interface Instrument {
  strings: number
  fretsOnChord: number
  name: string
  tunings: {
    standard: string[]
  }
}

export interface ChordChartProps {
  chord: ChordData
  name?: string
  lite?: boolean
  height?: number
  width?: number
  tuning?: string[]
}

const instruments: Record<string, Instrument> = {
  guitar: {
    strings: 6,
    fretsOnChord: 4,
    name: 'guitar',
    tunings: {
      standard: ['E2', 'A2', 'D3', 'G3', 'B3', 'E4']
    }
  },
  ukulele: {
    strings: 4,
    fretsOnChord: 4,
    name: 'ukulele',
    tunings: {
      standard: ['G4', 'C4', 'E4', 'A4']
    }
  }
}

const defaultGuitarChord = {
  frets: [1, 3, 3, 2, 1, 1],
  fingers: [1, 3, 4, 2, 1, 1],
  barres: [],
  capo: false
}

export const ChordChart: React.FC<ChordChartProps> = ({
  chord = defaultGuitarChord,
  name = 'C',
  lite = false,
  height = 150,
  width = 120
}) => {
  const chordData = {
    frets: chord.frets,
    fingers: chord.fingers,
    barres: chord.barres || [],
    capo: chord.capo || false
  }

  const instrumentData = instruments.guitar

  return (
    <Paper
      elevation={2}
      sx={{
        p: 2,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 1,
        minWidth: width + 20,
        borderRadius: 2
      }}
    >
      {name && (
        <Typography variant='h6' component='div' sx={{ fontWeight: 'bold' }}>
          {name}
        </Typography>
      )}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: height,
          '& svg > g > g > g': { display: 'none' }
        }}
      >
        <Chord
          chord={chordData}
          instrument={instrumentData}
          lite={lite}
          height={height}
          width={width}
        />
      </Box>
    </Paper>
  )
}
