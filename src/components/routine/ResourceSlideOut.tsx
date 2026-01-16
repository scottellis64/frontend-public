import React, { useState, useEffect, useCallback, useRef } from 'react'
import {
  Box,
  Drawer,
  Typography,
  IconButton,
  TextField,
  Button,
  Chip,
  Alert,
  CircularProgress,
  Tabs,
  Tab,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions
} from '@mui/material'
import {
  Close as CloseIcon,
  Save as SaveIcon,
  Delete as DeleteIcon,
  Cancel as CancelIcon
} from '@mui/icons-material'
import { useForm, Controller } from 'react-hook-form'
import { ResourceManifest, ResourceTypeName } from '@fretstop/types'
import { FretboardConfig, PdfConfig, ChordChartConfig } from './config'

interface ResourceSlideOutProps {
  open: boolean
  onClose: () => void
  resourceType: 'section' | 'content'
  contentType?: string
  resource?: ResourceManifest | null
  routineId: number
  parentId?: number
  onSave: (resource: Partial<ResourceManifest>) => Promise<void>
  onDelete?: (resourceId: number) => Promise<void>
  activeTab?: number
}

interface FormData {
  name: string
  description: string
  tags: string[]
  contentConfig: any // Using any to handle various config types including url
  url: string
}

interface TabPanelProps {
  children?: React.ReactNode
  index: number
  value: number
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props

  return (
    <div
      role='tabpanel'
      hidden={value !== index}
      id={`resource-tabpanel-${index}`}
      aria-labelledby={`resource-tab-${index}`}
      style={{
        flex: 1,
        display: value === index ? 'flex' : 'none',
        flexDirection: 'column'
      }}
      {...other}
    >
      {value === index && <Box sx={{ p: 3, flex: 1 }}>{children}</Box>}
    </div>
  )
}

export const ResourceSlideOut: React.FC<ResourceSlideOutProps> = ({
  open,
  onClose,
  resourceType,
  contentType,
  resource,
  routineId,
  parentId,
  onSave,
  onDelete,
  activeTab = 0
}) => {
  // Always default to first tab (Basic Info) for new resources
  const [activeTabState, setActiveTabState] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [newTag, setNewTag] = useState('')
  const [showUnsavedDialog, setShowUnsavedDialog] = useState(false)
  const [pendingClose, setPendingClose] = useState(false)

  // Ref for auto-focusing the name field
  const nameFieldRef = useRef<HTMLInputElement>(null)

  const isEditing = !!resource && resource.id > 0
  const isSection = resourceType === 'section'

  // Get default values for the form
  const getDefaultValues = useCallback((): FormData => {
    if (resource) {
      // For existing resources
      const displayName = resource.name || ''
      const existingConfig = resource.config || {}

      // For fretboard, ensure all default values are included
      let contentConfig = existingConfig
      if (!isSection && contentType === 'fretboard') {
        const defaultFretboardConfig = {
          type: 'fretboard',
          rootNote: 'C',
          displayType: 'scale',
          scaleType: 'major',
          arpeggioType: 'major',
          useNashville: false,
          showTriads: false,
          isArpeggio: false,
          cagedPattern: null,
          eRelativePattern: null,
          frets: 12,
          fretWidth: 2
        }
        contentConfig = { ...defaultFretboardConfig, ...existingConfig }
      } else if (!isSection && contentType === 'chord_chart') {
        const defaultChordChartConfig = {
          type: 'chord_chart',
          chords: [],
          spacing: 2
        }
        contentConfig = { ...defaultChordChartConfig, ...existingConfig }
      }

      return {
        name: displayName,
        description: resource.description || '',
        tags: resource.tags || [],
        contentConfig,
        url: (existingConfig as any).url || ''
      }
    } else {
      // For new resources
      let contentConfig: any = {}
      if (!isSection && contentType === 'fretboard') {
        contentConfig = {
          type: 'fretboard',
          rootNote: 'C',
          displayType: 'scale',
          scaleType: 'major',
          arpeggioType: 'major',
          useNashville: false,
          showTriads: false,
          isArpeggio: false,
          cagedPattern: null,
          eRelativePattern: null,
          frets: 12,
          fretWidth: 2
        }
      } else if (!isSection && contentType === 'pdf') {
        // For PDF, start with empty config to trigger validation
        contentConfig = {
          type: 'pdf'
        }
      } else if (!isSection && contentType === 'chord_chart') {
        // For Chord Chart, start with default config
        contentConfig = {
          type: 'chord_chart',
          chords: [],
          spacing: 2
        }
      }

      return {
        name: '',
        description: '',
        tags: [],
        contentConfig,
        url: ''
      }
    }
  }, [resource, isSection, contentType])

  // Initialize form with validation rules
  const {
    handleSubmit,
    reset,
    setValue,
    getValues,
    watch,
    register,
    trigger,
    control,
    formState: { isDirty, errors, isValid }
  } = useForm<FormData>({
    defaultValues: getDefaultValues(),
    mode: 'onChange' // Real-time validation for better UX with create button
  })

  // Watch form values for controlled components
  const watchedTags = watch('tags')
  const watchedContentConfig = watch('contentConfig')

  // Reset form when resource changes and handle tab/focus logic
  useEffect(() => {
    reset(getDefaultValues())
    setError(null)

    // For new resources, always start with Basic Info tab and focus name field
    if (!isEditing) {
      setActiveTabState(0)
      // Focus name field after a short delay to ensure the drawer is fully open
      setTimeout(() => {
        if (nameFieldRef.current) {
          nameFieldRef.current.focus()
        }
      }, 300)

      // Trigger validation immediately for new resources to set proper button state
      setTimeout(() => {
        trigger()
        // For PDF widgets, specifically trigger contentConfig validation
        if (contentType === 'pdf') {
          trigger('contentConfig')
        }
      }, 100)
    } else {
      // For editing, use the provided activeTab or default to 0
      setActiveTabState(activeTab)
    }
  }, [
    resource,
    isSection,
    contentType,
    reset,
    getDefaultValues,
    isEditing,
    activeTab,
    trigger
  ])

  // Auto-focus name field when drawer opens for new resources
  useEffect(() => {
    if (open && !isEditing) {
      // Focus name field after drawer animation completes
      setTimeout(() => {
        if (nameFieldRef.current) {
          nameFieldRef.current.focus()
        }
      }, 300)
    }
  }, [open, isEditing])

  // Trigger validation when contentType changes to PDF
  useEffect(() => {
    if (contentType === 'pdf' && !isEditing) {
      // Delay slightly to ensure form is ready
      setTimeout(() => {
        trigger('contentConfig')
      }, 50)
    }
  }, [contentType, isEditing, trigger])

  // Handle close with unsaved changes check
  const handleClose = useCallback(() => {
    if (isDirty && !pendingClose) {
      setShowUnsavedDialog(true)
    } else {
      setPendingClose(false)
      onClose()
    }
  }, [isDirty, pendingClose, onClose])

  // Handle unsaved changes dialog
  const handleDiscardChanges = () => {
    setShowUnsavedDialog(false)
    setPendingClose(true)
    reset(getDefaultValues())
    onClose()
  }

  const handleKeepEditing = () => {
    setShowUnsavedDialog(false)
  }

  // Handle form submission
  const onSubmit = async (data: FormData) => {
    setLoading(true)
    setError(null)

    try {
      const resourceType = isSection
        ? ResourceTypeName.ROUTINE_SECTION
        : ResourceTypeName.ROUTINE

      const saveData: Partial<ResourceManifest> = {
        name: data.name.trim(),
        description: data.description.trim() || undefined,
        tags: data.tags,
        resourceType: resourceType,
        parentId: parentId || routineId
      }

      if (!isSection) {
        // Content-specific configuration
        let configContent = {
          type: contentType || 'fretboard',
          ...(data.url && { url: data.url }),
          ...data.contentConfig
        }

        // Special handling for PDF uploads
        if (contentType === 'pdf' && data.contentConfig?.s3Key) {
          // For PDF with direct S3 upload, use the S3 key
          configContent = {
            type: 'pdf',
            s3Key: data.contentConfig.s3Key, // S3 key from direct upload
            contentType: data.contentConfig.contentType || 'application/pdf',
            page: data.contentConfig.page || 1,
            fileName: data.contentConfig.fileName
          }

          console.log(
            'DEBUG: PDF config content created:',
            JSON.stringify(configContent, null, 2)
          )
        }

        saveData.config = configContent
      }

      console.log(
        'DEBUG: Complete saveData being sent to backend:',
        JSON.stringify(saveData, null, 2)
      )

      await onSave(saveData)
      reset(data) // Reset form with the saved data to clear isDirty
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save resource')
    } finally {
      setLoading(false)
    }
  }

  // Handle cancel - reset form to original values and close
  const handleCancel = () => {
    reset(getDefaultValues())
    setError(null)
    onClose()
  }

  const handleDelete = async () => {
    if (!resource || !onDelete) return

    setLoading(true)
    setError(null)

    try {
      await onDelete(resource.id)
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete resource')
    } finally {
      setLoading(false)
    }
  }

  const handleAddTag = () => {
    if (newTag.trim()) {
      const currentTags = watchedTags || []
      if (!currentTags.includes(newTag.trim())) {
        setValue('tags', [...currentTags, newTag.trim()], { shouldDirty: true })
        setNewTag('')
      }
    }
  }

  const handleRemoveTag = (tagToRemove: string) => {
    const currentTags = watchedTags || []
    setValue(
      'tags',
      currentTags.filter(tag => tag !== tagToRemove),
      { shouldDirty: true }
    )
  }

  const getTitle = () => {
    if (isSection) {
      return isEditing ? 'Edit Section' : 'New Section'
    }
    return isEditing ? 'Edit Content' : 'New Content'
  }

  // Handle content configuration changes
  const handleContentConfigChange = (newConfig: any) => {
    // Merge with existing config to preserve all values
    const currentConfig = getValues('contentConfig') || {}
    const mergedConfig = { ...currentConfig, ...newConfig }
    setValue('contentConfig', mergedConfig, { shouldDirty: true })

    // Trigger validation for PDF widgets whenever config changes
    if (contentType === 'pdf') {
      trigger('contentConfig')
    }
  }

  // Validation function for PDF files
  const validatePdfFile = (value: any): string | true => {
    if (!value || typeof value !== 'object') {
      return 'PDF configuration is required'
    }

    // For PDF uploads, check if we have either an S3 key (direct upload) or a file (legacy)
    if (!value.s3Key && !value.file) {
      return 'Please upload a PDF file'
    }

    return true
  }

  return (
    <Drawer
      anchor='right'
      open={open}
      onClose={handleClose}
      PaperProps={{
        sx: {
          width: 400,
          maxWidth: '90vw'
        }
      }}
    >
      <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        {/* Header */}
        <Box
          sx={{
            p: 2,
            borderBottom: 1,
            borderColor: 'divider',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}
        >
          <Typography variant='h6'>{getTitle()}</Typography>
          <IconButton onClick={handleClose} size='small'>
            <CloseIcon />
          </IconButton>
        </Box>

        {/* Tabs for different sections - Fixed */}
        <Box sx={{ borderBottom: 1, borderColor: 'divider', flexShrink: 0 }}>
          <Tabs
            value={activeTabState}
            onChange={(_, newValue) => setActiveTabState(newValue)}
          >
            <Tab label='Basic Info' />
            {!isSection && <Tab label='Configuration' />}
          </Tabs>
        </Box>

        {/* Scrollable Content Area */}
        <Box
          sx={{
            flex: 1,
            overflow: 'auto',
            display: 'flex',
            flexDirection: 'column'
          }}
        >
          {/* Error Alert */}
          {error && (
            <Alert severity='error' sx={{ m: 2, flexShrink: 0 }}>
              {error}
            </Alert>
          )}

          {/* Basic Info Tab */}
          <TabPanel value={activeTabState} index={0}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <TextField
                {...register('name', { required: 'Name is required' })}
                inputRef={nameFieldRef}
                label='Name'
                fullWidth
                required
                error={!!errors.name}
                helperText={errors.name?.message}
              />

              <TextField
                {...register('description')}
                label='Description'
                fullWidth
                multiline
                rows={3}
              />

              <Box>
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
                    sx={{ flex: 1 }}
                  />
                  <Button
                    variant='outlined'
                    size='small'
                    onClick={handleAddTag}
                    disabled={!newTag.trim()}
                  >
                    Add
                  </Button>
                </Box>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                  {(watchedTags || []).map(tag => (
                    <Chip
                      key={tag}
                      label={tag}
                      onDelete={() => handleRemoveTag(tag)}
                      size='small'
                    />
                  ))}
                </Box>
              </Box>

              {!isSection && contentType && (
                <Box>
                  <Typography variant='subtitle2' gutterBottom>
                    Content Type
                  </Typography>
                  <Chip label={contentType} color='primary' />
                </Box>
              )}
            </Box>
          </TabPanel>

          {/* Configuration Tab (for content only) */}
          {!isSection && (
            <TabPanel value={activeTabState} index={1}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {contentType === 'fretboard' && (
                  <FretboardConfig
                    config={watchedContentConfig || {}}
                    onChange={handleContentConfigChange}
                  />
                )}

                {contentType === 'pdf' && (
                  <>
                    <Controller
                      name='contentConfig'
                      control={control}
                      rules={{ validate: validatePdfFile }}
                      render={({ field }) => (
                        <PdfConfig
                          config={field.value || {}}
                          onChange={newConfig => {
                            handleContentConfigChange(newConfig)
                            field.onChange(newConfig)
                          }}
                        />
                      )}
                    />
                    {errors.contentConfig && (
                      <Alert severity='error' sx={{ mt: 1 }}>
                        {typeof errors.contentConfig.message === 'string'
                          ? errors.contentConfig.message
                          : 'Invalid PDF configuration'}
                      </Alert>
                    )}
                  </>
                )}

                {contentType === 'chord_chart' && (
                  <ChordChartConfig
                    config={watchedContentConfig || {}}
                    onChange={handleContentConfigChange}
                  />
                )}

                {contentType !== 'fretboard' &&
                  contentType !== 'pdf' &&
                  contentType !== 'chord_chart' && (
                  <TextField
                    {...register('url', {
                      required: ['video', 'audio', 'link', 'image'].includes(
                        contentType || ''
                      )
                        ? 'URL is required for this content type'
                        : false
                    })}
                    label='URL'
                    fullWidth
                    error={!!errors.url}
                    helperText={
                      errors.url?.message || 'Enter the URL for this content'
                    }
                  />
                )}
              </Box>
            </TabPanel>
          )}
        </Box>

        {/* Actions - Fixed at bottom */}
        <Box
          sx={{
            p: 2,
            borderTop: 1,
            borderColor: 'divider',
            flexShrink: 0,
            display: 'flex',
            gap: 1
          }}
        >
          {isEditing && onDelete && (
            <Button
              variant='outlined'
              color='error'
              startIcon={<DeleteIcon />}
              onClick={handleDelete}
              disabled={loading}
            >
              Delete
            </Button>
          )}

          {/* Cancel button - always present but disabled when no changes */}
          <Button
            variant='outlined'
            startIcon={<CancelIcon />}
            onClick={handleCancel}
            disabled={loading || !isDirty}
          >
            Cancel
          </Button>

          <Button
            variant='contained'
            startIcon={loading ? <CircularProgress size={16} /> : <SaveIcon />}
            onClick={handleSubmit(onSubmit)}
            disabled={
              loading ||
              (!isEditing && !isValid) ||
              (isEditing && (!isDirty || !isValid))
            }
            sx={{ flex: 1 }}
          >
            {loading ? 'Saving...' : isEditing ? 'Update' : 'Create'}
          </Button>
        </Box>
      </Box>

      {/* Unsaved Changes Dialog */}
      <Dialog
        open={showUnsavedDialog}
        onClose={handleKeepEditing}
        aria-labelledby='alert-dialog-title'
        aria-describedby='alert-dialog-description'
      >
        <DialogTitle id='alert-dialog-title'>Unsaved Changes</DialogTitle>
        <DialogContent>
          <DialogContentText id='alert-dialog-description'>
            You have unsaved changes. Are you sure you want to discard them?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleKeepEditing}>Keep Editing</Button>
          <Button onClick={handleDiscardChanges} color='error'>
            Discard Changes
          </Button>
        </DialogActions>
      </Dialog>
    </Drawer>
  )
}
