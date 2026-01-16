import React, { useState } from 'react'
import {
  Box,
  Typography,
  Paper,
  TextField,
  Grid,
  Button,
  createTheme
} from '@mui/material'
import { defaultTheme } from 'themes'
import type { GuitarTheme } from 'themes'

interface ThemeEditorProps {
  onThemeChange?: (theme: GuitarTheme) => void
  initialTheme?: Partial<GuitarTheme['fretboard']['notebadge']>
}

export const ThemeEditor: React.FC<ThemeEditorProps> = ({
  onThemeChange,
  initialTheme = {}
}) => {
  const [notebadgeColors, setNotebadgeColors] = useState({
    selectedDiatonic:
      initialTheme.selectedDiatonic ||
      defaultTheme.fretboard.notebadge.selectedDiatonic,
    selectedNonDiatonic:
      initialTheme.selectedNonDiatonic ||
      defaultTheme.fretboard.notebadge.selectedNonDiatonic,
    unselected:
      initialTheme.unselected || defaultTheme.fretboard.notebadge.unselected
  })

  const handleColorChange = (
    key: keyof typeof notebadgeColors,
    value: string
  ) => {
    const newColors = { ...notebadgeColors, [key]: value }
    setNotebadgeColors(newColors)

    // Create a custom theme with the updated colors
    const customTheme = createTheme({
      ...defaultTheme,
      fretboard: {
        ...defaultTheme.fretboard,
        notebadge: newColors
      }
    })

    onThemeChange?.(customTheme as GuitarTheme)
  }

  const resetToDefault = () => {
    const defaultColors = defaultTheme.fretboard.notebadge
    setNotebadgeColors(defaultColors)

    const resetTheme = createTheme({
      ...defaultTheme,
      fretboard: {
        ...defaultTheme.fretboard,
        notebadge: defaultColors
      }
    })

    onThemeChange?.(resetTheme as GuitarTheme)
  }

  const colorFields = [
    {
      key: 'selectedDiatonic' as const,
      label: 'Selected Diatonic Notes',
      description:
        'Color for notes in the current pattern that are diatonic to the scale'
    },
    {
      key: 'selectedNonDiatonic' as const,
      label: 'Selected Non-Diatonic Notes',
      description:
        'Color for notes in the current pattern that are chromatic/altered'
    },
    {
      key: 'unselected' as const,
      label: 'Unselected Notes',
      description:
        'Color for notes that are in the scale but not in the current pattern'
    }
  ]

  return (
    <Paper sx={{ p: 3, maxWidth: 600 }}>
      <Typography variant='h6' gutterBottom>
        Fretboard Notebadge Theme Editor
      </Typography>
      <Typography variant='body2' color='text.secondary' sx={{ mb: 3 }}>
        Customize the colors of note markers on the fretboard. Changes are
        applied in real-time.
      </Typography>

      <Grid container spacing={3}>
        {colorFields.map(({ key, label, description }) => (
          <Grid item xs={12} key={key}>
            <Box>
              <Typography variant='subtitle2' gutterBottom>
                {label}
              </Typography>
              <Typography
                variant='caption'
                color='text.secondary'
                display='block'
                sx={{ mb: 1 }}
              >
                {description}
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <TextField
                  type='color'
                  value={notebadgeColors[key].replace(
                    /rgba?\([^)]+\)/,
                    match => {
                      // Convert rgba to hex for color input
                      const rgba = match.match(
                        /rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*[\d.]+)?\)/
                      )
                      if (rgba) {
                        const r = parseInt(rgba[1])
                          .toString(16)
                          .padStart(2, '0')
                        const g = parseInt(rgba[2])
                          .toString(16)
                          .padStart(2, '0')
                        const b = parseInt(rgba[3])
                          .toString(16)
                          .padStart(2, '0')
                        return `#${r}${g}${b}`
                      }
                      return match
                    }
                  )}
                  onChange={e => handleColorChange(key, e.target.value)}
                  sx={{ width: 80 }}
                  size='small'
                />
                <TextField
                  fullWidth
                  value={notebadgeColors[key]}
                  onChange={e => handleColorChange(key, e.target.value)}
                  placeholder='rgba(255, 255, 255, 0.9)'
                  size='small'
                />
              </Box>
            </Box>
          </Grid>
        ))}
      </Grid>

      <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
        <Button variant='outlined' onClick={resetToDefault}>
          Reset to Default
        </Button>
      </Box>
    </Paper>
  )
}
