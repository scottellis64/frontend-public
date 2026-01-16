import React from 'react'
import {
  Box,
  Typography,
  TextField,
  FormControlLabel,
  Switch
} from '@mui/material'
import { RootNoteSelect } from 'controls'
import { DisplayTypeSelect } from 'controls'
import { ScaleTypeSelect } from 'controls'
import { ArpeggioTypeSelect } from 'controls'
import { ERelativePatternSelect } from 'controls'
import { CagedPatternSelect } from 'controls'
import {
  Note,
  ScaleType,
  DisplayType,
  ArpeggioType,
  ERelativePattern,
  CagedPattern
} from 'types'

export interface FretboardConfigProps {
  config: {
    rootNote?: string
    displayType?: string
    scaleType?: string
    arpeggioType?: string
    eRelativePattern?: string
    cagedPattern?: string
    frets?: number
    fretWidth?: number
    useNashville?: boolean
    showTriads?: boolean
    isArpeggio?: boolean
  }
  onChange: (config: any) => void
}

export const FretboardConfig: React.FC<FretboardConfigProps> = ({
  config,
  onChange
}) => {
  const handleConfigChange = (key: string, value: any) => {
    const newConfig = {
      ...config,
      [key]: value
    }

    onChange(newConfig)
  }

  const isScaleDisplay = config.displayType === 'scale'
  const isArpeggioDisplay = config.displayType === 'arpeggio'

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Typography variant='h6' gutterBottom>
        Fretboard Configuration
      </Typography>

      {/* Root Note Selection */}
      <RootNoteSelect
        value={(config.rootNote || 'C') as Note}
        onChange={(note: Note) => handleConfigChange('rootNote', note)}
      />

      {/* Display Type Selection */}
      <DisplayTypeSelect
        value={(config.displayType || 'scale') as DisplayType}
        onChange={(type: DisplayType) =>
          handleConfigChange('displayType', type)
        }
      />

      {/* Scale Type Selection - only show when display type is scale */}
      {isScaleDisplay && (
        <ScaleTypeSelect
          value={(config.scaleType || 'major') as ScaleType}
          onChange={(type: ScaleType) => handleConfigChange('scaleType', type)}
        />
      )}

      {/* Arpeggio Type Selection - only show when display type is arpeggio */}
      {isArpeggioDisplay && (
        <ArpeggioTypeSelect
          value={(config.arpeggioType || 'major') as ArpeggioType}
          onChange={(type: ArpeggioType) =>
            handleConfigChange('arpeggioType', type)
          }
        />
      )}

      {/* E-Relative Pattern Selection - only show when display type is scale */}
      {isScaleDisplay && (
        <ERelativePatternSelect
          value={(config.eRelativePattern || null) as ERelativePattern}
          onChange={value => handleConfigChange('eRelativePattern', value)}
        />
      )}

      {/* CAGED Pattern Selection - only show when display type is scale */}
      {isScaleDisplay && (
        <CagedPatternSelect
          value={
            (config.cagedPattern &&
            ['C', 'A', 'G', 'E', 'D'].includes(config.cagedPattern)
              ? config.cagedPattern
              : null) as CagedPattern
          }
          onChange={(pattern: CagedPattern) =>
            handleConfigChange('cagedPattern', pattern)
          }
        />
      )}

      {/* Number of Frets */}
      <TextField
        label='Number of Frets'
        type='number'
        value={config.frets || 12}
        onChange={e =>
          handleConfigChange('frets', parseInt(e.target.value) || 12)
        }
        inputProps={{ min: 1, max: 24 }}
        helperText='Number of frets to display on the fretboard'
      />

      {/* Fret Width */}
      <TextField
        label='Fret Width'
        type='number'
        value={config.fretWidth || 2}
        onChange={e =>
          handleConfigChange('fretWidth', parseInt(e.target.value) || 2)
        }
        inputProps={{ min: 1, max: 10 }}
        helperText='Width of fret lines in pixels'
      />

      {/* Nashville Notation Toggle */}
      <FormControlLabel
        control={
          <Switch
            checked={config.useNashville || false}
            onChange={e => handleConfigChange('useNashville', e.target.checked)}
          />
        }
        label='Use Nashville Notation'
      />

      {/* Show Triads Toggle */}
      <FormControlLabel
        control={
          <Switch
            checked={config.showTriads || false}
            onChange={e => handleConfigChange('showTriads', e.target.checked)}
          />
        }
        label='Show Triads'
      />

      {/* Is Arpeggio Toggle */}
      <FormControlLabel
        control={
          <Switch
            checked={config.isArpeggio || false}
            onChange={e => handleConfigChange('isArpeggio', e.target.checked)}
          />
        }
        label='Is Arpeggio'
      />
    </Box>
  )
}
