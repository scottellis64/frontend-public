import React, { useState, useRef, useCallback } from 'react'
import {
  Box,
  Typography,
  TextField,
  Button,
  Alert,
  CircularProgress,
  Paper,
  IconButton,
  Tooltip
} from '@mui/material'
import {
  Upload as UploadIcon,
  PictureAsPdf as PdfIcon,
  Delete as DeleteIcon,
  CloudUpload as CloudUploadIcon
} from '@mui/icons-material'
import { useS3Upload } from 'hooks/useS3Upload'

export interface PdfConfigProps {
  config: {
    url?: string
    page?: number
    s3Key?: string
    fileName?: string
  }
  onChange: (config: any) => void
}

export const PdfConfig: React.FC<PdfConfigProps> = ({ config, onChange }) => {
  const [dragActive, setDragActive] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { upload, uploading, error: uploadError } = useS3Upload()

  const handleConfigChange = (key: string, value: any) => {
    const newConfig = {
      ...config,
      [key]: value
    }
    onChange(newConfig)
  }

  // Helper to update multiple config properties at once
  const handleMultipleConfigChanges = useCallback(
    (updates: Record<string, any>) => {
      const newConfig = {
        ...config,
        ...updates
      }
      onChange(newConfig)
    },
    [config, onChange]
  )

  const validateFile = useCallback((file: File): string | null => {
    // Check file type
    if (file.type !== 'application/pdf') {
      return 'Please select a PDF file'
    }

    // Check file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      return 'File size must be less than 10MB'
    }

    return null
  }, [])

  const handleFileUpload = useCallback(
    async (file: File) => {
      const validationError = validateFile(file)
      if (validationError) {
        // Handle validation error through the upload hook's error state
        console.error('File validation failed:', validationError)
        return
      }

      try {
        console.log('Starting PDF upload to S3:', {
          name: file.name,
          size: file.size,
          type: file.type
        })

        // Upload directly to S3 and get the S3 key
        const uploadResult = await upload(file)

        console.log('PDF upload completed:', uploadResult)

        // Update all config properties at once with S3 key and download URL
        handleMultipleConfigChanges({
          s3Key: uploadResult.s3Key,
          fileName: file.name,
          contentType: 'application/pdf',
          url: uploadResult.url // Presigned download URL
        })
      } catch (error) {
        console.error('Failed to upload PDF file:', error)
        // Error is handled by the useS3Upload hook
      }
    },
    [validateFile, upload, handleMultipleConfigChanges]
  )

  const handleFileSelect = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0]
      if (file) {
        handleFileUpload(file)
      }
    },
    [handleFileUpload]
  )

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      e.stopPropagation()
      setDragActive(false)

      const file = e.dataTransfer.files?.[0]
      if (file) {
        handleFileUpload(file)
      }
    },
    [handleFileUpload]
  )

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
  }, [])

  const handleRemoveFile = useCallback(() => {
    // Clean up only the local blob URL if it exists
    if (config.url && config.url.startsWith('blob:')) {
      URL.revokeObjectURL(config.url)
    }

    // Reset all file-related config properties
    handleMultipleConfigChanges({
      s3Key: null,
      fileName: null,
      url: null
    })
  }, [config.url, handleMultipleConfigChanges])

  const handleBrowseClick = useCallback(() => {
    fileInputRef.current?.click()
  }, [])

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Typography variant='h6' gutterBottom>
        PDF Configuration
      </Typography>

      {/* File Upload Area */}
      <Box>
        <Typography variant='subtitle2' gutterBottom>
          PDF File
        </Typography>

        {config.s3Key || config.fileName ? (
          // Show uploaded file info
          <Paper
            variant='outlined'
            sx={{
              p: 2,
              display: 'flex',
              alignItems: 'center',
              gap: 2,
              bgcolor: 'background.default'
            }}
          >
            <PdfIcon color='error' sx={{ fontSize: 32 }} />
            <Box sx={{ flex: 1 }}>
              <Typography variant='body1' sx={{ fontWeight: 500 }}>
                {config.fileName || 'PDF Document'}
              </Typography>
              <Typography variant='body2' color='text.secondary'>
                PDF file uploaded to S3
              </Typography>
            </Box>
            <Tooltip title='Remove file'>
              <IconButton onClick={handleRemoveFile} color='error' size='small'>
                <DeleteIcon />
              </IconButton>
            </Tooltip>
          </Paper>
        ) : (
          // Show upload area
          <Paper
            variant='outlined'
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            sx={{
              p: 3,
              textAlign: 'center',
              cursor: 'pointer',
              borderStyle: 'dashed',
              borderWidth: 2,
              borderColor: dragActive ? 'primary.main' : 'divider',
              bgcolor: dragActive ? 'action.hover' : 'background.paper',
              transition: 'all 0.2s ease',
              '&:hover': {
                borderColor: 'primary.main',
                bgcolor: 'action.hover'
              }
            }}
            onClick={handleBrowseClick}
          >
            {uploading ? (
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 2
                }}
              >
                <CircularProgress size={40} />
                <Typography variant='body2' color='text.secondary'>
                  Processing PDF...
                </Typography>
              </Box>
            ) : (
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 2
                }}
              >
                <CloudUploadIcon
                  sx={{ fontSize: 48, color: 'text.secondary' }}
                />
                <Typography variant='h6' color='text.secondary'>
                  Drag and drop your PDF here
                </Typography>
                <Typography variant='body2' color='text.secondary'>
                  or click to browse files
                </Typography>
                <Button
                  variant='outlined'
                  startIcon={<UploadIcon />}
                  onClick={handleBrowseClick}
                  disabled={uploading}
                >
                  Choose PDF File
                </Button>
                <Typography variant='caption' color='text.secondary'>
                  Supported format: PDF (max 10MB)
                </Typography>
              </Box>
            )}
          </Paper>
        )}

        {uploadError && (
          <Alert severity='error' sx={{ mt: 1 }}>
            {uploadError}
          </Alert>
        )}
      </Box>

      {/* Page Number Control */}
      {(config.s3Key || config.url) && (
        <TextField
          label='Starting Page'
          type='number'
          value={config.page || 1}
          onChange={e =>
            handleConfigChange('page', parseInt(e.target.value) || 1)
          }
          inputProps={{ min: 1 }}
          helperText='Page number to display when the PDF is first opened'
          fullWidth
        />
      )}

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type='file'
        accept='application/pdf'
        onChange={handleFileSelect}
        style={{ display: 'none' }}
      />
    </Box>
  )
}
