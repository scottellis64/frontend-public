import React, { useState, useEffect } from 'react'
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Autocomplete,
  Chip,
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Typography
} from '@mui/material'
import { ResourceManifest } from '@fretstop/types'
import { LayoutType } from '@fretstop/types'

interface RoutineDialogProps {
  open: boolean
  onClose: () => void
  onSubmit: (input: {
    name: string
    description?: string
    tags?: string[]
    layoutType?: LayoutType
  }) => void
  routine?: ResourceManifest | null
  loading?: boolean
}

export const RoutineDialog: React.FC<RoutineDialogProps> = ({
  open,
  onClose,
  onSubmit,
  routine,
  loading = false
}) => {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [tags, setTags] = useState<string[]>([])
  const [layoutType, setLayoutType] = useState<LayoutType>(LayoutType.ROUTINE)
  // const [availableTags, setAvailableTags] = useState<string[]>([])
  const availableTags: string[] = []

  // Initialize form with routine data if editing
  useEffect(() => {
    if (routine) {
      setName(routine.name)
      setDescription(routine.description || '')
      setTags(routine.tags || [])
      // Extract layout type from routine config
      setLayoutType((routine.config as any)?.layoutType || LayoutType.ROUTINE)
    } else {
      setName('')
      setDescription('')
      setTags([])
      setLayoutType(LayoutType.ROUTINE)
    }
  }, [routine])

  const handleSubmit = () => {
    if (name.trim()) {
      onSubmit({
        name: name.trim(),
        description: description.trim() || undefined,
        tags: tags,
        layoutType: layoutType
      })
    }
  }

  const handleClose = () => {
    setName('')
    setDescription('')
    setTags([])
    setLayoutType(LayoutType.ROUTINE)
    onClose()
  }

  const isValid = name.trim().length > 0

  return (
    <Dialog open={open} onClose={handleClose} maxWidth='sm' fullWidth>
      <DialogTitle>
        {routine ? 'Edit Routine' : 'Create New Routine'}
      </DialogTitle>
      <DialogContent>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, pt: 1 }}>
          <TextField
            label='Routine Name'
            value={name}
            onChange={e => setName(e.target.value)}
            fullWidth
            required
            autoFocus
            placeholder='Enter routine name...'
          />

          <TextField
            label='Description'
            value={description}
            onChange={e => setDescription(e.target.value)}
            fullWidth
            multiline
            rows={3}
            placeholder='Describe your practice routine...'
          />

          <FormControl fullWidth>
            <InputLabel id='layout-type-label'>Layout Type</InputLabel>
            <Select
              labelId='layout-type-label'
              value={layoutType}
              label='Layout Type'
              onChange={e => setLayoutType(e.target.value as LayoutType)}
            >
              <MenuItem value={LayoutType.STACKED}>
                <Box>
                  <Typography variant='body1'>Stacked Layout</Typography>
                  <Typography variant='caption' color='text.secondary'>
                    Content displayed in the order added (default)
                  </Typography>
                </Box>
              </MenuItem>
              <MenuItem value={LayoutType.ROUTINE}>
                <Box>
                  <Typography variant='body1'>Routine Layout</Typography>
                  <Typography variant='caption' color='text.secondary'>
                    Standard routine layout for practice sessions
                  </Typography>
                </Box>
              </MenuItem>
              <MenuItem value={LayoutType.GRID}>
                <Box>
                  <Typography variant='body1'>Grid Layout</Typography>
                  <Typography variant='caption' color='text.secondary'>
                    Content arranged in a grid format
                  </Typography>
                </Box>
              </MenuItem>
            </Select>
          </FormControl>

          <Autocomplete
            multiple
            freeSolo
            options={availableTags}
            value={tags}
            onChange={(_, newValue) => setTags(newValue)}
            renderTags={(value, getTagProps) =>
              value.map((option, index) => (
                <Chip
                  variant='outlined'
                  label={option}
                  {...getTagProps({ index })}
                  key={option}
                />
              ))
            }
            renderInput={params => (
              <TextField
                {...params}
                label='Tags'
                placeholder='Add tags...'
                helperText='Press Enter to add a new tag'
              />
            )}
          />
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose} disabled={loading}>
          Cancel
        </Button>
        <Button
          onClick={handleSubmit}
          variant='contained'
          disabled={!isValid || loading}
        >
          {loading ? 'Saving...' : routine ? 'Update' : 'Create'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
