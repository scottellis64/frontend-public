import React, { useState, useEffect } from 'react'
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Box,
  Typography,
  FormControlLabel,
  Checkbox,
  Grid,
  Alert
} from '@mui/material'
import { ChordChartItem, ChordChart } from 'components/chord-chart'

export interface ChordEditorProps {
  open: boolean
  chord: ChordChartItem | null
  onSave: (chord: ChordChartItem) => void
  onCancel: () => void
}

export const ChordEditor: React.FC<ChordEditorProps> = ({
  open,
  chord,
  onSave,
  onCancel
}) => {
  const [id, setId] = useState('')
  const [name, setName] = useState('')
  const [frets, setFrets] = useState<string>('0,3,2,0,1,0')
  const [fingers, setFingers] = useState<string>('0,3,2,0,1,0')
  const [barres, setBarres] = useState<string>('')
  const [capo, setCapo] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Initialize form when chord changes
  useEffect(() => {
    if (chord) {
      setId(chord.id)
      setName(chord.name || '')
      setFrets(chord.chord.frets.join(','))
      setFingers(chord.chord.fingers.join(','))
      setBarres(chord.chord.barres?.join(',') || '')
      setCapo(chord.chord.capo || false)
    } else {
      // Reset for new chord
      setId(`chord-${Date.now()}`)
      setName('')
      setFrets('0,3,2,0,1,0')
      setFingers('0,3,2,0,1,0')
      setBarres('')
      setCapo(false)
    }
    setError(null)
  }, [chord, open])

  const parseNumberArray = (str: string): number[] => {
    return str
      .split(',')
      .map(s => s.trim())
      .filter(s => s !== '')
      .map(s => {
        // Allow -1 for muted strings or 'x'/'X'
        if (s.toLowerCase() === 'x') return -1
        const num = parseInt(s, 10)
        return isNaN(num) ? 0 : num
      })
  }

  const validateAndSave = () => {
    setError(null)

    // Validate frets
    const fretsArray = parseNumberArray(frets)
    if (fretsArray.length !== 6) {
      setError('Frets must have exactly 6 values (one for each string)')
      return
    }

    // Validate fingers
    const fingersArray = parseNumberArray(fingers)
    if (fingersArray.length !== 6) {
      setError('Fingers must have exactly 6 values (one for each string)')
      return
    }

    // Parse barres
    const barresArray = barres.trim()
      ? parseNumberArray(barres).filter(n => n >= 0)
      : []

    // Validate name
    if (!name.trim()) {
      setError('Chord name is required')
      return
    }

    // Create the chord object
    const newChord: ChordChartItem = {
      id: id || `chord-${Date.now()}`,
      name: name.trim(),
      chord: {
        frets: fretsArray,
        fingers: fingersArray,
        barres: barresArray,
        capo
      }
    }

    onSave(newChord)
  }

  // Get preview chord data
  const getPreviewChord = (): ChordChartItem | null => {
    try {
      const fretsArray = parseNumberArray(frets)
      const fingersArray = parseNumberArray(fingers)
      const barresArray = barres.trim()
        ? parseNumberArray(barres).filter(n => n >= 0)
        : []

      if (fretsArray.length !== 6 || fingersArray.length !== 6) {
        return null
      }

      return {
        id: id || 'preview',
        name: name || 'Preview',
        chord: {
          frets: fretsArray,
          fingers: fingersArray,
          barres: barresArray,
          capo
        }
      }
    } catch {
      return null
    }
  }

  const previewChord = getPreviewChord()

  return (
    <Dialog open={open} onClose={onCancel} maxWidth='md' fullWidth>
      <DialogTitle>{chord ? 'Edit Chord' : 'Add Chord'}</DialogTitle>
      <DialogContent>
        <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
          {error && <Alert severity='error'>{error}</Alert>}

          <Grid container spacing={2}>
            {/* Left column - Form fields */}
            <Grid item xs={12} md={6}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <TextField
                  label='Chord Name'
                  value={name}
                  onChange={e => setName(e.target.value)}
                  fullWidth
                  required
                  placeholder='e.g., C, Am, F#m7'
                  helperText='The display name for this chord'
                />

                <TextField
                  label='Frets'
                  value={frets}
                  onChange={e => setFrets(e.target.value)}
                  fullWidth
                  required
                  placeholder='0,3,2,0,1,0'
                  helperText='6 comma-separated values (0=open, -1 or x=muted, 1-24=fret)'
                />

                <TextField
                  label='Fingers'
                  value={fingers}
                  onChange={e => setFingers(e.target.value)}
                  fullWidth
                  required
                  placeholder='0,3,2,0,1,0'
                  helperText='6 comma-separated values (0=open/no finger, 1-4=finger number)'
                />

                <TextField
                  label='Barres (optional)'
                  value={barres}
                  onChange={e => setBarres(e.target.value)}
                  fullWidth
                  placeholder='1'
                  helperText='Comma-separated fret numbers where barres occur (e.g., 1,3)'
                />

                <FormControlLabel
                  control={
                    <Checkbox
                      checked={capo}
                      onChange={e => setCapo(e.target.checked)}
                    />
                  }
                  label='Uses Capo'
                />

                <Alert severity='info' sx={{ mt: 1 }}>
                  <Typography variant='caption'>
                    <strong>String Order:</strong> Low E (6th), A (5th), D
                    (4th), G (3rd), B (2nd), High E (1st)
                    <br />
                    <strong>Example C Major:</strong> Frets: x,3,2,0,1,0 |
                    Fingers: 0,3,2,0,1,0
                  </Typography>
                </Alert>
              </Box>
            </Grid>

            {/* Right column - Preview */}
            <Grid item xs={12} md={6}>
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 2
                }}
              >
                <Typography variant='subtitle2'>Preview</Typography>
                {previewChord ? (
                  <ChordChart
                    chord={previewChord.chord}
                    name={previewChord.name}
                    height={200}
                    width={160}
                  />
                ) : (
                  <Alert severity='warning'>
                    Invalid chord data. Check your inputs.
                  </Alert>
                )}
              </Box>
            </Grid>
          </Grid>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onCancel}>Cancel</Button>
        <Button onClick={validateAndSave} variant='contained' color='primary'>
          {chord ? 'Update' : 'Add'} Chord
        </Button>
      </DialogActions>
    </Dialog>
  )
}
