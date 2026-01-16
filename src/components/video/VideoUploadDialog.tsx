import React, { useState, useCallback } from 'react'
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Box,
  Typography,
  Tabs,
  Tab,
  Chip,
  Alert,
  CircularProgress,
  Paper,
  Divider,
  FormControlLabel,
  Checkbox
} from '@mui/material'
import {
  CloudUpload as UploadIcon,
  Link as LinkIcon,
  Add as AddIcon
} from '@mui/icons-material'
import { useS3Upload, useVideoApi } from 'hooks'
import {
  ResourceManifest,
  ResourceTypeName,
  VideoConfig
} from '@fretstop/types'

interface VideoUploadDialogProps {
  open: boolean
  onClose: () => void
  onSuccess?: (video: any) => void
}

interface VideoFormData {
  title: string
  description: string
  tags: string[]
  url?: string
  file?: File
  extractAudio?: boolean
}

export const VideoUploadDialog: React.FC<VideoUploadDialogProps> = ({
  open,
  onClose,
  onSuccess
}) => {
  const [tabValue, setTabValue] = useState(0) // 0 = URL, 1 = File Upload
  const [formData, setFormData] = useState<VideoFormData>({
    title: '',
    description: '',
    tags: [],
    extractAudio: false
  })
  const [newTag, setNewTag] = useState('')
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const { upload, uploading: s3Uploading } = useS3Upload()
  const { submitVideoDownload } = useVideoApi()

  const handleClose = useCallback(() => {
    if (uploading || s3Uploading) return // Prevent closing during upload

    setFormData({
      title: '',
      description: '',
      tags: [],
      extractAudio: false
    })
    setNewTag('')
    setError(null)
    setTabValue(0)
    onClose()
  }, [uploading, s3Uploading, onClose])

  const handleInputChange = useCallback(
    (field: keyof VideoFormData, value: string) => {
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

  const handleFileSelect = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0]
      if (file) {
        // Validate file type
        if (!file.type.startsWith('video/')) {
          setError('Please select a valid video file')
          return
        }

        // Validate file size (100MB limit)
        if (file.size > 100 * 1024 * 1024 * 2) {
          setError('File size must be less than 200MB')
          return
        }

        setFormData(prev => ({
          ...prev,
          file,
          // Auto-populate title if empty
          title: prev.title || file.name.replace(/\.[^/.]+$/, '')
        }))
        setError(null)
      }
    },
    []
  )

  const validateForm = (): string | null => {
    if (!formData.title.trim()) return 'Title is required'

    if (tabValue === 0) {
      // URL tab
      if (!formData.url?.trim()) return 'URL is required'
      try {
        new URL(formData.url)
      } catch {
        return 'Please enter a valid URL'
      }
    } else {
      // File upload tab
      if (!formData.file) return 'Please select a video file'
    }

    return null
  }

  const handleSubmit = useCallback(async () => {
    const validationError = validateForm()
    if (validationError) {
      setError(validationError)
      return
    }

    setUploading(true)
    setError(null)

    try {
      if (tabValue === 0 && formData.url) {
        // URL Download
        const result = await submitVideoDownload({
          videoUrl: formData.url,
          options: {
            extractAudio: formData.extractAudio || false,
            title: formData.title,
            description: formData.description,
            tags: formData.tags
          }
        })

        // TODO: We would need to enhance the submitVideoDownload to accept metadata
        // For now, just show success
        if (onSuccess) {
          onSuccess({
            jobId: result.jobId,
            title: formData.title,
            description: formData.description,
            tags: formData.tags,
            extractAudio: formData.extractAudio
          })
        }

        handleClose()
      } else if (tabValue === 1 && formData.file) {
        // File Upload
        const uploadResult = await upload(formData.file)

        // Create video resource using the resource API
        const response = await fetch('/api/resources', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            name: formData.title,
            description: formData.description,
            resourceType: ResourceTypeName.VIDEO,
            s3Key: uploadResult.s3Key,
            tags: formData.tags,
            config: {
              config: {
                type: 'video',
                videoS3Key: uploadResult.s3Key
              }
            }
          })
        })

        if (!response.ok) {
          throw new Error('Failed to create video resource')
        }

        const newVideo: ResourceManifest<VideoConfig> = await response.json()

        if (onSuccess) {
          onSuccess(newVideo)
        }

        handleClose()
      }
    } catch (err: any) {
      console.error('Upload error:', err)
      setError(err.message || 'Failed to upload video')
    } finally {
      setUploading(false)
    }
  }, [formData, tabValue, upload, submitVideoDownload, onSuccess, handleClose])

  const isLoading = uploading || s3Uploading

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth='md'
      fullWidth
      disableEscapeKeyDown={isLoading}
    >
      <DialogTitle>
        Upload Video
        <Typography variant='body2' color='text.secondary'>
          Add a new video to your library
        </Typography>
      </DialogTitle>

      <DialogContent dividers>
        <Box sx={{ mb: 3 }}>
          <Tabs
            value={tabValue}
            onChange={(_, value) => setTabValue(value)}
            sx={{ borderBottom: 1, borderColor: 'divider' }}
          >
            <Tab icon={<LinkIcon />} label='From URL' />
            <Tab icon={<UploadIcon />} label='Upload File' />
          </Tabs>
        </Box>

        {error && (
          <Alert severity='error' sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {/* URL Tab */}
        {tabValue === 0 && (
          <Box sx={{ mb: 3 }}>
            <TextField
              fullWidth
              label='Video URL'
              placeholder='https://www.youtube.com/watch?v=...'
              value={formData.url || ''}
              onChange={e => handleInputChange('url', e.target.value)}
              disabled={isLoading}
              sx={{ mb: 2 }}
            />
            <FormControlLabel
              control={
                <Checkbox
                  checked={formData.extractAudio || false}
                  onChange={e =>
                    setFormData(prev => ({
                      ...prev,
                      extractAudio: e.target.checked
                    }))
                  }
                  disabled={isLoading}
                />
              }
              label='Extract audio from video'
              sx={{ mb: 1 }}
            />
            <Typography
              variant='caption'
              color='text.secondary'
              display='block'
            >
              Supports YouTube, Vimeo, and other popular video platforms
              {formData.extractAudio && (
                <span>
                  <br />
                  Audio will be extracted as MP3 format and saved as a separate
                  resource
                </span>
              )}
            </Typography>
          </Box>
        )}

        {/* File Upload Tab */}
        {tabValue === 1 && (
          <Box sx={{ mb: 3 }}>
            <Paper
              variant='outlined'
              sx={{
                p: 3,
                textAlign: 'center',
                cursor: 'pointer',
                '&:hover': { backgroundColor: 'action.hover' }
              }}
              onClick={() =>
                document.getElementById('video-file-input')?.click()
              }
            >
              <input
                id='video-file-input'
                type='file'
                accept='video/*'
                style={{ display: 'none' }}
                onChange={handleFileSelect}
                disabled={isLoading}
              />
              <UploadIcon
                sx={{ fontSize: 48, color: 'text.secondary', mb: 1 }}
              />
              <Typography variant='h6' gutterBottom>
                {formData.file ? formData.file.name : 'Select Video File'}
              </Typography>
              <Typography variant='body2' color='text.secondary'>
                Click to browse or drag and drop
                <br />
                Maximum size: 100MB
              </Typography>
            </Paper>
          </Box>
        )}

        <Divider sx={{ my: 3 }} />

        {/* Metadata Fields */}
        <Typography variant='h6' gutterBottom>
          Video Details
        </Typography>

        <TextField
          fullWidth
          label='Title'
          value={formData.title}
          onChange={e => handleInputChange('title', e.target.value)}
          disabled={isLoading}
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
          disabled={isLoading}
          sx={{ mb: 2 }}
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
            disabled={isLoading}
            sx={{ flex: 1 }}
          />
          <Button
            variant='outlined'
            size='small'
            onClick={handleAddTag}
            disabled={!newTag.trim() || isLoading}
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
              disabled={isLoading}
            />
          ))}
          {formData.tags.length === 0 && (
            <Typography variant='caption' color='text.secondary'>
              Add tags to help organize your videos
            </Typography>
          )}
        </Box>
      </DialogContent>

      <DialogActions>
        <Button onClick={handleClose} disabled={isLoading}>
          Cancel
        </Button>
        <Button
          variant='contained'
          onClick={handleSubmit}
          disabled={isLoading}
          startIcon={
            isLoading ? (
              <CircularProgress size={16} />
            ) : tabValue === 0 ? (
              <LinkIcon />
            ) : (
              <UploadIcon />
            )
          }
        >
          {isLoading
            ? 'Processing...'
            : tabValue === 0
              ? 'Download Video'
              : 'Upload Video'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
