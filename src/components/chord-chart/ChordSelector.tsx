import React, { useState, useEffect, useMemo } from 'react'
import {
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Typography,
  Paper,
  Alert,
  CircularProgress
} from '@mui/material'
import { ChordChart, ChordData } from './ChordChart'
import { convertChordsDbPosition, getChordName, ChordsDbChord } from './utils'

// Simple chord database with common chords
const chordDatabase: Record<string, Record<string, any[]>> = {
  C: {
    major: [{ frets: '032010', fingers: '032010' }],
    minor: [{ frets: '033010', fingers: '023010' }],
    '7': [{ frets: '032310', fingers: '032310' }],
    m7: [{ frets: '033310', fingers: '023310' }],
    maj7: [{ frets: '032000', fingers: '032000' }],
    dim: [{ frets: '034020', fingers: '014020' }],
    sus2: [{ frets: '030010', fingers: '030010' }],
    sus4: [{ frets: '033011', fingers: '033011' }]
  },
  'C#': {
    major: [{ frets: '043121', fingers: '043121', barres: 4 }],
    minor: [{ frets: '044121', fingers: '034121', barres: 4 }],
    '7': [{ frets: '043101', fingers: '043101', barres: 4 }],
    m7: [{ frets: '044101', fingers: '034101', barres: 4 }],
    maj7: [{ frets: '043120', fingers: '043120', barres: 4 }],
    dim: [{ frets: '012020', fingers: '012030' }],
    sus2: [{ frets: '041121', fingers: '041121', barres: 4 }]
  },
  D: {
    major: [{ frets: '000232', fingers: '000132' }],
    minor: [{ frets: '000231', fingers: '000231' }],
    '7': [{ frets: '000212', fingers: '000213' }],
    m7: [{ frets: '000211', fingers: '000211' }],
    maj7: [{ frets: '000221', fingers: '000231' }],
    dim: [{ frets: '0x0131', fingers: '0x0131' }],
    sus2: [{ frets: '000230', fingers: '000230' }],
    sus4: [{ frets: '000233', fingers: '000233' }]
  },
  E: {
    major: [{ frets: '022100', fingers: '023100' }],
    minor: [{ frets: '022000', fingers: '023000' }],
    '7': [{ frets: '020100', fingers: '021100' }],
    m7: [{ frets: '020000', fingers: '020000' }],
    maj7: [{ frets: '021100', fingers: '021100' }],
    dim: [{ frets: '012020', fingers: '012030' }],
    sus2: [{ frets: '024100', fingers: '024100' }],
    sus4: [{ frets: '022200', fingers: '022300' }]
  },
  F: {
    major: [{ frets: '133211', fingers: '133211', barres: 1 }],
    minor: [{ frets: '133111', fingers: '133111', barres: 1 }],
    '7': [{ frets: '131211', fingers: '131211', barres: 1 }],
    m7: [{ frets: '131111', fingers: '131111', barres: 1 }],
    maj7: [{ frets: '132211', fingers: '132211', barres: 1 }],
    dim: [{ frets: '12x010', fingers: '12x010' }],
    sus2: [{ frets: '135311', fingers: '135311', barres: 1 }],
    sus4: [{ frets: '133311', fingers: '133311', barres: 1 }]
  },
  G: {
    major: [{ frets: '320003', fingers: '320004' }],
    minor: [{ frets: '355333', fingers: '134111', barres: 3 }],
    '7': [{ frets: '320001', fingers: '320001' }],
    m7: [{ frets: '353333', fingers: '131111', barres: 3 }],
    maj7: [{ frets: '321003', fingers: '321003' }],
    dim: [{ frets: '234242', fingers: '123131' }],
    sus2: [{ frets: '300013', fingers: '200013' }],
    sus4: [{ frets: '330013', fingers: '330014' }]
  },
  A: {
    major: [{ frets: '002220', fingers: '002130' }],
    minor: [{ frets: '002210', fingers: '002310' }],
    '7': [{ frets: '002020', fingers: '001020' }],
    m7: [{ frets: '002010', fingers: '003010' }],
    maj7: [{ frets: '001120', fingers: '001120' }],
    dim: [{ frets: 'x01212', fingers: 'x01212' }],
    sus2: [{ frets: '004230', fingers: '001230' }],
    sus4: [{ frets: '002230', fingers: '001130' }]
  },
  B: {
    major: [{ frets: '224442', fingers: '113331', barres: 2 }],
    minor: [{ frets: '224432', fingers: '113321', barres: 2 }],
    '7': [{ frets: '224242', fingers: '113141', barres: 2 }],
    m7: [{ frets: '224232', fingers: '113131', barres: 2 }],
    maj7: [{ frets: '221342', fingers: '221342', barres: 2 }],
    dim: [{ frets: 'x23423', fingers: 'x12312' }],
    sus2: [{ frets: '224452', fingers: '113241', barres: 2 }]
  }
}

export interface ChordSelectorProps {
  onChordChange?: (
    chord: ChordsDbChord | null,
    chordData: ChordData | null
  ) => void
}

const keys = Object.keys(chordDatabase)

const suffixes = ['major', 'minor', '7', 'm7', 'maj7', 'dim', 'sus2', 'sus4']

export const ChordSelector: React.FC<ChordSelectorProps> = ({
  onChordChange
}) => {
  const [selectedKey, setSelectedKey] = useState<string>('C')
  const [selectedSuffix, setSelectedSuffix] = useState<string>('major')
  const [chordData, setChordData] = useState<ChordData | null>(null)
  const [chordInfo, setChordInfo] = useState<ChordsDbChord | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Load chord data when selection changes
  useEffect(() => {
    const loadChord = () => {
      setLoading(true)
      setError(null)

      try {
        const keyData = chordDatabase[selectedKey]
        if (!keyData) {
          setError(`No chords found for key ${selectedKey}`)
          setChordData(null)
          setChordInfo(null)
          return
        }

        const suffixData = keyData[selectedSuffix]
        if (!suffixData) {
          setError(`No ${selectedSuffix} chord found for ${selectedKey}`)
          setChordData(null)
          setChordInfo(null)
          return
        }

        // Use the first position (most common)
        const position = suffixData[0]
        const convertedChord = convertChordsDbPosition(position)

        const chordInfo: ChordsDbChord = {
          key: selectedKey,
          suffix: selectedSuffix,
          positions: [position]
        }

        setChordData(convertedChord)
        setChordInfo(chordInfo)

        if (onChordChange) {
          onChordChange(chordInfo, convertedChord)
        }
      } catch (err) {
        setError('Failed to load chord data')
        setChordData(null)
        setChordInfo(null)
        console.error('Failed to load chord:', err)
      } finally {
        setLoading(false)
      }
    }

    loadChord()
  }, [selectedKey, selectedSuffix])

  const displayName = chordInfo
    ? getChordName(chordInfo)
    : `${selectedKey} ${selectedSuffix}`

  return (
    <Paper elevation={2} sx={{ p: 3, borderRadius: 2 }}>
      <Typography
        variant='h5'
        component='h2'
        gutterBottom
        sx={{ mb: 3, fontWeight: 'bold' }}
      >
        Chord Selector
      </Typography>

      {/* Controls Row */}
      <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap' }}>
        <FormControl sx={{ minWidth: 120 }}>
          <InputLabel>Root Note</InputLabel>
          <Select
            value={selectedKey}
            label='Root Note'
            onChange={e => setSelectedKey(e.target.value)}
          >
            {keys.map(key => (
              <MenuItem key={key} value={key}>
                {key}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormControl sx={{ minWidth: 140 }}>
          <InputLabel>Chord Type</InputLabel>
          <Select
            value={selectedSuffix}
            label='Chord Type'
            onChange={e => setSelectedSuffix(e.target.value)}
          >
            {suffixes.map(suffix => (
              <MenuItem key={suffix} value={suffix}>
                {suffix}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      {/* Chord Display */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: 200
        }}
      >
        {loading && <CircularProgress />}
        {error && (
          <Alert severity='warning' sx={{ maxWidth: 400 }}>
            {error}
          </Alert>
        )}
        {chordData && !loading && (
          <ChordChart
            chord={chordData}
            name={displayName}
            height={180}
            width={140}
          />
        )}
      </Box>

      {/* Chord Info */}
      {chordInfo && chordData && (
        <Box sx={{ mt: 3, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
          <Typography variant='subtitle2' color='text.secondary'>
            Selected: {displayName}
          </Typography>
          <Typography variant='body2' color='text.secondary' sx={{ mt: 1 }}>
            Frets: {chordData.frets.join(' ')} | Fingers:{' '}
            {chordData.fingers.join(' ')}
            {chordData.barres &&
              chordData.barres.length > 0 &&
              ` | Barre: ${chordData.barres.join(', ')}`}
          </Typography>
        </Box>
      )}
    </Paper>
  )
}
