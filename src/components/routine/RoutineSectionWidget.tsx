/**
 * RoutineSectionWidget Component
 *
 * A widget for displaying and editing routine sections. A routine section is similar to a routine
 * but is designed to be a child of a main routine, allowing for hierarchical organization of
 * practice content.
 *
 * Key differences from RoutineWidget:
 * - Uses 'routine-section-fretboard-' prefix for fretboard instances to avoid conflicts
 * - Designed to be embedded within a parent routine
 * - Can contain the same types of content as a regular routine
 *
 * Usage:
 * <RoutineSectionWidget resourceId={123} isEditable={true} />
 */

import React, { useState, useEffect, useCallback, useMemo } from 'react'
import {
  Box,
  Paper,
  Typography,
  Stack,
  Alert,
  Snackbar,
  Button
} from '@mui/material'
import {
  Edit as EditIcon,
  Save as SaveIcon,
  Cancel as CancelIcon
} from '@mui/icons-material'
import { useRoutineEditing } from 'hooks'
import { AddContentDialog } from 'pages'
import {
  ContentConfig,
  ResourceTypeName,
  ResourceManifest
} from '@fretstop/types'
import { useDispatch, useSelector } from 'react-redux'
import { updateEditingContent, RootState } from 'store'
import { syncFretboardConfig } from 'utils'
import {
  ContentRenderer,
  CONTENT_TYPE_ICONS,
  CONTENT_TYPE_LABELS
} from './shared'

export interface RoutineSectionWidgetProps {
  resourceId: number
  isEditable?: boolean
  className?: string
  onEditWidget?: (widgetResource: any) => void
}

export const RoutineSectionWidget: React.FC<RoutineSectionWidgetProps> = ({
  resourceId,
  isEditable = false,
  className,
  onEditWidget
}) => {
  const dispatch = useDispatch()
  const {
    routine,
    editingContents,
    isEditing,
    loading,
    error,
    hasUnsavedChanges,
    startEditing,
    saveChanges,
    cancelChanges,
    addContent,
    removeContent
  } = useRoutineEditing(resourceId)

  // Get routine contents from Redux state
  const routineContents = useSelector(
    (state: RootState) => state.routine.routineContents[resourceId] || []
  )

  const [isAddContentDialogOpen, setIsAddContentDialogOpen] = useState(false)
  const [selectedContentType, setSelectedContentType] =
    useState<ResourceTypeName | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)

  // Use editing contents when in edit mode, otherwise use routine contents
  const displayContents = useMemo(
    () => (isEditing ? editingContents : routineContents),
    [isEditing, editingContents, routineContents]
  )

  // Initialize fretboard configurations when contents change
  useEffect(() => {
    console.log(
      'RoutineSectionWidget - Updating guitar state from displayContents:',
      displayContents.length
    )
    displayContents.forEach((content: ResourceManifest) => {
      const fretboardId = `routine-section-fretboard-${content.id}`
      syncFretboardConfig(content, fretboardId, dispatch)
    })
  }, [displayContents, dispatch, routine]) // Added routine as dependency to ensure it runs when routine is refreshed

  // Track fretboard state changes and sync back to routine content
  const fretboardInstances = useSelector(
    (state: RootState) => state.guitar?.instances || {}
  )

  useEffect(() => {
    if (!isEditing) return

    // Check for changes in fretboard instances and update routine content
    Object.entries(fretboardInstances).forEach(([fretboardId, instance]) => {
      // Extract content ID from fretboard ID
      const contentId = fretboardId.replace('routine-section-fretboard-', '')
      const content = editingContents.find(c => c.id === contentId)

      if (content && content.config?.type === 'fretboard') {
        // Check if any values have changed
        const currentConfig = content.config
        const hasChanges =
          currentConfig.rootNote !== instance.rootNote ||
          currentConfig.scaleType !== instance.scaleType ||
          currentConfig.displayType !== instance.displayType ||
          currentConfig.arpeggioType !== instance.arpeggioType ||
          currentConfig.useNashville !== instance.useNashville ||
          currentConfig.cagedPattern !== instance.cagedPattern ||
          currentConfig.eRelativePattern !== instance.eRelativePattern ||
          currentConfig.frets !== instance.frets ||
          currentConfig.fretWidth !== instance.fretWidth

        if (hasChanges) {
          // Update the content config with new values
          const updatedConfig = {
            ...content.config,
            rootNote: instance.rootNote,
            scaleType: instance.scaleType,
            displayType: instance.displayType,
            arpeggioType: instance.arpeggioType,
            useNashville: instance.useNashville,
            cagedPattern: instance.cagedPattern,
            eRelativePattern: instance.eRelativePattern,
            frets: instance.frets,
            fretWidth: instance.fretWidth
          }

          // Update the editing content using the correct action
          dispatch(
            updateEditingContent({
              routineId: resourceId,
              contentId,
              changes: {
                config: updatedConfig as any
              }
            })
          )
        }
      }
    })
  }, [fretboardInstances, isEditing, editingContents, dispatch, resourceId])

  const handleAddContentSubmit = async (contentConfig: ContentConfig) => {
    // Create a new content item for editing
    const newContent: ResourceManifest = {
      id: parseInt(`temp-${Date.now()}`), // Temporary ID for new content
      resourceType: ResourceTypeName.ROUTINE,
      name: contentConfig.title,
      description: contentConfig.description || '',
      parentId: resourceId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      tags: [],
      config: {
        type: contentConfig.type,
        // Only include URL for content types that need it
        ...(contentConfig.type !== 'fretboard' &&
          contentConfig.url && { url: contentConfig.url }),
        ...contentConfig.config
      } as any
    }

    if (isEditing) {
      // Add to editing state
      addContent(newContent)
    } else {
      // Start editing and add content
      startEditing()
      addContent(newContent)
    }

    setIsAddContentDialogOpen(false)
    setSelectedContentType(null)
  }

  const handleQuickAdd = (type: ContentConfig['type']) => {
    setSelectedContentType(type)
    setIsAddContentDialogOpen(true)
  }

  const handleSave = async () => {
    try {
      await saveChanges()
      setSaveError(null)
    } catch (error) {
      setSaveError(
        error instanceof Error ? error.message : 'Failed to save changes'
      )
    }
  }

  const handleCancel = () => {
    cancelChanges()
    setSaveError(null)
  }

  const handleConfigureWidget = useCallback(
    (contentId: string) => {
      if (onEditWidget && routine) {
        // Use displayContents instead of contents to handle both main routine and section content
        const content = displayContents.find((c: any) => c.id === contentId)
        if (content) {
          console.log('Configuring widget for content:', content)
          onEditWidget(content)
        }
      }
    },
    [onEditWidget, routine, displayContents]
  )

  const handleWidgetInfo = useCallback((contentId: string) => {
    // TODO: Implement information dialog
    console.log('Widget info:', contentId)
  }, [])

  if (loading) {
    return (
      <Paper className={className} sx={{ p: 3 }}>
        <Typography>Loading routine section...</Typography>
      </Paper>
    )
  }

  if (error) {
    return (
      <Paper className={className} sx={{ p: 3 }}>
        <Alert severity='error'>Error loading routine section: {error}</Alert>
      </Paper>
    )
  }

  return (
    <>
      <Paper className={className} sx={{ p: 3 }}>
        {/* Header */}
        <Box sx={{ mb: 3 }}>
          <Typography variant='h5' sx={{ mb: 1 }}>
            {routine?.name || 'Routine Section'}
          </Typography>
          {routine?.description && (
            <Typography variant='body2' color='text.secondary' sx={{ mb: 2 }}>
              {routine.description}
            </Typography>
          )}

          {/* Edit Controls */}
          {isEditable && (
            <Stack direction='row' spacing={2} sx={{ mb: 2 }}>
              {!isEditing ? (
                <Button
                  variant='outlined'
                  startIcon={<EditIcon />}
                  onClick={startEditing}
                >
                  Edit Section
                </Button>
              ) : (
                <>
                  <Button
                    variant='contained'
                    startIcon={<SaveIcon />}
                    onClick={handleSave}
                    disabled={!hasUnsavedChanges}
                  >
                    Save Changes
                  </Button>
                  <Button
                    variant='outlined'
                    startIcon={<CancelIcon />}
                    onClick={handleCancel}
                  >
                    Cancel
                  </Button>
                </>
              )}
            </Stack>
          )}

          {/* Quick Add Buttons */}
          {isEditing && (
            <Box sx={{ mb: 3 }}>
              <Typography variant='subtitle2' sx={{ mb: 1 }}>
                Quick Add:
              </Typography>
              <Stack direction='row' spacing={1} flexWrap='wrap' useFlexGap>
                {Object.entries(CONTENT_TYPE_ICONS).map(([type, Icon]) => (
                  <Button
                    key={type}
                    variant='outlined'
                    size='small'
                    startIcon={<Icon />}
                    onClick={() =>
                      handleQuickAdd(type as ContentConfig['type'])
                    }
                  >
                    {
                      CONTENT_TYPE_LABELS[
                        type as keyof typeof CONTENT_TYPE_LABELS
                      ]
                    }
                  </Button>
                ))}
              </Stack>
            </Box>
          )}
        </Box>

        {/* Content */}
        <Box sx={{ flex: 1, mb: 3 }}>
          {displayContents && displayContents.length > 0 ? (
            <Box>
              {displayContents.map((content: ResourceManifest) => (
                <ContentRenderer
                  key={content.id}
                  content={content}
                  isEditing={isEditing}
                  onRemoveContent={removeContent}
                  onConfigureWidget={handleConfigureWidget}
                  onWidgetInfo={handleWidgetInfo}
                  fretboardIdPrefix='routine-section-fretboard-'
                />
              ))}
            </Box>
          ) : (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <Typography variant='body1' color='text.secondary'>
                No content added yet. Add your first widget below.
              </Typography>
            </Box>
          )}
        </Box>

        {/* Add Content Dialog */}
        <AddContentDialog
          open={isAddContentDialogOpen}
          onClose={() => setIsAddContentDialogOpen(false)}
          onSubmit={handleAddContentSubmit}
          loading={loading}
          selectedContentType={selectedContentType || undefined}
        />
      </Paper>

      {/* Error Snackbar */}
      <Snackbar
        open={!!saveError}
        autoHideDuration={6000}
        onClose={() => setSaveError(null)}
      >
        <Alert
          onClose={() => setSaveError(null)}
          severity='error'
          sx={{ width: '100%' }}
        >
          {saveError}
        </Alert>
      </Snackbar>
    </>
  )
}
