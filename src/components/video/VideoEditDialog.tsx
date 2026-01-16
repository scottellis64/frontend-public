import React, { useState, useCallback, useEffect } from 'react'
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Box,
  Typography,
  Chip,
  Alert,
  CircularProgress
} from '@mui/material'
import { Save as SaveIcon, Add as AddIcon } from '@mui/icons-material'
import { useVideoApi } from 'hooks'
import { ResourceManifest, VideoConfig } from '@fretstop/types'

interface VideoEditDialogProps {
  open: boolean
  video: ResourceManifest<VideoConfig> | null
  onClose: () => void
  onSuccess?: (video: ResourceManifest<VideoConfig>) => void
}

interface EditFormData {
  title: string
  description: string
  tags: string[]
}

export const VideoEditDialog: React.FC<VideoEditDialogProps> = ({
  open,
  video,
  onClose,
  onSuccess
}) => {
  const [formData, setFormData] = useState<EditFormData>({
    title: '',
    description: '',
    tags: []
  })
  const [newTag, setNewTag] = useState('')
  const [error, setError] = useState<string | null>(null)

  const { updateVideoResource, loading } = useVideoApi()

  // Initialize form data when video changes
  useEffect(() => {
    if (video) {
      setFormData({
        title: video.name || '',
        description: video.description || '',
        tags: video.tags || []
      })
    } else {
      setFormData({
        title: '',
        description: '',
        tags: []
      })
    }
    setError(null)
  }, [video])

  const handleClose = useCallback(() => {
    if (loading) return // Prevent closing during save

    setFormData({
      title: '',
      description: '',
      tags: []
    })
    setNewTag('')
    setError(null)
    onClose()
  }, [loading, onClose])

  const handleInputChange = useCallback(
    (field: keyof EditFormData, value: string) => {
      setFormData(prev => ({ ...prev, [field]: value }))
      if (error) setError(null)
    },
    [error]
  )

  const handleAddTag = useCallback(() => {
    const tag = newTag.trim().toLowerCase()
    if (tag && !formData.tags.includes(tag)) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, tag]
      }))
      setNewTag('')
    }
  }, [newTag, formData.tags])

  const handleRemoveTag = useCallback((tagToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }))
  }, [])

  const hasChanges = useCallback(() => {
    if (!video) return false

    return (
      formData.title !== (video.name || '') ||
      formData.description !== (video.description || '') ||
      JSON.stringify([...formData.tags].sort()) !==
        JSON.stringify([...(video.tags || [])].sort())
    )
  }, [video, formData])

  const validateForm = (): string | null => {
    if (!formData.title.trim()) return 'Title is required'
    return null
  }

  const handleSubmit = useCallback(async () => {
    if (!video) return

    const validationError = validateForm()
    if (validationError) {
      setError(validationError)
      return
    }

    if (!hasChanges()) {
      handleClose()
      return
    }

    setError(null)

    try {
      await updateVideoResource(video.id, {
        ...video,
        name: formData.title,
        description: formData.description,
        tags: formData.tags
      })

      const updatedVideo: ResourceManifest<VideoConfig> = {
        ...video,
        name: formData.title,
        description: formData.description,
        tags: formData.tags
      }

      if (onSuccess) {
        onSuccess(updatedVideo)
      }

      handleClose()
    } catch (err: any) {
      console.error('Update error:', err)
      setError(err.message || 'Failed to update video')
    }
  }, [video, formData, hasChanges, updateVideoResource, onSuccess, handleClose])

  if (!video) return null

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth='sm'
      fullWidth
      disableEscapeKeyDown={loading}
    >
      <DialogTitle>
        Edit Video
        <Typography variant='body2' color='text.secondary'>
          Update video information and tags
        </Typography>
      </DialogTitle>

      <DialogContent dividers>
        {error && (
          <Alert severity='error' sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <TextField
          fullWidth
          label='Title'
          value={formData.title}
          onChange={e => handleInputChange('title', e.target.value)}
          disabled={loading}
          required
          sx={{ mb: 2 }}
        />

        <TextField
          fullWidth
          label='Description'
          multiline
          rows={3}
          value={formData.description}
          onChange={e => handleInputChange('description', e.target.value)}
          disabled={loading}
          sx={{ mb: 3 }}
        />

        {/* Tags */}
        <Typography variant='subtitle2' gutterBottom>
          Tags
        </Typography>
        <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
          <TextField
            size='small'
            placeholder='Add tag'
            value={newTag}
            onChange={e => setNewTag(e.target.value)}
            onKeyPress={e => e.key === 'Enter' && handleAddTag()}
            disabled={loading}
            sx={{ flex: 1 }}
          />
          <Button
            variant='outlined'
            size='small'
            onClick={handleAddTag}
            disabled={!newTag.trim() || loading}
            startIcon={<AddIcon />}
          >
            Add
          </Button>
        </Box>
        <Box
          sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, minHeight: 32 }}
        >
          {formData.tags.map(tag => (
            <Chip
              key={tag}
              label={tag}
              onDelete={() => handleRemoveTag(tag)}
              size='small'
              disabled={loading}
            />
          ))}
          {formData.tags.length === 0 && (
            <Typography variant='caption' color='text.secondary'>
              No tags added yet
            </Typography>
          )}
        </Box>

        {/* Video Info */}
        <Box sx={{ mt: 3, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
          <Typography variant='subtitle2' gutterBottom>
            Video Information
          </Typography>
          <Typography variant='caption' color='text.secondary' display='block'>
            Created: {new Date(video.createdAt).toLocaleString()}
          </Typography>
          {video.config?.s3Key && (
            <Typography
              variant='caption'
              color='text.secondary'
              display='block'
            >
              File: {video.config.s3Key}
            </Typography>
          )}
        </Box>
      </DialogContent>

      <DialogActions>
        <Button onClick={handleClose} disabled={loading}>
          Cancel
        </Button>
        <Button
          variant='contained'
          onClick={handleSubmit}
          disabled={loading || !hasChanges()}
          startIcon={loading ? <CircularProgress size={16} /> : <SaveIcon />}
        >
          {loading ? 'Saving...' : 'Save Changes'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
