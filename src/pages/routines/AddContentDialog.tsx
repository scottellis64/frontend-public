import React, { useState, useEffect } from 'react'
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Box,
  Typography,
  Chip,
  Stack,
  Switch,
  FormControlLabel
} from '@mui/material'
import {
  VideoLibrary as VideoIcon,
  MusicNote as AudioIcon,
  Tune as FretboardIcon,
  Description as TabIcon,
  PictureAsPdf as PdfIcon,
  Lyrics as LyricsIcon,
  Image as ImageIcon
} from '@mui/icons-material'
import { Note, ScaleType, ERelativePattern, ALL_NOTES } from 'types'
import { ContentConfig, ResourceTypeName } from '@fretstop/types'

interface AddContentDialogProps {
  open: boolean
  onClose: () => void
  onSubmit: (content: ContentConfig) => void
  loading?: boolean
  selectedContentType?: ResourceTypeName
}

const CONTENT_TYPE_ICONS = {
  [ResourceTypeName.AUDIO]: AudioIcon,
  [ResourceTypeName.VIDEO]: VideoIcon,
  [ResourceTypeName.FRETBOARD]: FretboardIcon,
  [ResourceTypeName.TAB_EDITOR]: TabIcon,
  [ResourceTypeName.PDF]: PdfIcon,
  [ResourceTypeName.LYRICS_VIEWER]: LyricsIcon,
  [ResourceTypeName.IMAGE]: ImageIcon,
  [ResourceTypeName.CHORD_CHART]: FretboardIcon
}

const CONTENT_TYPE_LABELS = {
  [ResourceTypeName.AUDIO]: 'Audio',
  [ResourceTypeName.VIDEO]: 'Video',
  [ResourceTypeName.FRETBOARD]: 'Fretboard',
  [ResourceTypeName.TAB_EDITOR]: 'Tab Editor',
  [ResourceTypeName.PDF]: 'PDF',
  [ResourceTypeName.LYRICS_VIEWER]: 'Lyrics',
  [ResourceTypeName.IMAGE]: 'Image',
  [ResourceTypeName.CHORD_CHART]: 'Chord Chart'
}

const SCALE_TYPES: { value: ScaleType; label: string }[] = [
  { value: 'major', label: 'Major' },
  { value: 'minor', label: 'Minor' },
  { value: 'pentatonic', label: 'Pentatonic' },
  { value: 'blues', label: 'Blues' }
]

const E_RELATIVE_PATTERNS: { value: ERelativePattern; label: string }[] = [
  { value: null, label: 'None' },
  { value: '1E', label: '1E Shape' },
  { value: '2D', label: '2D Shape' },
  { value: '3C', label: '3C Shape' },
  { value: '4B', label: '4B Shape' },
  { value: '5A', label: '5A Shape' },
  { value: '6G', label: '6G Shape' },
  { value: '7F', label: '7F Shape' }
]

export const AddContentDialog: React.FC<AddContentDialogProps> = ({
  open,
  onClose,
  onSubmit,
  loading = false,
  selectedContentType
}) => {
  const [selectedType, setSelectedType] = useState<ResourceTypeName | null>(
    selectedContentType || null
  )
  const [content, setContent] = useState<ContentConfig>({
    type: ResourceTypeName.AUDIO,
    title: '',
    description: '',
    url: '',
    config: {}
  })

  // Update selected type when prop changes
  useEffect(() => {
    if (selectedContentType) {
      setSelectedType(selectedContentType)
      setContent((prev: ContentConfig) => ({
        ...prev,
        type: selectedContentType,
        title:
          (CONTENT_TYPE_LABELS as any)[selectedContentType] || 'Unknown Type'
      }))
    }
  }, [selectedContentType])

  const handleTypeSelect = (type: ResourceTypeName) => {
    setSelectedType(type)
    setContent((prev: ContentConfig) => ({
      ...prev,
      type,
      title: (CONTENT_TYPE_LABELS as any)[type] || 'Unknown Type',
      config: {}
    }))
  }

  const handleSubmit = () => {
    if (content.title.trim()) {
      onSubmit(content)
      handleClose()
    }
  }

  const handleClose = () => {
    setSelectedType(null)
    setContent({
      type: ResourceTypeName.AUDIO,
      title: '',
      description: '',
      url: '',
      config: {}
    })
    onClose()
  }

  const renderTypeSelection = () => (
    <Box>
      <Typography variant='h6' gutterBottom>
        Choose Content Type
      </Typography>
      <Typography variant='body2' color='text.secondary' sx={{ mb: 3 }}>
        Select the type of content you want to add to your routine
      </Typography>
      <Stack direction='row' spacing={2} flexWrap='wrap' useFlexGap>
        {Object.entries(CONTENT_TYPE_LABELS).map(([type, label]) => {
          const IconComponent = (CONTENT_TYPE_ICONS as any)[
            type as ResourceTypeName
          ]
          const isSelected = selectedType === type

          return (
            <Chip
              key={type}
              icon={<IconComponent />}
              label={label}
              variant={isSelected ? 'filled' : 'outlined'}
              color={isSelected ? 'primary' : 'default'}
              clickable
              onClick={() => handleTypeSelect(type as ResourceTypeName)}
              sx={{
                minWidth: 120,
                '&:hover': {
                  backgroundColor: isSelected ? 'primary.main' : 'action.hover'
                }
              }}
            />
          )
        })}
      </Stack>
    </Box>
  )

  const renderFretboardConfig = () => (
    <Box>
      <Typography variant='h6' gutterBottom>
        Fretboard Configuration
      </Typography>
      <Stack spacing={3}>
        <FormControl fullWidth>
          <InputLabel>Root Note</InputLabel>
          <Select
            value={content.config?.rootNote || 'C'}
            onChange={e =>
              setContent((prev: ContentConfig) => ({
                ...prev,
                config: { ...prev.config, rootNote: e.target.value as Note }
              }))
            }
            label='Root Note'
          >
            {ALL_NOTES.map(note => (
              <MenuItem key={note} value={note}>
                {note}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormControl fullWidth>
          <InputLabel>Scale Type</InputLabel>
          <Select
            value={content.config?.scaleType || 'major'}
            onChange={e =>
              setContent((prev: ContentConfig) => ({
                ...prev,
                config: {
                  ...prev.config,
                  scaleType: e.target.value as ScaleType
                }
              }))
            }
            label='Scale Type'
          >
            {SCALE_TYPES.map(scale => (
              <MenuItem key={scale.value} value={scale.value}>
                {scale.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormControl fullWidth>
          <InputLabel>E Relative Pattern</InputLabel>
          <Select
            value={content.config?.eRelativePattern || 'none'}
            onChange={e => {
              const value =
                e.target.value === 'none'
                  ? null
                  : (e.target.value as ERelativePattern)
              setContent((prev: ContentConfig) => ({
                ...prev,
                config: { ...prev.config, eRelativePattern: value }
              }))
            }}
            label='E Relative Pattern'
          >
            {E_RELATIVE_PATTERNS.map(pattern => (
              <MenuItem
                key={pattern.value || 'none'}
                value={pattern.value || 'none'}
              >
                {pattern.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormControlLabel
          control={
            <Switch
              checked={content.config?.showNotes !== false}
              onChange={e =>
                setContent((prev: ContentConfig) => ({
                  ...prev,
                  config: { ...prev.config, showNotes: e.target.checked }
                }))
              }
            />
          }
          label='Show Notes'
        />

        <FormControlLabel
          control={
            <Switch
              checked={content.config?.showFrets !== false}
              onChange={e =>
                setContent((prev: ContentConfig) => ({
                  ...prev,
                  config: { ...prev.config, showFrets: e.target.checked }
                }))
              }
            />
          }
          label='Show Fret Numbers'
        />

        <FormControlLabel
          control={
            <Switch
              checked={content.config?.useNashville === true}
              onChange={e =>
                setContent((prev: ContentConfig) => ({
                  ...prev,
                  config: { ...prev.config, useNashville: e.target.checked }
                }))
              }
            />
          }
          label='Use Nashville Numbers'
        />
      </Stack>
    </Box>
  )

  const renderCommonFields = () => (
    <Stack spacing={3}>
      <TextField
        label='Title'
        value={content.title}
        onChange={e => setContent(prev => ({ ...prev, title: e.target.value }))}
        fullWidth
        required
      />

      <TextField
        label='Description'
        value={content.description || ''}
        onChange={e =>
          setContent(prev => ({ ...prev, description: e.target.value }))
        }
        fullWidth
        multiline
        rows={2}
      />

      {(content.type === ResourceTypeName.AUDIO ||
        content.type === ResourceTypeName.VIDEO) && (
        <TextField
          label='URL'
          value={content.url || ''}
          onChange={e => setContent(prev => ({ ...prev, url: e.target.value }))}
          fullWidth
          placeholder='https://example.com/file.mp3'
        />
      )}
    </Stack>
  )

  const isValid = content.title.trim().length > 0

  return (
    <Dialog open={open} onClose={handleClose} maxWidth='md' fullWidth>
      <DialogTitle>
        {selectedType
          ? `Add ${(CONTENT_TYPE_LABELS as any)[selectedType] || 'Content'}`
          : 'Add Content'}
      </DialogTitle>
      <DialogContent>
        <Stack spacing={4} sx={{ mt: 1 }}>
          {!selectedType ? (
            renderTypeSelection()
          ) : (
            <>
              {content.type === ResourceTypeName.FRETBOARD &&
                renderFretboardConfig()}
              {renderCommonFields()}
            </>
          )}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose} disabled={loading}>
          Cancel
        </Button>
        {selectedType && (
          <Button
            onClick={handleSubmit}
            variant='contained'
            disabled={!isValid || loading}
          >
            {loading ? 'Adding...' : 'Add Content'}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  )
}
