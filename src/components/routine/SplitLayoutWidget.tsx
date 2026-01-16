/**
 * SplitLayoutWidget Component (Pure)
 *
 * A pure horizontally split container widget for displaying section content in the top
 * and widget tabs in the bottom. Widgets are filtered by parent routine ID.
 *
 * This is a pure component that manages only UI state (selected tab, split ratio).
 * All data and callbacks are received via props. Use SplitLayoutWidgetRedux if you
 * need a Redux-connected wrapper (though this component is already quite pure).
 *
 * Features:
 * - Top container displays content from selected section
 * - Bottom container has tabs for widgets with matching parent routine ID
 * - Ability to add new widget content
 * - Resizable split panes
 *
 * Usage:
 * <SplitLayoutWidget
 *   routineId={123}
 *   selectedSectionContent={sectionContent}
 *   widgets={widgets}
 *   onAddWidget={handleAddWidget}
 * />
 */

import React, { useState, useCallback, useEffect, useMemo } from 'react'
import {
  Box,
  Tabs,
  Tab,
  Paper,
  Typography,
  Button,
  Tooltip,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Divider
} from '@mui/material'
import {
  Add as AddIcon,
  DragHandle as DragHandleIcon,
  Settings as SettingsIcon,
  Info as InfoIcon,
  MoreVert as MoreVertIcon,
  Delete as DeleteIcon
} from '@mui/icons-material'
import { ContentRenderer } from './shared'
import { AddWidgetDropdown } from './AddWidgetDropdown'
import { EmptySectionContentRedux } from './EmptySectionContentRedux'
import { ResourceManifest, VideoConfig } from '@fretstop/types'

export interface Widget {
  id: string
  parentRoutineId: number
  name: string
  type: string
  config?: any
  content?: ResourceManifest
}

// Widget-only content types (no sections allowed in lesson layout bottom panel)
export const WIDGET_CONTENT_TYPES = [
  'chord_chart',
  'fretboard',
  'video',
  'audio',
  'tab',
  'tablature',
  'lyrics',
  'image',
  'pdf',
  'link'
] as const

// Custom Tab component with icons
interface WidgetTabProps {
  label: string
  value: string
  isEditing: boolean
  onConfigure: (widgetId: string) => void
  onInfo: (widgetId: string) => void
  onDelete?: (widgetId: string) => void
}

const WidgetTab: React.FC<WidgetTabProps> = ({
  label,
  value,
  onConfigure,
  onInfo,
  onDelete
}) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const open = Boolean(anchorEl)

  const handleMenuClick = useCallback((e: React.MouseEvent<HTMLElement>) => {
    e.stopPropagation()
    setAnchorEl(e.currentTarget)
  }, [])

  const handleMenuClose = useCallback(() => {
    setAnchorEl(null)
  }, [])

  const handleConfigureClick = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation()
      handleMenuClose()
      onConfigure(value)
    },
    [onConfigure, value, handleMenuClose]
  )

  const handleInfoClick = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation()
      handleMenuClose()
      onInfo(value)
    },
    [onInfo, value, handleMenuClose]
  )

  const handleDeleteClick = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation()
      handleMenuClose()
      setDeleteDialogOpen(true)
    },
    [handleMenuClose]
  )

  const handleDeleteConfirm = useCallback(() => {
    setDeleteDialogOpen(false)
    onDelete?.(value)
  }, [onDelete, value])

  const handleDeleteCancel = useCallback(() => {
    setDeleteDialogOpen(false)
  }, [])

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1
      }}
    >
      <Typography variant='body2'>{label}</Typography>
      <Tooltip title='Widget Actions'>
        <Box
          component='span'
          onClick={handleMenuClick}
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            p: 0.25,
            color: 'inherit',
            cursor: 'pointer',
            borderRadius: 1,
            '&:hover': { backgroundColor: 'action.hover' }
          }}
        >
          <MoreVertIcon fontSize='small' />
        </Box>
      </Tooltip>

      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleMenuClose}
        onClick={e => e.stopPropagation()}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      >
        <MenuItem onClick={handleConfigureClick}>
          <ListItemIcon>
            <SettingsIcon fontSize='small' />
          </ListItemIcon>
          <ListItemText>Configure</ListItemText>
        </MenuItem>
        <MenuItem onClick={handleInfoClick}>
          <ListItemIcon>
            <InfoIcon fontSize='small' />
          </ListItemIcon>
          <ListItemText>Info</ListItemText>
        </MenuItem>
        {onDelete && (
          <>
            <Divider />
            <MenuItem onClick={handleDeleteClick} sx={{ color: 'error.main' }}>
              <ListItemIcon>
                <DeleteIcon fontSize='small' color='error' />
              </ListItemIcon>
              <ListItemText>Delete</ListItemText>
            </MenuItem>
          </>
        )}
      </Menu>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={handleDeleteCancel}
        onClick={e => e.stopPropagation()}
      >
        <DialogTitle>Delete Widget</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete "{label}"? This action cannot be
            undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDeleteCancel}>Cancel</Button>
          <Button
            onClick={handleDeleteConfirm}
            color='error'
            variant='contained'
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export type WidgetContentType = (typeof WIDGET_CONTENT_TYPES)[number]

export interface SplitLayoutWidgetProps {
  /** ID of the parent routine */
  routineId: number
  /** Content to display in the top section */
  selectedSectionContent?: ResourceManifest[]
  /** Available widgets filtered by parent routine ID */
  widgets?: Widget[]
  /** Callback when a new widget should be added */
  onAddWidget?: () => void
  /** Callback when a widget is selected */
  onWidgetSelect?: (widgetId: string) => void
  /** Callback when widget content should be configured */
  onConfigureWidget?: (widgetId: string) => void
  /** Callback when widget info should be shown */
  onWidgetInfo?: (widgetId: string) => void
  /** Callback when a widget should be deleted */
  onDeleteWidget?: (widgetId: string) => void
  /** Initial split ratio (0-1, default 0.6) */
  initialSplitRatio?: number
  /** Whether the component is in editing mode */
  isEditing?: boolean
  /** Custom styling */
  sx?: any
  /** Callback when a widget type is selected for creation */
  onAddWidgetType?: (contentType: string) => void
  /** Callback when a video is selected for section content */
  onVideoSelect?: (video: ResourceManifest<VideoConfig>) => void
  /** Callback when an audio resource is selected for section content */
  onAudioSelect?: (audio: any) => void
}

export const SplitLayoutWidget: React.FC<SplitLayoutWidgetProps> = React.memo(
  ({
    routineId,
    selectedSectionContent = [],
    widgets = [],
    onAddWidget,
    onWidgetSelect,
    onConfigureWidget,
    onWidgetInfo,
    onDeleteWidget,
    initialSplitRatio = 0.6,
    isEditing = false,
    sx,
    onAddWidgetType,
    onVideoSelect,
    onAudioSelect
  }) => {
    const [selectedWidgetId, setSelectedWidgetId] = useState<string | null>(
      null
    )
    const [splitRatio, setSplitRatio] = useState(initialSplitRatio)
    const [isDragging, setIsDragging] = useState(false)

    // Filter widgets by parent routine ID
    const filteredWidgets = useMemo(
      () => widgets.filter(widget => widget.parentRoutineId === routineId),
      [widgets, routineId]
    )

    // Update selected widget when widgets change
    useEffect(() => {
      console.log('SplitLayoutWidget - widgets updated:', {
        totalWidgets: widgets.length,
        filteredWidgets: filteredWidgets.length,
        currentSelected: selectedWidgetId,
        filteredIds: filteredWidgets.map(w => w.id)
      })

      // If no widget is selected and we have widgets, select the first one
      if (!selectedWidgetId && filteredWidgets.length > 0) {
        const firstWidgetId = filteredWidgets[0].id
        console.log(
          'SplitLayoutWidget - Auto-selecting first widget:',
          firstWidgetId
        )
        setSelectedWidgetId(firstWidgetId)
        onWidgetSelect?.(firstWidgetId)
      }

      // If the currently selected widget no longer exists, select the first available one
      else if (
        selectedWidgetId &&
        !filteredWidgets.find(w => w.id === selectedWidgetId)
      ) {
        if (filteredWidgets.length > 0) {
          const firstWidgetId = filteredWidgets[0].id
          console.log(
            'SplitLayoutWidget - Selected widget no longer exists, selecting:',
            firstWidgetId
          )
          setSelectedWidgetId(firstWidgetId)
          onWidgetSelect?.(firstWidgetId)
        } else {
          console.log(
            'SplitLayoutWidget - No widgets available, clearing selection'
          )
          setSelectedWidgetId(null)
        }
      }
    }, [filteredWidgets, selectedWidgetId, onWidgetSelect])

    // Initialize widget selection when component mounts or routine changes
    useEffect(() => {
      if (filteredWidgets.length > 0 && !selectedWidgetId) {
        const firstWidgetId = filteredWidgets[0].id
        console.log(
          'SplitLayoutWidget - Initializing widget selection:',
          firstWidgetId
        )
        setSelectedWidgetId(firstWidgetId)
        onWidgetSelect?.(firstWidgetId)
      }
    }, [routineId, filteredWidgets, selectedWidgetId, onWidgetSelect])

    // Handle tab change
    const handleTabChange = useCallback(
      (_event: React.SyntheticEvent, newValue: string) => {
        console.log('SplitLayoutWidget - Tab changed to:', newValue)
        setSelectedWidgetId(newValue)
        onWidgetSelect?.(newValue)
      },
      [onWidgetSelect]
    )

    // Handle widget configuration
    const handleConfigureWidget = useCallback(
      (widgetId: string) => {
        onConfigureWidget?.(widgetId)
      },
      [onConfigureWidget]
    )

    // Handle widget info
    const handleWidgetInfo = useCallback(
      (widgetId: string) => {
        onWidgetInfo?.(widgetId)
      },
      [onWidgetInfo]
    )

    // Handle widget deletion
    const handleWidgetDelete = useCallback(
      (widgetId: string) => {
        onDeleteWidget?.(widgetId)
      },
      [onDeleteWidget]
    )

    // Handle widget type selection for creation
    const handleWidgetTypeSelect = useCallback(
      (option: any) => {
        if (option.contentType) {
          onAddWidgetType?.(option.contentType)
        }
      },
      [onAddWidgetType]
    )

    // Find selected widget
    const selectedWidget = useMemo(
      () => filteredWidgets.find(widget => widget.id === selectedWidgetId),
      [filteredWidgets, selectedWidgetId]
    )

    // Handle drag start for resizing
    const handleDragStart = useCallback(
      (e: React.MouseEvent) => {
        e.preventDefault()
        setIsDragging(true)

        const container = (e.currentTarget as Element).closest(
          '[data-split-container]'
        ) as HTMLElement
        if (!container) return

        let animationFrameId: number | null = null

        const handleMouseMove = (moveEvent: MouseEvent) => {
          // Throttle updates to one per animation frame
          if (animationFrameId) {
            return
          }

          animationFrameId = requestAnimationFrame(() => {
            const containerRect = container.getBoundingClientRect()
            const newRatio = Math.max(
              0.2,
              Math.min(
                0.8,
                (moveEvent.clientY - containerRect.top) / containerRect.height
              )
            )
            setSplitRatio(newRatio)
            animationFrameId = null
          })
        }

        const handleMouseUp = () => {
          if (animationFrameId) {
            cancelAnimationFrame(animationFrameId)
          }
          setIsDragging(false)
          document.removeEventListener('mousemove', handleMouseMove)
          document.removeEventListener('mouseup', handleMouseUp)
        }

        document.addEventListener('mousemove', handleMouseMove)
        document.addEventListener('mouseup', handleMouseUp)
      },
      [] // No dependencies are needed here
    )

    return (
      <Box
        data-split-container
        sx={{
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          minHeight: 0, // Allow proper flex shrinking
          ...sx
        }}
      >
        {/* Top Section - Selected Section Content */}
        <Paper
          elevation={1}
          sx={{
            flex: `${splitRatio} 1 0`,
            overflow: 'auto',
            p: 2,
            mb: 1,
            minHeight: 0, // Allow shrinking below content size
            display: 'flex',
            flexDirection: 'column'
          }}
        >
          <Typography variant='h6' gutterBottom sx={{ flexShrink: 0 }}>
            Section Content
          </Typography>
          {selectedSectionContent.length > 0 ? (
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                gap: 2,
                flex: 1,
                overflow: 'auto'
              }}
            >
              {selectedSectionContent.map(content => (
                <ContentRenderer
                  key={content.id}
                  content={content}
                  layoutType='stack'
                  isEditing={isEditing}
                  onConfigureWidget={onConfigureWidget}
                />
              ))}
            </Box>
          ) : (
            <EmptySectionContentRedux
              onVideoSelect={onVideoSelect}
              onAudioSelect={onAudioSelect}
            />
          )}
        </Paper>

        {/* Resize Handle */}
        <Box
          onMouseDown={handleDragStart}
          sx={{
            height: 8,
            cursor: 'row-resize',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: isDragging ? 'action.hover' : 'transparent',
            '&:hover': {
              backgroundColor: 'action.hover'
            },
            transition: 'background-color 0.2s'
          }}
        >
          <DragHandleIcon
            sx={{
              color: 'text.secondary',
              transform: 'rotate(90deg)',
              fontSize: 16
            }}
          />
        </Box>

        {/* Bottom Section - Widget Tabs */}
        <Paper
          elevation={1}
          sx={{
            flex: `${1 - splitRatio} 1 0`,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            mt: 1,
            minHeight: 0 // Allow shrinking below content size
          }}
        >
          {/* Tab Header */}
          <Box
            sx={{
              borderBottom: 1,
              borderColor: 'divider',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              px: 2,
              py: 1,
              flexShrink: 0 // Don't shrink the tab header
            }}
          >
            <Box sx={{ flex: 1 }}>
              {filteredWidgets.length > 0 ? (
                <Tabs
                  value={selectedWidgetId || false}
                  onChange={handleTabChange}
                  variant='scrollable'
                  scrollButtons='auto'
                >
                  {filteredWidgets.map(widget => (
                    <Tab
                      key={widget.id}
                      label={
                        <WidgetTab
                          label={widget.name}
                          value={widget.id}
                          isEditing={isEditing}
                          onConfigure={handleConfigureWidget}
                          onInfo={handleWidgetInfo}
                          onDelete={isEditing ? handleWidgetDelete : undefined}
                        />
                      }
                      value={widget.id}
                    />
                  ))}
                </Tabs>
              ) : (
                <Tabs value={false}>
                  <Tab
                    label='Reference Widgets'
                    disabled
                    sx={{
                      color: 'text.secondary',
                      '&.Mui-disabled': {
                        color: 'text.secondary'
                      }
                    }}
                  />
                </Tabs>
              )}
            </Box>

            {/* Add Widget Dropdown */}
            <Box sx={{ ml: 1 }}>
              <AddWidgetDropdown
                onSelect={handleWidgetTypeSelect}
                variant='outlined'
                size='small'
              />
            </Box>
          </Box>

          {/* Widget Content */}
          <Box sx={{ flex: 1, overflow: 'auto', p: 2, minHeight: 0 }}>
            {selectedWidget ? (
              selectedWidget.content ? (
                <ContentRenderer
                  content={selectedWidget.content}
                  layoutType='tab'
                  isEditing={isEditing}
                  onConfigureWidget={onConfigureWidget}
                />
              ) : (
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    height: '100%',
                    textAlign: 'center',
                    gap: 2
                  }}
                >
                  <Typography variant='body1' color='text.secondary'>
                    No content configured for this widget
                  </Typography>
                  {isEditing && (
                    <Button
                      variant='contained'
                      size='small'
                      onClick={() => handleConfigureWidget(selectedWidget.id)}
                    >
                      Configure Widget
                    </Button>
                  )}
                </Box>
              )
            ) : filteredWidgets.length === 0 ? (
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  height: '100%',
                  textAlign: 'center',
                  gap: 2,
                  p: 3
                }}
              >
                <Typography variant='h6' color='text.secondary' gutterBottom>
                  No Reference Widgets Yet
                </Typography>
                <Typography
                  variant='body2'
                  color='text.secondary'
                  sx={{ mb: 2 }}
                >
                  Add reference materials like chord charts, scales, or backing
                  tracks that you can access while practicing any section of
                  this routine.
                </Typography>
                <Typography
                  variant='body2'
                  color='text.secondary'
                  sx={{ mb: 3 }}
                >
                  These widgets stay available in this bottom panel regardless
                  of which section is selected above.
                </Typography>
                <Button
                  variant='contained'
                  startIcon={<AddIcon />}
                  onClick={onAddWidget}
                >
                  Add Reference Widget
                </Button>
              </Box>
            ) : (
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  height: '100%',
                  textAlign: 'center',
                  gap: 2
                }}
              >
                <Typography variant='body1' color='text.secondary'>
                  Select a widget tab to view its content
                </Typography>
              </Box>
            )}
          </Box>
        </Paper>
      </Box>
    )
  }
)

SplitLayoutWidget.displayName = 'SplitLayoutWidget'
