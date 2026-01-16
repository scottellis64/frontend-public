import React, { useState } from 'react'
import {
  Box,
  Typography,
  TextField,
  Button,
  IconButton,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  Divider,
  Alert
} from '@mui/material'
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon
} from '@mui/icons-material'
import { ChordChartConfig as ChordChartConfigType } from '@fretstop/types'
import { ChordEditor } from './ChordEditor'
import { ChordChartItem } from 'components/chord-chart'

export interface ChordChartConfigProps {
  config: Partial<ChordChartConfigType>
  onChange: (config: Partial<ChordChartConfigType>) => void
}

export const ChordChartConfig: React.FC<ChordChartConfigProps> = ({
  config,
  onChange
}) => {
  const [editorOpen, setEditorOpen] = useState(false)
  const [editingChord, setEditingChord] = useState<ChordChartItem | null>(null)
  const [editingIndex, setEditingIndex] = useState<number | null>(null)

  const chords = config.chords || []
  const spacing = config.spacing ?? 2

  const handleConfigChange = (key: string, value: any) => {
    const newConfig = {
      ...config,
      [key]: value
    }
    onChange(newConfig)
  }

  const handleAddChord = () => {
    setEditingChord(null)
    setEditingIndex(null)
    setEditorOpen(true)
  }

  const handleEditChord = (chord: ChordChartItem, index: number) => {
    setEditingChord(chord)
    setEditingIndex(index)
    setEditorOpen(true)
  }

  const handleDeleteChord = (index: number) => {
    const newChords = chords.filter((_, i) => i !== index)
    handleConfigChange('chords', newChords)
  }

  const handleSaveChord = (chord: ChordChartItem) => {
    if (editingIndex !== null) {
      // Update existing chord
      const newChords = [...chords]
      newChords[editingIndex] = chord
      handleConfigChange('chords', newChords)
    } else {
      // Add new chord
      handleConfigChange('chords', [...chords, chord])
    }
    setEditorOpen(false)
    setEditingChord(null)
    setEditingIndex(null)
  }

  const handleCancelEdit = () => {
    setEditorOpen(false)
    setEditingChord(null)
    setEditingIndex(null)
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Typography variant='h6' gutterBottom>
        Chord Chart Configuration
      </Typography>

      {/* Spacing Configuration */}
      <TextField
        label='Grid Spacing'
        type='number'
        value={spacing}
        onChange={e =>
          handleConfigChange('spacing', parseInt(e.target.value) || 2)
        }
        inputProps={{ min: 0, max: 4, step: 1 }}
        helperText='Spacing between chord charts in the grid'
        fullWidth
      />

      <Divider />

      {/* Chords List */}
      <Box>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            mb: 1
          }}
        >
          <Typography variant='subtitle1' fontWeight='bold'>
            Chords ({chords.length})
          </Typography>
          <Button
            variant='contained'
            startIcon={<AddIcon />}
            onClick={handleAddChord}
            size='small'
          >
            Add Chord
          </Button>
        </Box>

        {chords.length === 0 ? (
          <Alert severity='info'>
            No chords added yet. Click "Add Chord" to get started.
          </Alert>
        ) : (
          <List sx={{ border: 1, borderColor: 'divider', borderRadius: 1 }}>
            {chords.map((chord, index) => (
              <React.Fragment key={chord.id}>
                {index > 0 && <Divider />}
                <ListItem>
                  <ListItemText
                    primary={chord.name || `Chord ${index + 1}`}
                    secondary={`Frets: ${chord.chord.frets.join('-')} | ID: ${chord.id}`}
                  />
                  <ListItemSecondaryAction>
                    <IconButton
                      edge='end'
                      aria-label='edit'
                      onClick={() => handleEditChord(chord, index)}
                      sx={{ mr: 1 }}
                    >
                      <EditIcon />
                    </IconButton>
                    <IconButton
                      edge='end'
                      aria-label='delete'
                      onClick={() => handleDeleteChord(index)}
                    >
                      <DeleteIcon />
                    </IconButton>
                  </ListItemSecondaryAction>
                </ListItem>
              </React.Fragment>
            ))}
          </List>
        )}
      </Box>

      {/* Chord Editor Dialog */}
      <ChordEditor
        open={editorOpen}
        chord={editingChord}
        onSave={handleSaveChord}
        onCancel={handleCancelEdit}
      />
    </Box>
  )
}
